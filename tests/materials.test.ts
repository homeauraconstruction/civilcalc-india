import test from "node:test";
import assert from "node:assert/strict";
import { estimateMaterials, sample, allowances } from "../src/materials.ts";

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
