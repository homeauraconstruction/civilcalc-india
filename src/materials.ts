import { rates } from "./engine.ts";

// Illustrative INR prices. The other six prices come from Material rates.
export const extraRates = { Wire: 85, Shuttering: 25, Tiles: 50, Water: 150 };
export const defaultPrices = { ...rates, ...extraRates };
export type MaterialPrices = typeof defaultPrices;
export const priceScope =
  "Illustrative INR rates unless updated. Includes shuttering hire and water. Excludes labour, transport and taxes unless included in your quotes.";
// Planning allowances per 1,000 square feet, except binding wire (per tonne of steel).
// See docs/calculations.md for sources and exclusions.
export const allowances = [
  {
    name: "Cement (50 kg)",
    unit: "bags",
    factor: 450,
    key: "Cement",
    rateUnit: "bag",
  },
  {
    name: "Reinforcing steel",
    unit: "kg",
    factor: 4000,
    key: "Steel",
    rateUnit: "kg",
  },
  {
    name: "Bricks",
    unit: "pcs",
    factor: 5250,
    key: "Bricks",
    rateUnit: "brick",
  },
  { name: "Sand", unit: "ft³", factor: 900, key: "Sand", rateUnit: "m³" },
  {
    name: "Coarse aggregate",
    unit: "ft³",
    factor: 1100,
    key: "Aggregate",
    rateUnit: "m³",
  },
  { name: "Binding wire", unit: "kg", factor: 8, key: "Wire", rateUnit: "kg" },
  {
    name: "Shuttering area",
    unit: "ft²",
    factor: 1300,
    key: "Shuttering",
    rateUnit: "ft²",
  },
  { name: "Tiles", unit: "ft²", factor: 1300, key: "Tiles", rateUnit: "ft²" },
  { name: "Paint", unit: "L", factor: 180, key: "Paint", rateUnit: "L" },
  {
    name: "Construction water",
    unit: "L",
    factor: 32500,
    key: "Water",
    rateUnit: "1,000 L",
  },
] as const;
export type PriceEdits = Partial<
  Record<(typeof allowances)[number]["key"], string>
>;
export function applyRates(base: MaterialPrices, changes: PriceEdits) {
  const next = { ...base };
  for (const { key, name } of allowances) {
    const raw = changes[key];
    if (raw !== undefined) next[key] = amount(raw, name + " rate", 0, 1e8);
    if (!Number.isFinite(next[key]) || next[key] < 0 || next[key] > 1e8)
      throw Error("Check the rate for " + name + ".");
  }
  return next;
}
export const sample = () => ({
  area: "1000",
  floors: "1",
  factors: allowances.map((a) => String(a.factor)),
});
export type MaterialDraft = ReturnType<typeof sample>;
export const planningNote =
  "Low-rise RCC housing with brick walls. Approximate quantities only. Check drawings, soil conditions and local consumption before budgeting or ordering.";
export const exclusions =
  "Measure separately from plans: doors, windows, plumbing, electrical, sanitary fittings, waterproofing, putty and site works.";
