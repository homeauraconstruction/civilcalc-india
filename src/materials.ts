// Planning allowances per 1,000 square feet, except binding wire (per tonne of steel).
// See docs/calculations.md for sources and exclusions.
export const allowances = [
  { name: "Cement (50 kg)", unit: "bags", factor: 450 },
  { name: "Reinforcing steel", unit: "kg", factor: 4000 },
  { name: "Bricks", unit: "pcs", factor: 5250 },
  { name: "Sand", unit: "ft³", factor: 900 },
  { name: "Coarse aggregate", unit: "ft³", factor: 1100 },
  { name: "Binding wire", unit: "kg", factor: 8 },
  { name: "Shuttering area", unit: "ft²", factor: 1300 },
  { name: "Tiles", unit: "ft²", factor: 1300 },
  { name: "Paint", unit: "L", factor: 180 },
  { name: "Construction water", unit: "L", factor: 32500 },
] as const;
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
export function estimateMaterials(draft: MaterialDraft) {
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
  const steel =
    factors[allowances.findIndex((a) => a.name === "Reinforcing steel")];
  const lines = allowances.map(({ name, unit }, i) => {
    const wire = name === "Binding wire";
    const basis = wire ? "tonne of steel" : "1,000 ft²";
    const factor = factors[i];
    const effective = wire ? (steel / 1000) * factor : factor;
    const quantity = (sqft: number) =>
      Number(((sqft * effective) / 1000).toPrecision(14));
    return {
      name,
      unit,
      basis,
      factor,
      perFloor: quantity(area),
      total: quantity(totalArea),
    };
  });
  return {
    area,
    floors,
    totalArea,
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
    ["Material", "Unit", "Per floor", "All floors", "Allowance", "Per"],
    ...result.lines.map((l) => [
      l.name,
      l.unit,
      l.perFloor,
      l.total,
      l.factor,
      l.basis,
    ]),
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
