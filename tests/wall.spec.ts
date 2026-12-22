import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test("deductions preserve manual area, isolate tools and stay with the saved line", async ({
  page,
  context,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const fill = (label: string, value: string) =>
    page.getByLabel(label, { exact: true }).fill(value);
  await page.goto("/");
  await context.setOffline(true);
  await click("Paint");
  await fill("Net area", "19");
  await click("Measure a wall and deduct openings");
  await fill("Wall width", "6");
  await fill("Wall height", "3");
  await click("Add opening");
  await fill("Opening 1 width", "1");
  await fill("Opening 1 height", "2.1");
  await click("Add opening");
  await fill("Opening 2 width", "1.2");
  await fill("Opening 2 height", "1");
  await fill("Opening 2 count", "2.5");
  await expect(page.getByRole("alert")).toContainText("whole count");
  await expect(page.getByRole("button", { name: "Add to BOQ" })).toHaveCount(0);
  await fill("Opening 2 count", "2");
  const net = page.getByText("Net area · 13.5 m²");
  await expect(net).toBeVisible();
  await expect(page.locator(".number")).toHaveText("2.835 L");
  await click("Imperial");
  await expect(page.getByText(/Net area · .*ft²/)).toBeVisible();
  await click("Metric");
  await expect(net).toBeVisible();
  await click("Add to BOQ");
  if (!process.env.CI)
    await page.screenshot({ path: "docs/wall.png", fullPage: true });
  await click("Remove Opening 1");
  await expect(page.getByText("Net area · 15.6 m²")).toBeVisible();
  await click("Brickwork");
  await expect(page.getByLabel("Net area", { exact: true })).toHaveValue("100");
  await click("Paint");
  await click("Enter net area instead");
  await expect(page.getByLabel("Net area", { exact: true })).toHaveValue("19");
  await click("BOQ (1)");
  const note = "Opening 2 · 2 × (1.2 × 1 m) = 2.4 m²";
  await expect(page.locator(".entry")).toContainText(note);
  const json = page.waitForEvent("download");
  await click("Back up JSON");
  const path = await (await json).path();
  await click("Remove Item 1");
  await page.getByLabel("Choose backup").setInputFiles(path);
  await click("Replace current project");
  await expect(page.locator(".entry")).toContainText(
    "Deduct 4.5 m² · Net area 13.5 m²",
  );
  const xlsx = page.waitForEvent("download");
  await click("Excel");
  const xml = strFromU8(
    unzipSync(await readFile(await (await xlsx).path()))[
      "xl/worksheets/sheet1.xml"
    ],
  );
  expect(xml).toContain(note);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText(new RegExp("Wall 6 × 3 m"))).toBeVisible();
});
test("only a confirmed project replacement clears unsaved walls across tools", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/");
  await click("Add to BOQ");
  await click("BOQ (1)");
  const download = page.waitForEvent("download");
  await click("Back up JSON");
  const path = await (await download).path();
  for (const tool of ["Brickwork", "Paint"]) {
    await click(tool);
    await click("Measure a wall and deduct openings");
    await page.getByLabel("Wall width").fill("7");
    await page.getByLabel("Wall height").fill("3");
    await expect(page.getByText("Net area · 21 m²")).toBeVisible();
  }
  await click("BOQ (1)");
  await page.getByLabel("Choose backup").setInputFiles(path);
  await click("Cancel");
  await click("Paint");
  await expect(page.getByLabel("Wall width")).toHaveValue("7");
  await click("BOQ (1)");
  await page.getByLabel("Choose backup").setInputFiles(path);
  await click("Replace current project");
  await expect(
    page.getByText("Project restored on this device."),
  ).toBeVisible();
  for (const tool of ["Brickwork", "Paint"]) {
    await click(tool);
    await expect(page.getByLabel("Wall width")).toHaveCount(0);
    await expect(page.getByLabel("Net area", { exact: true })).toHaveValue(
      "100",
    );
  }
});

test("standalone mobile wall entry handles feet and reset without network", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve("dist/CivilCalc-India.html")).href);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Menu");
  await click("Plaster");
  await click("Imperial");
  await click("Measure a wall and deduct openings");
  await click("Add opening");
  for (const [label, value] of Object.entries({
    "Wall width": "12",
    "Wall height": "9",
    "Opening 1 width": "3",
    "Opening 1 height": "7",
    "Opening 1 count": "2",
  }))
    await page.getByLabel(label, { exact: true }).fill(value);
  await expect(page.getByText("Net area · 66 ft²")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await click("Reset");
  await expect(page.getByLabel("Wall width")).toHaveCount(0);
  await expect(page.getByLabel("Net area", { exact: true })).toBeVisible();
});

test("wall and opening inputs describe their unit in both unit systems", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const labels = [
    "Wall width",
    "Wall height",
    "Opening 1 width",
    "Opening 1 height",
    "Opening 2 width",
    "Opening 2 height",
  ];
  await page.goto("/");
  await click("Paint");
  await click("Measure a wall and deduct openings");
  await click("Add opening");
  await click("Add opening");
  for (const label of labels)
    await expect(
      page.getByLabel(label, { exact: true }),
    ).toHaveAccessibleDescription("m");
  expect(
    await page
      .getByLabel("Opening 1 count", { exact: true })
      .getAttribute("aria-describedby"),
  ).toBeNull();
  await click("Imperial");
  for (const label of labels)
    await expect(
      page.getByLabel(label, { exact: true }),
    ).toHaveAccessibleDescription("ft");
  await click("Metric");
  await click("Remove Opening 1");
  await expect(
    page.getByLabel("Opening 1 width", { exact: true }),
  ).toHaveAccessibleDescription("m");
  await expect(
    page.getByLabel("Opening 1 height", { exact: true }),
  ).toHaveAccessibleDescription("m");
  await expect(page.getByLabel("Opening 2 width", { exact: true })).toHaveCount(
    0,
  );
});
