package product

import (
	"react-go/core/dto"
	"react-go/core/function"
	product "react-go/core/modules/product/model"
	"react-go/core/types"
	"react-go/core/variable"
	"strings"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func VariantCreate(c *fiber.Ctx) error {
	currentUser, err := function.JwtGetUser(c)
	if err != nil {
		return dto.Unauthorized(c, types.Language{
			Id: "Tidak terautentikasi",
			En: "Unauthorized",
		}, nil)
	}

	var body struct {
		TypeID      int    `json:"type_id" validate:"required"`
		BrandID     int    `json:"brand_id" validate:"required"`
		Name        string `json:"name" validate:"required"`
		Description string `json:"description"`
	}
	if err := function.RequestBody(c, &body); err != nil {
		return dto.BodyBadRequest(c, err)
	}

	key := generateKeyFromName(body.Name)

	// Check duplicate key
	var existing product.ProductVariant
	if err := variable.Db.
		Where("`key` = ?", key).
		First(&existing).
		Error; err == nil {
		return dto.BadRequest(c, types.Language{
			Id: "Variant dengan nama ini sudah ada",
			En: "Variant with this name already exists",
		}, nil)
	}

	variant := product.ProductVariant{
		TypeID:      uint(body.TypeID),
		BrandID:     uint(body.BrandID),
		Key:         key,
		Name:        body.Name,
		Description: body.Description,
		CreatedBy:   currentUser.ID,
		UpdatedBy:   currentUser.ID,
	}

	if err := variable.Db.
		Create(&variant).
		Error; err != nil {
		message := err.Error()
		if strings.Contains(message, "UNIQUE constraint") {
			return dto.BadRequest(c, types.Language{
				Id: "Variant dengan nama ini sudah ada",
				En: "Variant with this name already exists",
			}, nil)
		}
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal membuat variant",
			En: "Failed to create variant",
		}, nil)
	}

	return dto.Created(c, types.Language{
		Id: "Variant berhasil dibuat",
		En: "Variant created successfully",
	}, fiber.Map{
		"variant": variant.Map(),
	})
}

func VariantPaginate(c *fiber.Ctx) error {
	variants := make([]product.ProductVariant, 0)
	pagination, err := function.Pagination(c, &product.ProductVariant{}, func(db *gorm.DB) *gorm.DB {
		return db.Preload("Type").Preload("Brand")
	}, []string{"name", "key"}, &variants)
	if err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal mendapatkan data variant",
			En: "Failed to get variant data",
		}, nil)
	}

	typeIds := make([]uint, 0)
	for _, row := range variants {
		typeIds = append(typeIds, row.TypeID)
	}
	_types := make([]product.ProductType, 0)
	if err := variable.Db.
		Where("id IN ?", typeIds).
		Find(&_types).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal mendapatkan tipe",
			En: "Failed to get types",
		}, nil)
	}
	typeMap := make(map[uint]product.ProductType)
	for _, t := range _types {
		typeMap[t.ID] = t
	}

	categoryIds := make([]uint, 0)
	for _, row := range variants {
		categoryIds = append(categoryIds, typeMap[row.TypeID].CategoryID)
	}
	categories := make([]product.ProductCategory, 0)
	if err := variable.Db.
		Where("id IN ?", categoryIds).
		Find(&categories).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal mendapatkan kategori",
			En: "Failed to get categories",
		}, nil)
	}
	categoryMap := make(map[uint]product.ProductCategory)
	for _, t := range categories {
		categoryMap[t.ID] = t
	}

	rows := make([]map[string]any, 0, len(variants))
	for _, row := range variants {
		category := categoryMap[typeMap[row.TypeID].CategoryID]
		_type := typeMap[row.TypeID]

		variant := row.Map()
		variant["category_id"] = category.ID
		variant["category_name"] = category.Name
		variant["category_icon"] = category.Icon
		variant["type_id"] = _type.ID
		variant["type_name"] = _type.Name
		variant["brand_name"] = row.Brand.Name
		variant["brand_logo"] = row.Brand.Logo
		rows = append(rows, variant)
	}

	return dto.OK(c, types.Language{
		Id: "Variant berhasil diambil",
		En: "Variant retrieved successfully",
	}, fiber.Map{
		"rows":       rows,
		"pagination": pagination.Meta(),
	})
}

