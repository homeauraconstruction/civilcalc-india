import test from "node:test";
import assert from "node:assert/strict";
import { backup, parseBackup } from "../src/backup.ts";
import { rates, tools, defaults, calculate } from "../src/engine.ts";
import { extraRates } from "../src/materials.ts";
const project = {
  project: "Monsoon & गली",
  prices: { ...rates, Steel: 75 },
  entries: [...Object.keys(tools), "bbs"].map((key, i) => ({
    ...calculate(
      key,
      defaults(key),
      { ...rates, Steel: 60 + i },
      key === "bbs" ? [{ radius: 50, angle: 120 }] : [],
    ),
    key,
    mark: "B" + i,
    inputs: "Example",
  })),
};
test("backup restores all nine tools, multiple historical rates and Unicode names", () => {
  const raw = backup(project);
  assert.deepEqual(parseBackup(raw), project);
  assert.equal(backup(parseBackup(raw)), raw);
});
test("optional planning rates travel with backups and reject invalid data", () => {
  const next = {
    ...project,
    planningRates: { ...extraRates, Water: 125.25, Wire: 0 },
  };
  assert.deepEqual(parseBackup(backup(next)), next);
  assert.throws(() =>
    backup({ ...next, planningRates: { ...extraRates, Wire: -1 } }),
  );
  const malformed = JSON.parse(backup(next));
  delete malformed.planningRates.Tiles;
  assert.throws(() => parseBackup(JSON.stringify(malformed)));
});
test("legacy bar entries and zero-cost projects survive", () => {
  const entries = project.entries.map(({ bends, ...rest }) => rest);
  const p = { ...project, entries };
  assert.deepEqual(parseBackup(backup(p)), p);
  assert.deepEqual(parseBackup(backup({ ...p, entries: [] })).entries, []);
});
test("reject malformed, oversized, unsupported and internally inconsistent files", () => {
  const raw = backup(project);
  for (const bad of [
    "{",
    "null",
    "{}",
    " ".repeat(4194305),
    raw.replace('"version":1', '"version":2'),
  ])
    assert.throws(() => parseBackup(bad));
  for (const mutate of [
    (p: typeof project) => p.entries[0].lines[0].rate++,
    (p: typeof project) => (p.entries[0].key = "constructor"),
    (p: typeof project) => p.entries[0].total++,
    (p: typeof project) => (p.prices.Paint = -1),
    (p: typeof project) => p.entries.at(-1)!.bar!.count++,
  ]) {
    const p = structuredClone(project);
    mutate(p);
    assert.throws(() => parseBackup(JSON.stringify(p)));
  }
});
