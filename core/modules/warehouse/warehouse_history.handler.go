package warehouse

import (
	"react-go/core/dto"
	"react-go/core/function"
	warehouse "react-go/core/modules/warehouse/model"
	"react-go/core/types"
	"react-go/core/variable"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
)

func HistoryCreate(c *fiber.Ctx) error {
	currentUser, err := function.JwtGetUser(c)
	if err != nil {
		return dto.Unauthorized(c, types.Language{
			Id: "Tidak terotorisasi",
			En: "Unauthorized",
		}, nil)
	}

	var body struct {
		WarehouseProductID string `json:"warehouse_product_id" validate:"required"`
		Type               string `json:"type" validate:"required"` // "in" or "out"
		Qty                int    `json:"qty" validate:"required"`
		Reference          string `json:"reference" validate:"required"`
		Note               string `json:"note"`
		IsFromSupplier     bool   `json:"is_from_supplier"`
		SupplierID         string `json:"supplier_id"`
	}
	if err := function.RequestBody(c, &body); err != nil {
		return dto.BodyBadRequest(c, err)
	}

	wpid, err := strconv.Atoi(body.WarehouseProductID)
	if err != nil {
		return dto.BadRequest(c, types.Language{
			Id: "Gagal memvalidasi warehouse product ID",
			En: "Failed to validate warehouse product ID",
		}, nil)
	}

	var supplierID *uint
	if body.IsFromSupplier && body.SupplierID != "" && body.SupplierID != "0" {
		sid, err := strconv.Atoi(body.SupplierID)
		if err == nil {
			uSid := uint(sid)
			supplierID = &uSid
		}
	}

	history := warehouse.WarehouseHistory{
		WarehouseProductID: uint(wpid),
		Type:               strings.ToLower(body.Type),
		Qty:                body.Qty,
		Reference:          body.Reference,
		Note:               body.Note,
		IsFromSupplier:     body.IsFromSupplier,
		SupplierID:         supplierID,
		CreatedBy:          currentUser.ID,
		UpdatedBy:          currentUser.ID,
	}

	// Begin GORM transaction to update warehouse product Qty too
	tx := variable.Db.Begin()

	var prod warehouse.WarehouseProduct
	if err := tx.First(&prod, uint(wpid)).Error; err != nil {
		tx.Rollback()
		return dto.NotFound(c, types.Language{
			Id: "Warehouse product tidak ditemukan",
			En: "Warehouse product not found",
		}, nil)
	}

	if strings.ToLower(body.Type) == "in" {
		prod.Qty += body.Qty
	} else if strings.ToLower(body.Type) == "out" {
		if prod.Qty < body.Qty {
			tx.Rollback()
			return dto.BadRequest(c, types.Language{
				Id: "Kuantitas stok tidak mencukupi",
				En: "Insufficient stock quantity",
			}, nil)
		}
		prod.Qty -= body.Qty
	} else {
		tx.Rollback()
		return dto.BadRequest(c, types.Language{
			Id: "Tipe riwayat tidak valid",
			En: "Invalid history type",
		}, nil)
	}

	if err := tx.Save(&prod).Error; err != nil {
		tx.Rollback()
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal mengupdate stok produk",
			En: "Failed to update product stock",
		}, nil)
	}

	if err := tx.Create(&history).Error; err != nil {
		tx.Rollback()
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal membuat riwayat gudang",
			En: "Failed to create warehouse history",
		}, nil)
	}

	tx.Commit()

	// Preload Supplier & User for return Map
	variable.Db.Preload("Supplier").Preload("Created").First(&history, history.ID)

	res := history.Map()
	res["type"] = strings.ToUpper(history.Type)
	res["user"] = currentUser.Name
	res["date"] = history.CreatedAt.Format(time.RFC3339)
	if history.Supplier != nil {
		res["supplier_name"] = history.Supplier.Name
	}

	return dto.Created(c, types.Language{
		Id: "Riwayat gudang berhasil ditambahkan",
		En: "Warehouse history added successfully!",
	}, res)
}

func HistoryInfiniteScroll(c *fiber.Ctx) error {
	var body struct {
		WarehouseProductID uint   `json:"warehouse_product_id" validate:"required"`
		Type               string `json:"type"`       // filter: "IN", "OUT", or empty for all
		Page               int    `json:"page"`       // default: 1
		Limit              int    `json:"limit"`      // default: 10
		StartDate          string `json:"start_date"` // filter: startDate "YYYY-MM-DD"
		EndDate            string `json:"end_date"`   // filter: endDate "YYYY-MM-DD"
	}
	if err := function.RequestBody(c, &body); err != nil {
		return dto.BodyBadRequest(c, err)
	}

	if body.Page <= 0 {
		body.Page = 1
	}
	if body.Limit <= 0 {
		body.Limit = 10
	}
	offset := (body.Page - 1) * body.Limit

	query := variable.Db.Model(&warehouse.WarehouseHistory{}).
		Where("warehouse_product_id = ?", body.WarehouseProductID).
		Order("created_at DESC")

	if body.Type != "" {
		query = query.Where("type = ?", strings.ToLower(body.Type))
	}

	if body.StartDate != "" {
		query = query.Where("created_at >= ?", body.StartDate+" 00:00:00")
	}
	if body.EndDate != "" {
		query = query.Where("created_at <= ?", body.EndDate+" 23:59:59")
	}

	var histories []warehouse.WarehouseHistory
	if err := query.
		Limit(body.Limit).
		Offset(offset).
		Preload("Supplier").
		Preload("Created").
		Find(&histories).
		Error; err != nil {
		return dto.InternalServerError(c, types.Language{
			Id: "Gagal mengambil riwayat",
			En: "Failed to get history",
		}, nil)
	}

	// Map result
	rows := make([]map[string]any, 0, len(histories))
	for _, h := range histories {
		row := h.Map()
		row["user"] = h.Created.Name
		row["date"] = h.CreatedAt.Format(time.RFC3339)
		row["type"] = strings.ToUpper(h.Type)

		if h.Supplier != nil {
			row["supplier_name"] = h.Supplier.Name
		}

		rows = append(rows, row)
	}

	return dto.OK(c, types.Language{
		Id: "Berhasil mendapatkan riwayat",
		En: "Success get history",
	}, fiber.Map{
		"rows": rows,
	})
}
