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
} from "lucide-react";
import {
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
}: {
  draft: MaterialDraft;
  update: (draft: MaterialDraft) => void;
}) {
  const [editing, edit] = useState(false);
  let result: ReturnType<typeof estimateMaterials> | undefined,
    error = "";
  try {
    result = estimateMaterials(draft);
  } catch (e) {
    error = (e as Error).message;
  }
  const reset = () => {
    update(sample());
    edit(false);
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
              <div className="materialArea" aria-live="polite">
                <div>
                  <span>Total built-up area</span>
                  <b>{fmt(result.totalArea)} ft²</b>
                  <span>{fmt(result.totalArea * 0.3048 ** 2)} m²</span>
                </div>
                <Floors count={result.floors} />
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
              Material quantities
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
                {result.custom ? "Custom factors" : "Sample factors"}
              </p>
              <table aria-label="Estimated material quantities">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Per floor</th>
                    <th>All floors</th>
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
                        <td>
                          {fmt(line.perFloor)} {line.unit}
                        </td>
                        <td>
                          <strong>
                            {fmt(line.total)} {line.unit}
                          </strong>
                          {extra && <small>{extra}</small>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3">
                Totals use unrounded values. No extra wastage or pack rounding.
                This estimate stays separate from your BOQ.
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
              includes mixing and curing.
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
              paint). Factors vary by project. Edits last until reset, project
              replacement or reload.
            </p>
          </details>
        </section>
      </div>
    </div>
  );
}