func VariantEdit(c *fiber.Ctx) error {
	id := c.Params("id")
	currentUser, err := function.JwtGetUser(c)
	if err != nil {
		return dto.Unauthorized(c, types.Language{
			Id: "Tidak terautentikasi",
			En: "Unauthorized",
		}, nil)
	}

	var body struct {
		TypeID      int    `json:"type_id" validate:"required"`
		BrandID     int    `json:"brand_id" validate:"required"`
		Name        string `json:"name" validate:"required"`
		Description string `json:"description"`
	}
	if err := function.RequestBody(c, &body); err != nil {
		return dto.BodyBadRequest(c, err)
	}

	var existing product.ProductVariant
	if err := variable.Db.
		First(&existing, "id = ?", id).
		Error; err != nil {
		return dto.NotFound(c, types.Language{
			Id: "Variant tidak ditemukan",
			En: "Variant not found",
		}, nil)
	}

	key := generateKeyFromName(body.Name)

	// Check duplicate key if changed
	if key != existing.Key {
		var dup product.ProductVariant
		if err := variable.Db.
			Where("`key` = ? AND id != ?", key, id).
			First(&dup).
			Error; err == nil {
			return dto.BadRequest(c, types.Language{
				Id: "Variant dengan nama ini sudah ada",
				En: "Variant with this name already exists",
			}, nil)
		}
	}

	existing.TypeID = uint(body.TypeID)
	existing.BrandID = uint(body.BrandID)
	existing.Key = key
	existing.Name = body.Name
	existing.Description = body.Description
	existing.UpdatedBy = currentUser.ID

	if err := variable.Db.
		Save(&existing).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal memperbarui variant",
			En: "Failed to update variant",
		}, nil)
	}

	RegenerateItemKeysByAttribute("variant", existing.ID)

	return dto.OK(c, types.Language{
		Id: "Variant berhasil diperbarui",
		En: "Variant updated successfully",
	}, fiber.Map{
		"variant": existing.Map(),
	})
}

func VariantRemove(c *fiber.Ctx) error {
	id := c.Params("id")

	if err := variable.Db.
		Delete(&product.ProductVariant{}, "id = ?", id).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal menghapus variant",
			En: "Failed to delete variant",
		}, nil)
	}

	return dto.OK(c, types.Language{
		Id: "Variant berhasil dihapus",
		En: "Variant deleted successfully",
	}, nil)
}

func VariantBulkRemove(c *fiber.Ctx) error {
	var body struct {
		IDs []uint `json:"ids" validate:"required,min=1"`
	}
	if err := function.RequestBody(c, &body); err != nil {
		return dto.BodyBadRequest(c, err)
	}

	if err := variable.Db.
		Delete(&product.ProductVariant{}, "id IN ?", body.IDs).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal menghapus variant",
			En: "Failed to delete variant",
		}, nil)
	}

	return dto.OK(c, types.Language{
		Id: "Variant berhasil dihapus",
		En: "Variant deleted successfully",
	}, nil)
}

func VariantSetActive(c *fiber.Ctx) error {
	id := c.Params("id")

	var existing product.ProductVariant
	if err := variable.Db.
		First(&existing, "id = ?", id).
		Error; err != nil {
		return dto.NotFound(c, types.Language{
			Id: "Variant tidak ditemukan",
			En: "Variant not found",
		}, nil)
	}

	existing.IsActive = !existing.IsActive
	if err := variable.Db.
		Save(&existing).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal mengaktifkan/menonaktifkan variant",
			En: "Failed to toggle variant status",
		}, nil)
	}

	return dto.OK(c, types.Language{
		Id: "Variant berhasil diaktifkan/dinonaktifkan",
		En: "Variant status updated successfully",
	}, fiber.Map{
		"variant": existing.Map(),
	})
}