export const referenceLinks = {
  Houseyog:
    "https://www.houseyog.com/blog/construction-material-estimation-india-beginner-boq-guide/",
  Aarna:
    "https://aarnaconstructions.com/house-construction-cost-calculator-india/",
};
function amount(text: string, name: string, min: number, max: number) {
  const n = Number(text);
  if (
    !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text.trim()) ||
    !Number.isFinite(n) ||
    n < min ||
    n > max
  )
    throw Error(name + " must be between " + min + " and " + max + ".");
  return n;
}
// Round each extended price to the nearest paise before summing the rows.
function toPaise(inr: number) {
  const p = Math.round(Number((inr * 100).toPrecision(15)));
  if (!Number.isSafeInteger(p) || p > 1e14)
    throw Error("Estimate too large. Check the area, allowances and rates.");
  return p;
}
export function estimateMaterials(
  draft: MaterialDraft,
  prices: MaterialPrices = defaultPrices,
) {
  const area = amount(
    draft.area,
    "Built-up area per floor (ft²)",
    1,
    1_000_000,
  );
  const floors = amount(draft.floors, "Number of floors", 1, 100);
  if (!/^\d+$/.test(draft.floors.trim()))
    throw Error("Use a whole number of floors including the ground floor.");
  const factors = allowances.map((a, i) =>
    amount(draft.factors[i] ?? "", a.name + " allowance", 0, 1_000_000),
  );
  const totalArea = Number((area * floors).toPrecision(14));
  const steel = factors[allowances.findIndex((a) => a.key === "Steel")];
  let totalPaise = 0;
  const lines = allowances.map(({ name, unit, key, rateUnit }, i) => {
    const wire = key === "Wire";
    const basis = wire ? "tonne of steel" : "1,000 ft²";
    const factor = factors[i];
    const effective = wire ? (steel / 1000) * factor : factor;
    const quantity = (sqft: number) =>
      Number(((sqft * effective) / 1000).toPrecision(14));
    const total = quantity(totalArea);
    const pricedQuantity =
      rateUnit === "m³"
        ? total * 0.3048 ** 3
        : key === "Water"
          ? total / 1000
          : total;
    const rate = prices[key];
    if (!Number.isFinite(rate) || rate < 0 || rate > 1e8)
      throw Error("Check the rate for " + name + ".");
    const paise = toPaise(pricedQuantity * rate);
    totalPaise += paise;
    return {
      name,
      unit,
      basis,
      factor,
      perFloor: quantity(area),
      total,
      rateUnit,
      rate,
      pricedQuantity,
      cost: paise / 100,
    };
  });
  return {
    area,
    floors,
    totalArea,
    totalCost: totalPaise / 100,
    costPerFloor: toPaise(totalPaise / 100 / floors) / 100,
    costPerSqft: toPaise(totalPaise / 100 / totalArea) / 100,
    customRates: allowances.some(
      ({ key }) => prices[key] !== defaultPrices[key],
    ),
    lines,
    custom: allowances.some((a, i) => a.factor !== factors[i]),
  };
}
export type MaterialEstimate = ReturnType<typeof estimateMaterials>;
export function materialRows(result: MaterialEstimate) {
  return [
    [
      "CivilCalc India",
      "Preliminary material estimate",
      result.custom ? "Custom factors" : "Sample factors",
    ],
    [
      "Area per floor (ft²)",
      result.area,
      "Floors incl. ground",
      result.floors,
      "Total area (ft²)",
      result.totalArea,
    ],
    [
      "Material",
      "Unit",
      "Per floor",
      "All floors",
      "Allowance",
      "Per",
      "Priced quantity",
      "Rate unit",
      "INR per unit",
      "Cost (INR)",
    ],
    ...result.lines.map((l) => [
      l.name,
      l.unit,
      l.perFloor,
      l.total,
      l.factor,
      l.basis,
      l.pricedQuantity,
      l.rateUnit,
      l.rate,
      l.cost,
    ]),
    [
      "Total material cost (INR)",
      result.totalCost,
      "INR per floor",
      result.costPerFloor,
      "INR per ft²",
      result.costPerSqft,
    ],
    [result.customRates ? "Edited rates" : "Sample rates"],
    [priceScope],
    [
      "Item cost = priced quantity × rate, rounded to paise. Volumes use m³ and water uses 1,000 L. Do not add to a whole-building cost or duplicate BOQ items.",
    ],
    [],
    [
      "Area × allowance ÷ 1,000. Binding wire = steel in tonnes × allowance. No additional waste or pack rounding.",
    ],
    [planningNote],
    [exclusions],
    [
      "Shuttering is contact area, not purchased sheet area. Water includes mixing and curing.",
    ],
    ["Reference", referenceLinks.Houseyog],
    ["Finishes", referenceLinks.Aarna],
  ];
}
