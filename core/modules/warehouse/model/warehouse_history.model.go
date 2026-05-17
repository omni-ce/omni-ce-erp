package model

import (
	supplier "react-go/core/modules/supplier/model"
	user "react-go/core/modules/user/model"
	"time"

	"github.com/google/uuid"
)

const (
	WarehouseHistoryIN  = "in"
	WarehouseHistoryOUT = "out"
)

type WarehouseHistory struct {
	ID                 uint `json:"id" gorm:"autoIncrement;primaryKey"`
	WarehouseProductID uint `json:"warehouse_product_id" gorm:"type:bigint;uniqueIndex:idx_warehouse_product;not null"`

	Type           string `json:"type" gorm:"type:varchar(10);not null"`
	Qty            int    `json:"qty" gorm:"type:integer;not null"`
	Reference      string `json:"reference" gorm:"type:varchar(255);not null"`
	Note           string `json:"note" gorm:"type:text"`
	IsFromSupplier bool   `json:"is_from_supplier" gorm:"type:boolean;default:false"`
	SupplierID     *uint  `json:"supplier_id" gorm:"type:bigint"`

	// relations
	WarehouseProduct WarehouseProduct         `json:"warehouse_product" gorm:"foreignKey:WarehouseProductID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;"`
	Supplier         *supplier.SupplierEntity `json:"supplier" gorm:"foreignKey:SupplierID;references:ID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"`

	// SLA: create & update by user
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`
	CreatedBy uuid.UUID `json:"created_by" gorm:"type:char(36);not null"`
	UpdatedAt time.Time `json:"updated_at" gorm:"autoUpdateTime"`
	UpdatedBy uuid.UUID `json:"updated_by" gorm:"type:char(36);not null"`

	// relations
	Created user.User `json:"created" gorm:"foreignKey:CreatedBy;references:ID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;"`
	Updated user.User `json:"updated" gorm:"foreignKey:UpdatedBy;references:ID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;"`
}

func (s *WarehouseHistory) Map() map[string]any {
	res := map[string]any{
		"id":                   s.ID,
		"warehouse_product_id": s.WarehouseProductID,
		"type":                 s.Type,
		"qty":                  s.Qty,
		"reference":            s.Reference,
		"note":                 s.Note,
		"is_from_supplier":     s.IsFromSupplier,
		"supplier_id":          s.SupplierID,
		"created_at":           s.CreatedAt,
		"created_by":           s.CreatedBy,
		"updated_at":           s.UpdatedAt,
		"updated_by":           s.UpdatedBy,
	}

	if s.Supplier != nil {
		res["supplier"] = s.Supplier.Map()
	}

	return res
}
