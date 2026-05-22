import { expect, test } from "@playwright/test";

import { backendUrl, frontendUrl } from "./variable";
import { playNotification } from "./function";

import Prepare from "./prepare";
import Landing from "./landing";
import Login from "./login";

// Module ...
import Role from "./modules/role";
import User from "./modules/user";
import Company from "./modules/company";
import Product from "./modules/product";
import Supplier from "./modules/supplier";
import Warehouse from "./modules/warehouse";

test("Full Testing", async ({ page }) => {
  // console.log({ argv, args, module_selected });
  // expect(true).toBeTruthy();
  // return;

  try {
    await Prepare(page);

    // Ambil setting dari database/table setting
    const settingsRes = await page.request.get(`${backendUrl}/api/setting/all`);
    expect(settingsRes.ok()).toBeTruthy();
    const settingsData = (await settingsRes.json()) as {
      data?: Record<string, string>;
    };
    const isForceLogin = settingsData.data?.is_force_login === "true";

    await page.goto(frontendUrl);
    if (!isForceLogin) {
      await Landing(page);
    }
    await Login(page); // Super Admin

    // ---------------------------------------------- //
    // Module ...

    await Role(page);
    await User(page);
    await Company(page);
    await Product(page);
    await Supplier(page);
    await Warehouse(page);

    // ---------------------------------------------- //
    // wait for navigation or success
    // await expect(page).toHaveURL(/.*select-role/); // for user not su

    // Keep the browser open after finish
    await playNotification("finish", 0.5);
    await page.pause();
  } catch (err) {
    await playNotification("error");
    throw err;
  }
});
