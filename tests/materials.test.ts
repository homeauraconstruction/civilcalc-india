import test from "node:test";
import assert from "node:assert/strict";
import {
  estimateMaterials,
  sample,
  allowances,
  defaultPrices,
  applyRates,
  materialRows,
} from "../src/materials.ts";

test("G+1 sample rates price converted volumes and water and sum rounded paise", () => {
  const e = estimateMaterials({ ...sample(), floors: "2" });
  assert.deepEqual(
    e.lines.map((l) => l.cost),
    [
      378000, 560000, 94500, 91746.58, 96560.45, 5440, 65000, 130000, 93600,
      9750,
    ],
  );
  assert.equal(e.totalCost, 1524597.03);
  assert.equal(e.costPerFloor, 762298.52);
  assert.equal(e.costPerSqft, 762.3);
  assert.equal(e.customRates, false);
  assert.equal(
    e.lines.find((l) => l.name === "Construction water")!.pricedQuantity,
    65,
  );
  const rows = materialRows(e);
  assert.ok(
    rows.some(
      (row) =>
        row.includes("Total material cost (INR)") && row.includes(e.totalCost),
    ),
  );
});
test("price edits affect only the relevant costs, including zero and decimal rates", () => {
  const before = estimateMaterials(sample());
  const edited = applyRates(defaultPrices, { Cement: "410.50", Water: "0" });
  const after = estimateMaterials(sample(), edited);
  assert.equal(after.customRates, true);
  assert.equal(after.totalCost, before.totalCost - 4275 - 4875);
  assert.equal(after.lines[0].cost, 184725);
  assert.equal(after.lines.at(-1)!.cost, 0);
  assert.deepEqual(
    after.lines.map((l) => l.total),
    before.lines.map((l) => l.total),
  );
  assert.equal(defaultPrices.Cement, 420);
  assert.equal(
    estimateMaterials(sample(), { ...defaultPrices, Construction: 1 })
      .totalCost,
    before.totalCost,
  );
});
test("rate validation keeps missing, negative and unsafe amounts out of exports", () => {
  for (const value of ["", "-1", "NaN", "1e7", "100000001", "Infinity"])
    assert.throws(() => applyRates(defaultPrices, { Water: value }));
  assert.throws(() =>
    estimateMaterials(
      { ...sample(), area: "1000000", floors: "100" },
      { ...defaultPrices, Steel: 1e8 },
    ),
  );
  const factors = sample().factors;
  factors[0] = "1";
  assert.equal(
    estimateMaterials(
      { ...sample(), factors, area: "100.5" },
      { ...defaultPrices, Cement: 10 },
    ).lines[0].cost,
    1.01,
  );
});

test("a 1,000 sq ft G+1 uses 2,000 sq ft, with wire linked to steel", () => {
  const estimate = estimateMaterials({ ...sample(), floors: "2" });
  assert.equal(estimate.totalArea, 2000);
  assert.deepEqual(
    Object.fromEntries(estimate.lines.map((l) => [l.name, l.total])),
    {
      "Cement (50 kg)": 900,
      "Reinforcing steel": 8000,
      Bricks: 10500,
      Sand: 1800,
      "Coarse aggregate": 2200,
      "Binding wire": 64,
      "Shuttering area": 2600,
      Tiles: 2600,
      Paint: 360,
      "Construction water": 65000,
    },
  );
  assert.ok(estimate.lines.every((l) => l.total === 2 * l.perFloor));
  assert.equal(estimate.custom, false);
});
test("adjusted steel changes wire, total uses unrounded area", () => {
  const draft = { ...sample(), area: "835.25", floors: "3" };
  draft.factors[allowances.findIndex((a) => a.name === "Reinforcing steel")] =
    "3500";
  const e = estimateMaterials(draft);
  assert.equal(e.custom, true);
  assert.equal(e.totalArea, 2505.75);
  assert.equal(e.lines.find((l) => l.name === "Binding wire")!.total, 70.161);
  assert.equal(
    e.lines.find((l) => l.name === "Cement (50 kg)")!.total,
    1127.5875,
  );
});
test("reject missing, negative and fractional floor counts and invalid allowances", () => {
  for (const floors of ["", "-1", "0", "1.5", "NaN", "101", "1e2"])
    assert.throws(() => estimateMaterials({ ...sample(), floors }));
  for (const area of ["", "0", "-1", "Infinity", "1e9"])
    assert.throws(() => estimateMaterials({ ...sample(), area }));
  for (const factor of ["", "-1", "NaN", "Infinity"])
    assert.throws(() =>
      estimateMaterials({
        ...sample(),
        factors: [factor, ...sample().factors.slice(1)],
      }),
    );
});
