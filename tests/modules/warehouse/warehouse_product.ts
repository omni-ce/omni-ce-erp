import type { Page } from "@playwright/test";
import {
  buttonClick,
  inputFill,
  playNotification,
  scrollDown,
  selectSearchOption,
} from "../../function";
import { checkModuleStart } from "../../variable";

async function WarehouseProduct(page: Page) {
  if (checkModuleStart("Warehouse Product", "product")) {
    return;
  }

  //# Warehouse Product
  // click submenu warehouse: product
  await buttonClick(page, ".sidebar-menu-warehouse-product");

  await insertNewWarehouseProduct(
    page,
    "Gudang Utama",
    "Macbook",
    true,
    "Box",
    2,
    "Pcs",
  );

  //# end delay
  await playNotification("section");
}

export default WarehouseProduct;

const insertNewWarehouseProduct = async (
  page: Page,
  location_search: string,
  product_search: string,
  is_converted: boolean,
  unit_in_search: string,
  out_conversion_qty: number,
  unit_out_search: string,
) => {
  // click button add
  await buttonClick(page, ".warehouse-product-pagination-button-add");

  // select warehouse_location_id
  await selectSearchOption(page, "warehouse_location_id", location_search);

  // select product_id
  await selectSearchOption(page, "product_id", product_search);

  if (is_converted) {
    // click switch conversion if needed
    await buttonClick(page, ".field-switch-is_converted", 1000);

    // select unit_in
    await selectSearchOption(page, "unit_in", unit_in_search);

    // input out_conversion_qty
    await inputFill(
      page,
      "#field-out_conversion_qty",
      String(out_conversion_qty),
    );

    // select unit_out
    await selectSearchOption(page, "unit_out", unit_out_search);
  }

  // click button save
  await buttonClick(page, ".warehouse-product-pagination-button-save", 1000);

  await buttonClick(page, ".warehouse-product-pagination-button-extra-0", 1000);
  await scrollDown(
    page,
    "#root > div.h-screen.overflow-hidden.bg-dark-900.flex > div > main",
    600,
  );

  //# add item in
  await buttonClick(page, ".product-item-in", 1000);

  // check is from supplier
  await buttonClick(page, ".field-checkbox-is_from_supplier");

  // select supplier_id
  await selectSearchOption(page, "supplier_id", "global");

  await inputFill(page, ".field-text-reference", "IPX2026001");
  await inputFill(page, ".field-number-qty", "2");
  await inputFill(page, ".field-textarea-note", "Test Inserted Product");

  await buttonClick(page, ".product-item-in-save", 1000);

  //# add item out
  await buttonClick(page, ".product-item-out", 1000);
  await inputFill(page, ".field-text-reference", "OPX2026001");
  await inputFill(page, ".field-number-qty", "1");
  await inputFill(page, ".field-textarea-note", "Test Out Product");
  await buttonClick(page, ".product-item-out-save", 1000);
};
