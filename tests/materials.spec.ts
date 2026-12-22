import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { strFromU8, unzipSync } from "fflate";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test("area estimate updates, exports separately and leaves measured BOQ intact", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Add to BOQ");
  await click("Material thumb rules");
  await expect(page).toHaveURL(/#materials$/);
  const floors = page.getByLabel("Number of floors", { exact: true });
  await floors.fill("2");
  await expect(page.getByText("2,000 ft²", { exact: true })).toBeVisible();
  const row = (name: string) => page.getByRole("row").filter({ hasText: name });
  await expect(row("Cement").getByRole("cell").last()).toContainText(
    "900 bags",
  );
  await expect(row("Binding wire").getByRole("cell").last()).toHaveText(
    "64 kg",
  );
  if (!process.env.CI)
    await page.screenshot({ path: "docs/materials.png", fullPage: true });
  await click("Edit thumb rules");
  await page.getByLabel("Reinforcing steel allowance").fill("3500");
  await expect(row("Binding wire").getByRole("cell").last()).toHaveText(
    "56 kg",
  );
  const waiting = page.waitForEvent("download");
  await click("Excel");
  const file = await waiting;
  const xml = strFromU8(
    unzipSync(await readFile(await file.path()))["xl/worksheets/sheet1.xml"],
  );
  expect(xml).toContain("<v>7000</v>");
  expect(xml).toContain("<v>56</v>");
  expect(xml).toContain("Custom factors");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText("Building size")).toBeHidden();
  await expect(row("Binding wire")).toBeVisible();
  await page.pdf({ path: "test-results/materials.pdf", format: "A4" });
  await page.emulateMedia({ media: "screen" });
  await click("Restore sample factors");
  await expect(row("Binding wire").getByRole("cell").last()).toHaveText(
    "64 kg",
  );
  await click("BOQ (1)");
  await expect(page.locator(".entry")).toHaveCount(1);
  await click("Material thumb rules");
  await expect(floors).toHaveValue("2");
  await floors.fill("1.5");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await click("Reset");
  await expect(floors).toHaveValue("1");
});
test("phone can open the built-in offline estimate and edit both inputs", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await context.setOffline(true);
  await page.goto(
    pathToFileURL(resolve("dist/CivilCalc-India.html")).href + "#materials",
  );
  await page.getByLabel("Toggle theme").click();
  await page
    .getByLabel("Built-up area per floor", { exact: true })
    .fill("1250");
  await page.getByLabel("Number of floors", { exact: true }).fill("3");
  await expect(page.getByText("3,750 ft²", { exact: true })).toBeVisible();
  await expect(page.getByText("15,000 kg", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.screenshot({
    path: "test-results/materials-mobile.png",
    fullPage: true,
  });
});
