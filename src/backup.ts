import {
  arcMm,
  calculate,
  defaults,
  rates,
  tools,
  units,
  weight,
  type Entry,
  type Material,
} from "./engine.ts";
import { extraRates } from "./materials.ts";
export type Project = {
  project: string;
  prices: typeof rates;
  planningRates?: typeof extraRates;
  entries: Entry[];
};
export const maxBytes = 4 * 1024 * 1024;
const format = "CivilCalc India";
function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Invalid project data. Check the file and try again.");
}
const number = (v: number, max = 1e12) =>
  Number.isFinite(v) && v >= 0 && v <= max;
const text = (s: string, max: number) =>
  typeof s === "string" && s.length <= max;
const close = (a: number, b: number) =>
  Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b));
function shape(value: unknown, keys: string[]) {
  check(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).every((k) => keys.includes(k)),
  );
}
// A v1.0 entry retained formatted inputs, not full-precision source values.
// Validate the saved financial snapshot without re-pricing at today's rates.
function validateEntry(e: Entry) {
  shape(e, [
    "key",
    "mark",
    "inputs",
    "bar",
    "bends",
    "label",
    "value",
    "unit",
    "details",
    "items",
    "lines",
    "total",
  ]);
  check(
    typeof e.key === "string" &&
      Object.hasOwn(tools, e.key) &&
      text(e.mark, 60) &&
      text(e.inputs, 8192),
  );
  const example = calculate(e.key, defaults(e.key), rates);
  check(
    e.label === example.label &&
      e.unit === example.unit &&
      number(e.value) &&
      (e.details === undefined || text(e.details, 300)),
  );
  const materials = Object.keys(example.items) as Material[];
  shape(e.items, materials);
  check(Array.isArray(e.lines) && e.lines.length === materials.length);
  let paise = 0;
  for (const [i, l] of e.lines.entries()) {
    shape(l, ["material", "unit", "rate", "qty", "amount"]);
    check(
      l.material === materials[i] &&
        l.unit === units[l.material] &&
        number(l.qty) &&
        l.qty === e.items[l.material] &&
        number(l.rate, 1e8),
    );
    const cost = Math.round(l.qty * l.rate * 100);
    check(l.amount === cost / 100);
    paise += cost;
  }
  check(number(e.total) && e.total === paise / 100);
  if (example.bar) {
    shape(e.bar, ["diameter", "count"]);
    check(
      e.bar &&
        number(e.bar.count, 1e8) &&
        Number.isInteger(e.bar.count) &&
        e.bar.count > 0 &&
        number(e.bar.diameter, 1e8) &&
        e.bar.diameter > 0,
    );
    check(close(e.items.Steel!, weight(e.bar.diameter, e.value * e.bar.count)));
    if (e.bends !== undefined) {
      check(
        Array.isArray(e.bends) && e.bends.length > 0 && e.bends.length <= 50,
      );
      for (const b of e.bends) {
        shape(b, ["radius", "angle"]);
        arcMm(b);
      }
    }
  } else check(e.bar === undefined && e.bends === undefined);
}
export function parseBackup(raw: string): Project {
  if (new TextEncoder().encode(raw).length > maxBytes)
    throw Error("Backup exceeds 4 MB.");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw Error("Invalid JSON. Choose a CivilCalc backup.");
  }
  check(parsed?.format === format);
  if (parsed.version !== 1) throw Error("Unsupported backup version.");
  shape(parsed, [
    "format",
    "version",
    "project",
    "entries",
    "prices",
    "planningRates",
  ]);
  const { project, entries, prices, planningRates } = parsed as Project;
  check(text(project, 90) && Array.isArray(entries));
  shape(prices, Object.keys(rates));
  for (const m of Object.keys(rates) as Material[])
    check(number(prices[m], 1e8));
  entries.forEach(validateEntry);
  if (planningRates !== undefined) {
    shape(planningRates, Object.keys(extraRates));
    for (const k of Object.keys(extraRates) as (keyof typeof extraRates)[])
      check(number(planningRates[k], 1e8));
    return { project, prices, entries, planningRates };
  }
  return { project, prices, entries };
}
export function backup({ project, entries, prices, planningRates }: Project) {
  const raw = JSON.stringify({
    format,
    version: 1,
    project,
    prices,
    entries,
    planningRates,
  });
  parseBackup(raw);
  return raw;
}
