import { test, expect } from "@playwright/test";
import { unzipSync, strFromU8 } from "fflate";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { tools } from "../src/engine.ts";
test("worksheet and linked examples work after one online visit", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.goto("/field-check.html");
  expect(
    await page
      .getByAltText("QR code for the worked example")
      .evaluate((el) => (el instanceof HTMLImageElement ? el.naturalWidth : 0)),
  ).toBeGreaterThan(0);
  await page.goto("/#examples/bbs");
  const input = page.getByLabel("Your result", { exact: true });
  await expect(input).toHaveAccessibleDescription("m");
  await input.fill("1.2513275");
  await page.getByText("Reveal calculation").click();
  await expect(
    page.getByText("0.000001 m above the displayed result", { exact: true }),
  ).toBeVisible();
});
test("check a result privately and keep project data out of the review note", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "BOQ (0)" }).click();
  await page.getByLabel("Project name").fill("Private example project");
  await page.getByText("Try a worked example", { exact: false }).click();
  await context.setOffline(true);
  const input = page.getByLabel("Your result", { exact: true });
  await input.fill("1,2");
  await expect(page.getByRole("alert")).toBeVisible();
  await input.fill("2.75");
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await page.getByText("Reveal calculation").click();
  await expect(
    page.getByText("0.25 m³ below the displayed result", { exact: true }),
  ).toBeVisible();
  await page.getByText("Prepare a review note").click();
  const note = await page
    .getByLabel("Review note", { exact: true })
    .inputValue();
  expect(note).toContain("2.75 m³");
  expect(note).not.toContain("Private example project");
  expect(page.url()).not.toContain("2.75");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "2.75",
  );
  await page.getByText("Next example", { exact: false }).click();
  await expect(input).toHaveValue("");
  await input.fill("20,90,000");
  await page.getByText("Reveal calculation").click();
  await expect(
    page.getByText("Same to six decimal places", { exact: true }),
  ).toBeVisible();
});
test("printable classroom example links to the correct calculation", async ({
  page,
}) => {
  await page.goto("/field-check.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Two bends, one bar",
  );
  await expect(
    page.getByRole("link", { name: "open the worked example" }),
  ).toHaveAttribute(
    "href",
    "https://homeauraconstruction.github.io/civilcalc-india/#examples/bbs",
  );
  await page.emulateMedia({ media: "print" });
  await page.setViewportSize({ width: 674, height: 1002 });
  await expect(
    page.getByAltText("QR code for the worked example"),
  ).toHaveJSProperty("complete", true);
  await page.screenshot({ path: "test-results/classroom.png", fullPage: true });
  await page.pdf({
    path: "test-results/Two-bends-one-bar.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
});
test("restore mixed-radius marks into a fresh browser context", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Bar bending schedule");
  await click("Add bend");
  await page.getByLabel("Bend 2 radius").fill("60");
  await click("Add to BOQ");
  await click("BOQ (1)");
  const download = page.waitForEvent("download");
  await click("Back up JSON");
  const file = await (await download).path();
  const second = await browser.newPage();
  try {
    await second.goto(page.url());
    await second.getByRole("button", { name: "BOQ (0)" }).click();
    await second.getByLabel("Choose backup").setInputFiles(file);
    await second.getByText("Replace current project").click();
    await second.reload();
    await second.getByRole("button", { name: "BOQ (1)" }).click();
    await expect(second.locator(".entry")).toContainText(
      "Bend 2 R 60 mm × 90°",
    );
    await expect(second.locator("tbody tr")).toContainText("5.22");
  } finally {
    await second.close();
  }
});
test("example links preserve work and use the same result with Hindi labels", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Width", { exact: true }).fill("8");
  await page.getByText("Try a worked example", { exact: false }).click();
  await page.getByText("Reveal calculation").click();
  await expect(page.getByTestId("answer")).toHaveText("3 m³");
  await page.getByText("Show draft labels", { exact: false }).click();
  await expect(page.getByText("चौड़ाई", { exact: true })).toBeVisible();
  await expect(page.getByTestId("answer")).toHaveText("3 m³");
  await page.getByText("Back to calculators").click();
  await expect(page.locator(".number")).toHaveText("6 m³");
  await page.goto("/#examples/bbs");
  await page.reload();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByLabel("Your result", { exact: true }).fill("1.25");
  await page.getByText("Reveal calculation").click();
  await expect(page.getByTestId("answer")).toHaveText("1.251327 m");
  await expect(page.getByText("दूसरा मोड़")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  if (!process.env.CI)
    await page.screenshot({ path: "docs/example.png", fullPage: true });
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("answer")).toBeVisible();
});
test("offline backup, preview, cancellation and explicit restore", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await context.setOffline(true);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Add to BOQ");
  await click("BOQ (1)");
  await page.getByLabel("Project name").fill("South block");
  const download = page.waitForEvent("download");
  await click("Back up JSON");
  const path = await (await download).path();
  await click("Remove Item 1");
  await page.getByLabel("Project name").fill("Keep me");
  const input = page.getByLabel("Choose backup");
  await input.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  });
  await expect(page.getByRole("alert")).toBeVisible();
  await input.setInputFiles(path);
  await expect(page.getByText("Restore preview")).toBeVisible();
  await click("Cancel");
  await expect(page.getByLabel("Project name")).toHaveValue("Keep me");
  await expect(page.locator(".entry")).toHaveCount(0);
  await input.setInputFiles(path);
  await click("Replace current project");
  await expect(page.getByLabel("Project name")).toHaveValue("South block");
  await expect(page.locator(".entry")).toHaveCount(1);
  await expect(
    page.getByText("Project restored on this device."),
  ).toBeVisible();
});
test("second radius, unit change, invalid input and reset", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Bar bending schedule").click();
  await button("Add bend").click();
  await page.getByLabel("Bend 2 radius").fill("60");
  await expect(page.locator(".number")).toHaveText("5.22 m");
  await expect(
    page.getByText("Bend 2 · R 60 mm × 90° = 94.248 mm"),
  ).toBeVisible();
  await button("Imperial").click();
  await expect(page.locator(".number")).toHaveText("17.126 ft");
  await button("Metric").click();
  await page.getByLabel("Bend 2 angle").fill("");
  await expect(page.getByRole("alert")).toBeVisible();
  await button("Reset").click();
  await expect(page.locator(".number")).toHaveText("5.126 m");
  await expect(page.getByLabel("Bend 2 angle")).toHaveCount(0);
});
test("all calculators, schedule, saved rates and exports", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(page.locator(".number")).toHaveText("3 m³");
  if (!process.env.CI)
    await page.screenshot({ path: "docs/dashboard.png", fullPage: true });
  await button("Imperial").click();
  await expect(page.locator(".number")).toHaveText("105.944 ft³");
  await button("Metric").click();
  await page.getByLabel("Width", { exact: true }).fill("0");
  await expect(page.getByRole("alert")).toBeVisible();
  await button("Reset").click();
  await button("Material rates").click();
  await page.getByLabel("Paint", { exact: true }).fill("100");
  await button("Save rates").click();
  for (const [key, t] of Object.entries(tools)) {
    await button(t.title).click();
    await expect(page.locator(".number")).not.toHaveText("—");
    await page.getByText("Formula & assumptions").click();
    await page
      .getByPlaceholder("Optional")
      .fill(key === "bbs" ? "B-01" : "=" + key + " & <1>");
    await button("Add to BOQ").click();
    await expect(button("Added to BOQ")).toBeVisible();
  }
  await page.reload();
  await button("BOQ (9)").click();
  await expect(page.locator(".entry")).toHaveCount(9);
  await expect(page.locator(".total")).toHaveCount(2);
  await expect(page.getByText("Grand total")).toHaveCount(0);
  await expect(page.getByRole("note")).toContainText("may already include");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.locator("tbody tr").first().locator("td")).toHaveText([
    "B-01",
    "12",
    "10",
    "5.126",
    "51.257",
    "45.506",
  ]);
  await expect(
    page.locator(".entry").filter({ hasText: "B-01" }),
  ).toContainText("51.257 m total");
  await expect(
    page.locator(".entry").filter({ hasText: "=paint" }),
  ).toContainText("₹2,100");
  const waiting = page.waitForEvent("download");
  await button("Excel").click();
  const file = await waiting;
  await file.saveAs("test-results/estimate.xlsx");
  const xml = strFromU8(
    unzipSync(await readFile(await file.path()))["xl/worksheets/sheet1.xml"],
  );
  expect(xml).toContain("=paint &amp; &lt;1&gt;");
  expect(xml).toContain("<v>2100</v>");
  expect(xml).toContain("Diameter (mm)");
  expect(xml).toContain("Material totals");
  expect(xml).toContain("Area estimate");
  expect(xml).toContain("Materials only");
  expect(xml).not.toContain("Grand total");
  expect(xml).not.toContain("<f>");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText("CivilCalc India · Site estimate")).toBeVisible();
  await expect(page.getByText("Materials only")).toBeVisible();
  await expect(page.locator("nav")).toBeHidden();
  const bytes = await page.pdf({
    path: "test-results/estimate.pdf",
    format: "A4",
  });
  expect(bytes.length).toBeGreaterThan(10000);
  await page.emulateMedia({ media: "screen" });
  await button("Remove B-01").click();
  await expect(page.locator(".entry")).toHaveCount(8);
});
test("mobile, dark theme and offline reload", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByLabel("Toggle theme").click();
  page.on("requestfailed", (req) => console.log(req.url(), req.failure()));
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".dark")).toBeVisible();
  if (!process.env.CI)
    await page.screenshot({ path: "docs/mobile.png", fullPage: true });
  for (const t of [
    ...Object.values(tools).map((t) => t.title),
    "Material rates",
    "Bill of quantities",
  ]) {
    await page.getByLabel("Menu", { exact: true }).click();
    await page.locator("nav button").filter({ hasText: t }).first().click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  }
});
test("standalone build runs without network", async ({ page, context }) => {
  page.on("requestfailed", (req) => console.log(req.url(), req.failure()));
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve("dist/CivilCalc-India.html")).href);
  await expect(page.locator(".number")).toHaveText("3 m³");
  await page.getByText("Try a worked example", { exact: false }).click();
  await page.getByLabel("Your result", { exact: true }).fill("3");
  await page.getByText("Reveal calculation").click();
  await page.getByText("Prepare a review note").click();
  await expect(page.getByLabel("Review note", { exact: true })).toHaveValue(
    /CivilCalc India v1\.5\.0\n/,
  );
});
