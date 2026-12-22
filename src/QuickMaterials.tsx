import { useState } from "react";
import {
  Building2,
  Package,
  Grip,
  BrickWall,
  Mountain,
  Layers,
  Cable,
  PanelsTopLeft,
  Grid2X2,
  PaintRoller,
  Droplets,
  SlidersHorizontal,
  Printer,
  FileSpreadsheet,
  RotateCcw,
  IndianRupee,
} from "lucide-react";
import {
  applyRates,
  defaultPrices,
  priceScope,
  type PriceEdits,
  type MaterialPrices,
  allowances,
  estimateMaterials,
  sample,
  materialRows,
  referenceLinks,
  planningNote,
  exclusions,
  type MaterialDraft,
} from "./materials";
import { downloadSheet, sheetBytes } from "./export";

const marks = [
  Package,
  Grip,
  BrickWall,
  Mountain,
  Layers,
  Cable,
  PanelsTopLeft,
  Grid2X2,
  PaintRoller,
  Droplets,
];
const fmt = (n: number) =>
  n > 0 && n < 0.001
    ? n.toPrecision(3)
    : n.toLocaleString("en-IN", { maximumFractionDigits: 3 });
const money = (n: number) =>
  "₹" +
  n.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
const showRate = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumSignificantDigits: 15 });
function Floors({ count }: { count: number }) {
  const levels = Math.min(count, 5);
  return (
    <svg viewBox="0 0 140 132" className="drawing storeys" aria-hidden="true">
      {Array.from({ length: levels }, (_, i) => (
        <g
          key={i}
          transform={"translate(0 " + ((levels - 1) * 8 - i * 16) + ")"}
          stroke="#c7e4ff"
          fill="none"
          strokeLinejoin="round"
          strokeWidth="1"
        >
          <path d="M12 62L78 82 128 57V69L78 94 12 74Z" fill="#305da3" />
          <path d="M12 62L78 82V94L12 74Z" fill="#4778bf" />
          <path
            d="M12 62L62 37 128 57 78 82Z"
            fill={i === levels - 1 ? "#78b7fb" : "#4784cd"}
          />
          <path
            d="M22 65v12m18-6v12m19-7v12m34-13v12m17-21v12"
            strokeWidth="2"
          />
          <path d="M12 62L78 82 128 57" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}
export function QuickMaterials({
  draft,
  update,
  prices,
  savePrices,
}: {
  draft: MaterialDraft;
  update: (draft: MaterialDraft) => void;
  prices: MaterialPrices;
  savePrices: (next: MaterialPrices) => void;
}) {
  const [editing, edit] = useState(false);
  const [changes, changeRates] = useState<PriceEdits | null>(null);
  const [saved, setSaved] = useState(false);
  let next: MaterialPrices | undefined,
    rateError = "";
  try {
    next = applyRates(prices, changes ?? {});
  } catch (e) {
    rateError = (e as Error).message;
  }
  let result: ReturnType<typeof estimateMaterials> | undefined,
    error = "";
  try {
    if (next) result = estimateMaterials(draft, next);
  } catch (e) {
    error = (e as Error).message;
  }
  const reset = () => {
    update(sample());
    edit(false);
    changeRates(null);
    setSaved(false);
  };
  return (
    <div className="quickMaterials">
      <p className="printOnly">CivilCalc India · Preliminary area estimate</p>
      <div className="quickLayout">
        <div className="min-w-0">
          <section className="panel noPrint">
            <div className="flex justify-between gap-2 items-center mb-5">
              <h2 style={{ margin: 0 }}>
                <Building2 />
                Building size
              </h2>
              <button className="reset" onClick={reset}>
                <RotateCcw />
                Reset
              </button>
            </div>
            <label>
              Built-up area per floor
              <div className="field">
                <input
                  aria-label="Built-up area per floor"
                  aria-describedby="sqft"
                  type="number"
                  min="1"
                  step="any"
                  inputMode="decimal"
                  value={draft.area}
                  onChange={(e) => update({ ...draft, area: e.target.value })}
                />
                <span id="sqft">sq ft</span>
              </div>
            </label>
            <label className="mt-4">
              Number of floors
              <div className="field">
                <input
                  aria-label="Number of floors"
                  aria-describedby="ground"
                  type="number"
                  step="1"
                  min="1"
                  max="100"
                  inputMode="numeric"
                  value={draft.floors}
                  onChange={(e) => update({ ...draft, floors: e.target.value })}
                />
                <span>floors</span>
              </div>
            </label>
            <p className="mt-2" id="ground">
              Include the ground floor. G+1 = 2 floors. For unequal floors, use
              their average built-up area.
            </p>
            {error && (
              <p className="mt-3" role="alert">
                {error}
              </p>
            )}
            {result && (
              <div
                className={
                  result.totalCost >= 1e7
                    ? "materialArea largeTotal"
                    : "materialArea"
                }
                aria-live="polite"
              >
                <div>
                  <span>Total material cost</span>
                  <b data-testid="material-total">{money(result.totalCost)}</b>
                  <span>{fmt(result.totalArea)} ft²</span> ·{" "}
                  <span>{fmt(result.totalArea * 0.3048 ** 2)} m²</span>
                </div>
                {result.totalCost < 1e7 && <Floors count={result.floors} />}
              </div>
            )}
            {result && (
              <div className="costStats">
                <div>
                  <small>Per floor</small>
                  <strong>{money(result.costPerFloor)}</strong>
                </div>
                <div>
                  <small>Per sq ft</small>
                  <strong>{money(result.costPerSqft)}</strong>
                </div>
              </div>
            )}
            {changes === null ? (
              <>
                <button
                  className="primary w-full mt-4"
                  onClick={() => {
                    changeRates({});
                    setSaved(false);
                    edit(false);
                  }}
                >
                  <IndianRupee />
                  Edit material rates
                </button>
                <p className="mt-2" role="status">
                  {saved
                    ? "Rates updated for this project."
                    : result?.customRates
                      ? "Using saved rates. Check each price against your quotes."
                      : "Sample rates. Replace them with local quotes."}
                </p>
              </>
            ) : (
              <div className="priceEditor">
                <h2>
                  <IndianRupee />
                  Local rates
                </h2>
                <p>
                  Save to update shared rates for future calculations. Existing
                  BOQ items keep their original prices. Leaving without saving
                  discards rate edits.
                </p>
                {allowances.map(({ name, key, rateUnit }) => (
                  <label key={key}>
                    <span>
                      {key === "Shuttering" ? "Shuttering hire" : name}
                    </span>
                    <div className="field">
                      <input
                        aria-label={name + " rate"}
                        aria-describedby={"price-" + key}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="100000000"
                        step="any"
                        value={changes[key] ?? prices[key]}
                        onChange={(e) =>
                          changeRates({ ...changes, [key]: e.target.value })
                        }
                      />
                      <span id={"price-" + key}>₹/{rateUnit}</span>
                    </div>
                  </label>
                ))}
                <p className="my-3">
                  Sand and aggregate use ₹/m³. Multiply a ₹/ft³ quote by
                  35.3147. Enter zero only for a free or excluded item.
                </p>
                {rateError && <p role="alert">{rateError}</p>}
                <div className="flex gap-3 mt-3">
                  <button
                    className="primary grow"
                    disabled={!next || !result}
                    onClick={() => {
                      if (next) {
                        savePrices(next);
                        changeRates(null);
                        setSaved(true);
                      }
                    }}
                  >
                    Save rates
                  </button>
                  <button className="outline" onClick={() => changeRates(null)}>
                    Cancel
                  </button>
                </div>
                <button
                  className="reset mt-3"
                  onClick={() =>
                    changeRates(
                      Object.fromEntries(
                        allowances.map(({ key }) => [
                          key,
                          String(defaultPrices[key]),
                        ]),
                      ),
                    )
                  }
                >
                  <RotateCcw />
                  Load sample rates
                </button>
              </div>
            )}
            <button
              className="outline w-full mt-4"
              aria-expanded={editing}
              aria-controls="factors"
              onClick={() => edit(!editing)}
            >
              <SlidersHorizontal />
              {editing ? "Hide thumb rules" : "Edit thumb rules"}
            </button>
            <div id="factors" hidden={!editing}>
              <p className="mt-4">
                Consumption per 1,000 ft², except binding wire per tonne of
                steel. Set a factor to zero to exclude it.
              </p>
              <div className="grid grid-cols-2 gap-3 my-4">
                {allowances.map((a, i) => (
                  <label key={a.name}>
                    {a.name}
                    <div className="field">
                      <input
                        aria-label={a.name + " allowance"}
                        aria-describedby={"unit-" + i}
                        type="number"
                        step="any"
                        min="0"
                        inputMode="decimal"
                        value={draft.factors[i]}
                        onChange={(e) =>
                          update({
                            ...draft,
                            factors: draft.factors.map((f, j) =>
                              i === j ? e.target.value : f,
                            ),
                          })
                        }
                      />
                      <span id={"unit-" + i}>
                        {a.unit}
                        {a.name === "Binding wire" ? "/t" : ""}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
              <button
                className="reset"
                onClick={() => update({ ...draft, factors: sample().factors })}
              >
                <RotateCcw />
                Restore sample factors
              </button>
            </div>
          </section>
          <div className="planning">
            <strong>For early planning</strong>
            <p>{planningNote}</p>
            {result && result.floors > 3 && (
              <p className="mt-2 font-semibold">
                These low-rise allowances do not model taller structures. Obtain
                project-specific factors and a structural design.
              </p>
            )}
          </div>
        </div>
        <section className="panel materialTable">
          <div className="flex justify-between gap-2 flex-wrap items-center mb-3">
            <h2 style={{ margin: 0 }}>
              <Layers />
              Material costs
            </h2>
            {result && (
              <div className="flex gap-3 noPrint">
                <button className="reset" onClick={() => window.print()}>
                  <Printer />
                  Print / PDF
                </button>
                <button
                  className="reset"
                  onClick={() =>
                    downloadSheet(
                      sheetBytes(materialRows(result), "Materials"),
                      "CivilCalc-Materials.xlsx",
                    )
                  }
                >
                  <FileSpreadsheet />
                  Excel
                </button>
              </div>
            )}
          </div>
          {result ? (
            <>
              <p className="mb-3">
                {fmt(result.area)} ft² × {result.floors}{" "}
                {result.floors === 1 ? "floor" : "floors"} ={" "}
                {fmt(result.totalArea)} ft² ·{" "}
                {result.custom ? "Custom factors" : "Sample factors"} ·{" "}
                {changes !== null
                  ? "Rate preview"
                  : result.customRates
                    ? "Edited rates"
                    : "Sample rates"}
              </p>
              <div className="printOnly">
                {money(result.costPerFloor)} per floor ·{" "}
                {money(result.costPerSqft)} per sq ft
              </div>
              <table aria-label="Estimated material quantities">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th className="floorQty">Per floor</th>
                    <th>All floors</th>
                    <th>Cost (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {result.lines.map((line, i) => {
                    const Mark = marks[i];
                    const extra =
                      line.unit === "ft³"
                        ? fmt(line.total * 0.3048 ** 3) + " m³"
                        : line.unit === "ft²"
                          ? fmt(line.total * 0.3048 ** 2) + " m²"
                          : line.name === "Reinforcing steel"
                            ? fmt(line.total / 1000) + " t"
                            : null;
                    return (
                      <tr key={line.name}>
                        <th scope="row">
                          <div className="flex gap-2 items-center">
                            <span className="matIcon">
                              <Mark />
                            </span>
                            <div>
                              {line.name}
                              <small>
                                {fmt(line.factor)} {line.unit} / {line.basis}
                              </small>
                            </div>
                          </div>
                        </th>
                        <td className="floorQty">
                          {fmt(line.perFloor)} {line.unit}
                        </td>
                        <td>
                          <strong>
                            {fmt(line.total)} {line.unit}
                          </strong>
                          {extra && <small>{extra}</small>}
                          <small className="compactQty">
                            {fmt(line.perFloor)} {line.unit}/floor
                          </small>
                        </td>
                        <td>
                          <strong>{money(line.cost)}</strong>
                          <small>
                            {showRate(line.rate)}/{line.rateUnit}
                          </small>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Total material cost</th>
                    <td className="floorQty" />
                    <td />
                    <td>
                      <strong>{money(result.totalCost)}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
              <p className="mt-3">{priceScope}</p>
              {result.lines.some((l) => l.rate === 0 && l.total > 0) && (
                <p className="mt-2">
                  <strong>Zero-rate items are excluded from the total.</strong>
                </p>
              )}
              <p className="mt-3">
                Costs use full quantities, with each amount rounded to paise. No
                extra wastage or pack rounding. This estimate stays separate
                from your BOQ.
              </p>
            </>
          ) : (
            <p>Complete the inputs to see the estimated quantities.</p>
          )}
          <p className="mt-3">{exclusions}</p>
          <details>
            <summary>Formula, scope and sources</summary>
            <p>
              Area per floor × floors × factor ÷ 1,000. Binding wire uses total
              steel in tonnes × kg per tonne. Shuttering is contact area. Water
              includes mixing and curing. Multiply each full quantity by its
              unit rate and round to paise. One ft³ = 0.028316846592 m³. Divide
              litres by 1,000 for water. Do not add this estimate to a full
              construction cost.
            </p>
            <p>
              Each floor uses the same allowance. Foundations, spans, wall
              layouts and finishes can change the outcome. Use measured
              quantities for a detailed BOQ.
            </p>
            <p>
              Reference examples from{" "}
              <a href={referenceLinks.Houseyog}>Houseyog</a> and{" "}
              <a href={referenceLinks.Aarna}>Aarna Constructions</a> (tiles and
              paint). Factor edits last until reset, project replacement or
              reload. Saved prices persist locally and in new project backups.
            </p>
          </details>
        </section>
      </div>
    </div>
  );
}
