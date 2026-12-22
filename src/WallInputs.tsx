import { Plus, Trash2 } from "lucide-react";
import { convert } from "./engine";
import { blankWall, maxGroups, type Wall, type measureWall } from "./wall";

type Props = {
  wall?: Wall;
  result?: ReturnType<typeof measureWall>;
  change: (wall?: Wall) => void;
  imperial: boolean;
};
export function WallInputs({ wall, result, change, imperial }: Props) {
  const [unit, scale] = convert("m", imperial);
  const [areaUnit, factor] = convert("m²", imperial);
  const area = (n: number) =>
    Number((n * factor).toPrecision(9)).toLocaleString("en-IN", {
      maximumSignificantDigits: 9,
    }) +
    " " +
    areaUnit;
  function field(
    name: string,
    label: string,
    value: number,
    update: (n: number) => void,
    count = false,
  ) {
    const f = count ? 1 : scale;
    const unitId =
      "field-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-unit";
    return (
      <label>
        {label}
        <div className="field">
          <input
            type="number"
            aria-label={name}
            aria-describedby={count ? undefined : unitId}
            step={count ? 1 : "any"}
            inputMode={count ? "numeric" : "decimal"}
            value={
              Number.isFinite(value) ? Number((value * f).toPrecision(12)) : ""
            }
            onChange={(e) => update(e.target.valueAsNumber / f)}
          />
          {!count && <span id={unitId}>{unit}</span>}
        </div>
      </label>
    );
  }
  if (!wall)
    return (
      <button className="rates" onClick={() => change(blankWall())}>
        <Plus />
        Measure a wall and deduct openings
      </button>
    );
  return (
    <div className="mb-5">
      <div className="flex justify-between items-center gap-2 mb-2">
        <strong>Wall dimensions</strong>
        <button className="reset" onClick={() => change()}>
          Enter net area instead
        </button>
      </div>
      <p className="mb-3">
        One rectangular face. Deduct each opening once. Check fit and overlap
        yourself. Add reveals and returns separately.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {field("Wall width", "Width", wall.width, (width) =>
          change({ ...wall, width }),
        )}
        {field("Wall height", "Height", wall.height, (height) =>
          change({ ...wall, height }),
        )}
      </div>
      {wall.openings.map((row, i) => {
        const name = "Opening " + (i + 1);
        function edit(k: keyof typeof row, n: number) {
          if (wall)
            change({
              ...wall,
              openings: wall.openings.map((r, j) =>
                j === i ? { ...r, [k]: n } : r,
              ),
            });
        }
        return (
          <fieldset
            key={i}
            className="mt-3 min-w-0 rounded-lg p-3"
            style={{ background: "var(--bg)" }}
          >
            <div className="flex items-center justify-between mb-2">
              <strong className="text-sm">{name}</strong>
              <button
                className="reset"
                aria-label={"Remove " + name}
                onClick={() =>
                  change({
                    ...wall,
                    openings: wall.openings.filter((_, j) => i !== j),
                  })
                }
              >
                <Trash2 />
                Remove
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {field(name + " width", "Width", row.width, (n) =>
                edit("width", n),
              )}
              {field(name + " height", "Height", row.height, (n) =>
                edit("height", n),
              )}
              {field(
                name + " count",
                "Count",
                row.count,
                (n) => edit("count", n),
                true,
              )}
            </div>
          </fieldset>
        );
      })}
      <button
        className="rates mt-4"
        disabled={wall.openings.length >= maxGroups}
        onClick={() =>
          change({
            ...wall,
            openings: [...wall.openings, { width: NaN, height: NaN, count: 1 }],
          })
        }
      >
        <Plus />
        Add opening
      </button>
      {result && (
        <div
          className="rounded-lg p-3"
          style={{ background: "var(--light)" }}
          aria-live="polite"
        >
          <p>
            {area(result.gross)} gross − {area(result.deducted)} openings
          </p>
          <strong>Net area · {area(result.net)}</strong>
        </div>
      )}
    </div>
  );
}
