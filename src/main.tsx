import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QuickMaterials } from "./QuickMaterials";
import { sample, extraRates } from "./materials";
import { WallInputs } from "./WallInputs";
import { measureWall, type Wall } from "./wall";
import {
  Layers,
  Calculator,
  Box,
  BrickWall,
  Weight,
  TableProperties,
  SquareDashed,
  PanelsTopLeft,
  PaintRoller,
  TriangleRight,
  ClipboardList,
  SlidersHorizontal,
  Moon,
  Sun,
  Menu,
  X,
  RotateCcw,
  Plus,
  Trash2,
  FileSpreadsheet,
  Printer,
  Info,
  ArrowRight,
  IndianRupee,
  BookOpen,
  ChevronRight,
  Package,
  Mountain,
  Grip,
  CloudOff,
  Check,
} from "lucide-react";
import {
  calculate,
  defaults,
  convert,
  tools,
  rates,
  units,
  type Material,
  type Entry,
  schedule,
  quantities,
  costSummary,
  arcMm,
  type Bend,
} from "./engine.ts";
import { download, disclaimer } from "./export";
import { Diagram, WallAreaDiagram } from "./Diagram";
import { BackupPanel } from "./BackupPanel";
import { Examples } from "./ReviewExamples";
import "./style.css";
const icons: Record<string, typeof Box> = {
  materials: Layers,
  concrete: Box,
  cost: Calculator,
  brick: BrickWall,
  steel: Weight,
  bbs: TableProperties,
  stirrup: SquareDashed,
  plaster: PanelsTopLeft,
  paint: PaintRoller,
  slope: TriangleRight,
  boq: ClipboardList,
  rates: SlidersHorizontal,
};
const groups = [
  ["Estimation", "materials", "cost", "concrete", "brick"],
  ["Reinforcement", "steel", "bbs", "stirrup"],
  ["Finishing & site", "plaster", "paint", "slope"],
  ["Project", "boq", "rates"],
];
const title = (k: string) =>
  tools[k]?.title ??
  (k === "materials"
    ? "Material thumb rules"
    : k === "rates"
      ? "Material rates"
      : "Bill of quantities");
const fmt = (n: number, digits = 3) =>
  n > 0 && n < 0.001
    ? n.toPrecision(3)
    : n.toLocaleString("en-IN", { maximumFractionDigits: digits });
const money = (n: number) => "₹" + fmt(n, 2);
const errorStorage =
  "Browser storage unavailable. Export your work before closing.";
const initial = {
  prices: rates,
  planningRates: extraRates,
  entries: [] as Entry[],
  project: "Site estimate",
  dark: false,
  imp: false,
};
function read() {
  try {
    return {
      ...initial,
      ...JSON.parse(localStorage.getItem("civilcalc-v1") || "{}"),
    } as typeof initial;
  } catch {
    return initial;
  }
}
function App() {
  const [hash, route] = useState(location.hash);
  useEffect(() => {
    function navigate() {
      route(location.hash);
      menu(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const [data, set] = useState(read);
  const { prices, entries, project, dark, imp } = data;
  const [warning, warn] = useState(""),
    [selected, select] = useState("concrete"),
    [open, menu] = useState(false),
    [mark, name] = useState(""),
    [saved, save] = useState(false);
  const key = hash === "#materials" ? "materials" : selected;
  const [materialDraft, setMaterialDraft] = useState(sample);
  const [fields, change] = useState<Record<string, Record<string, string>>>({});
  const [walls, setWalls] = useState<Record<string, Wall | undefined>>({});
  const wall = walls[key];
  function setWall(next?: Wall) {
    setWalls({ ...walls, [key]: next });
    save(false);
  }
  const [groupsByTool, updateGroups] = useState<Record<string, Bend[]>>({});
  const extra = groupsByTool[key] ?? [];
  function setBends(next: Bend[]) {
    updateGroups({ ...groupsByTool, [key]: next });
    save(false);
  }
  const [draft, edit] = useState<Record<string, string>>({});
  const [online, network] = useState(navigator.onLine);
  useEffect(() => {
    try {
      localStorage.setItem("civilcalc-v1", JSON.stringify(data));
    } catch {
      warn(errorStorage);
    }
  }, [data]);
  useEffect(() => {
    function update() {
      network(navigator.onLine);
    }
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  function go(k: string) {
    if (k === "materials") location.hash = "materials";
    else {
      select(k);
      if (hash === "#materials") location.hash = "";
    }
    menu(false);
    save(false);
    name("");
    window.scrollTo(0, 0);
  }
  const tool = tools[key],
    Icon = icons[key];
  const current = fields[key] || {};
  const values = tool ? defaults(key) : {};
  for (const [id] of tool?.fields || [])
    if (id in current)
      values[id] = current[id] === "" ? NaN : Number(current[id]);
  let measured: ReturnType<typeof measureWall> | undefined;
  let r: ReturnType<typeof calculate> | undefined,
    error = "";
  try {
    if (wall) {
      measured = measureWall(wall);
      values.area = measured.net;
    }
    if (tool) r = calculate(key, values, prices, extra);
  } catch (e) {
    error = (e as Error).message;
  }
  const show = (v: number, u: string) => {
    const [unit, f] = convert(u, imp);
    return fmt(v * f) + " " + unit;
  };
  const dims =
    tool?.fields.map(([id, , , unit]) => show(values[id], unit)) ?? [];
  function add() {
    if (!r) return;
    const inputs = tool.fields
      .map(
        ([id, label, , unit]) => label + " " + fmt(values[id], 6) + " " + unit,
      )
      .join(" · ");
    let next = entries.length + 1;
    while (entries.some((e) => e.mark === "Item " + next)) next++;
    set({
      ...data,
      entries: [
        ...entries,
        {
          ...r,
          inputs:
            (measured ? measured.notes + " · " : "") +
            inputs +
            extra
              .map(
                (b, i) =>
                  " · Bend " +
                  (i + 2) +
                  " R " +
                  b.radius +
                  " mm × " +
                  b.angle +
                  "°",
              )
              .join(""),
          key,
          mark: mark.trim() || "Item " + next,
        },
      ],
    });
    name("");
    save(true);
  }
  const costs = costSummary(entries);
  const bars = schedule(entries),
    totals = quantities(entries);
  const materials = Object.keys(rates) as Material[];
  const valid = Object.values(draft).every(
    (v) => v !== "" && +v >= 0 && +v <= 1e8,
  );
  if (hash === "#examples" || hash.startsWith("#examples/"))
    return <Examples id={hash.split("/")[1] ?? ""} key={hash} dark={dark} />;
  return (
    <div
      className={"app " + (dark ? "dark" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") menu(false);
      }}
    >
      {open && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => menu(false)}
        />
      )}
      <aside className={open ? "open" : ""}>
        <div className="brand">
          <span>
            <Layers size={25} />
          </span>
          CivilCalc <b>India</b>
          <button
            className="mobile ml-auto"
            onClick={() => menu(false)}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        <nav>
          {groups.map(([group, ...keys]) => (
            <section key={group}>
              <h3>{group}</h3>
              {keys.map((k) => {
                const I = icons[k];
                return (
                  <button
                    key={k}
                    aria-current={key === k ? "page" : undefined}
                    onClick={() => go(k)}
                  >
                    <I />
                    {title(k)}
                    {k === "boq" && (
                      <small className="badge">{entries.length}</small>
                    )}
                  </button>
                );
              })}
            </section>
          ))}
        </nav>
        <footer>
          <a href="https://github.com/homeauraconstruction/civilcalc-india">
            v1.5.0 · Open source ↗
          </a>
        </footer>
      </aside>
      <main>
        <header className="noPrint">
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => menu(true)}
          >
            <Menu />
          </button>
          <span className="crumb">
            Workspace <ChevronRight size={14} /> <strong>{title(key)}</strong>
          </span>
          <strong className="mobile">CivilCalc India</strong>
          {!online && <CloudOff aria-label="Offline" />}
          {key === "materials" ? (
            <span className="ml-auto" />
          ) : (
            <div className="switch ml-auto">
              {["Metric", "Imperial"].map((u, i) => (
                <button
                  key={u}
                  aria-pressed={imp === !!i}
                  onClick={() => set({ ...data, imp: !!i })}
                >
                  {u}
                </button>
              ))}
            </div>
          )}
          <button
            className="theme"
            aria-label="Toggle theme"
            onClick={() => set({ ...data, dark: !dark })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button className="outline quick" onClick={() => go("boq")}>
            <ClipboardList />
            BOQ ({entries.length})
          </button>
        </header>
        <article>
          {warning && <p role="alert">{warning}</p>}
          <div className="heading flex items-center justify-between gap-3">
            <h1>
              {tool
                ? tool.title +
                  (["bbs", "stirrup", "cost", "slope"].includes(key)
                    ? ""
                    : " calculator")
                : title(key)}
            </h1>
            {tool && (
              <button
                className="reset"
                onClick={() => {
                  change({ ...fields, [key]: {} });
                  setWall();
                  setBends([]);
                  save(false);
                  name("");
                }}
              >
                <RotateCcw />
                Reset
              </button>
            )}
          </div>
          {key === "materials" ? (
            <QuickMaterials
              draft={materialDraft}
              update={setMaterialDraft}
              prices={{ ...prices, ...data.planningRates }}
              savePrices={({
                Wire,
                Shuttering,
                Tiles,
                Water,
                ...nextPrices
              }) => {
                set({
                  ...data,
                  prices: nextPrices,
                  planningRates: { Wire, Shuttering, Tiles, Water },
                });
                edit({});
              }}
            />
          ) : tool ? (
            <>
              <div className="hero">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-sm">
                    <Icon />
                    {r?.label ?? "Check inputs"}
                  </div>
                  <div className="number" aria-live="polite">
                    {r ? show(r.value, r.unit) : "—"}
                  </div>
                  <p>
                    {measured
                      ? show(measured.net, "m²") + " net wall area"
                      : wall
                        ? "Check the wall dimensions"
                        : (r?.details ?? "Calculated from your dimensions")}
                  </p>
                </div>
                {measured ? (
                  <WallAreaDiagram fraction={measured.net / measured.gross} />
                ) : (
                  !wall && <Diagram kind={key} dims={r ? dims : []} />
                )}
              </div>
              <div className="columns grid gap-5 items-start">
                <section className="panel">
                  <h2>
                    <SlidersHorizontal />
                    Input parameters
                  </h2>
                  {["brick", "plaster", "paint"].includes(key) && (
                    <WallInputs
                      wall={wall}
                      result={measured}
                      imperial={imp}
                      change={setWall}
                    />
                  )}
                  {wall && error && <p role="alert">{error}</p>}
                  <div className="grid grid-cols-2 gap-4">
                    {tool.fields.map(([id, label, n, u]) => {
                      if (id === "area" && wall) return null;
                      const [unit, f] = convert(u, imp);
                      const raw = current[id] ?? String(n);
                      return (
                        <label key={key + id}>
                          {extra.length && id === "angle"
                            ? "Bend 1 angle"
                            : extra.length && id === "radius"
                              ? "Bend 1 radius"
                              : label}
                          <div className="field">
                            <input
                              aria-label={
                                extra.length && id === "angle"
                                  ? "Bend 1 angle"
                                  : extra.length && id === "radius"
                                    ? "Bend 1 radius"
                                    : label
                              }
                              type="number"
                              step="any"
                              value={
                                raw === ""
                                  ? ""
                                  : f === 1
                                    ? raw
                                    : Number((+raw * f).toPrecision(12))
                              }
                              onChange={(e) => {
                                const v = e.target.value;
                                change({
                                  ...fields,
                                  [key]: {
                                    ...current,
                                    [id]:
                                      v === "" || f === 1 ? v : String(+v / f),
                                  },
                                });
                                save(false);
                              }}
                            />
                            <span>{unit}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {(key === "bbs" || key === "stirrup") && (
                    <>
                      {extra.map((bend, i) => (
                        <div key={i} className="flex items-end gap-2 mt-4">
                          {(["radius", "angle"] as const).map((k) => {
                            const [unit, f] = convert(
                              k === "angle" ? "°" : "mm",
                              imp,
                            );
                            return (
                              <label key={k}>
                                Bend {i + 2} {k}
                                <div className="field">
                                  <input
                                    aria-label={"Bend " + (i + 2) + " " + k}
                                    type="number"
                                    step="any"
                                    value={
                                      Number.isFinite(bend[k])
                                        ? Number((bend[k] * f).toPrecision(12))
                                        : ""
                                    }
                                    onChange={(e) =>
                                      setBends(
                                        extra.map((b, j) =>
                                          i !== j
                                            ? b
                                            : {
                                                ...b,
                                                [k]: e.target.valueAsNumber / f,
                                              },
                                        ),
                                      )
                                    }
                                  />
                                  <span>{unit}</span>
                                </div>
                              </label>
                            );
                          })}
                          <button
                            className="mb-3"
                            aria-label={"Remove bend " + (i + 2)}
                            onClick={() =>
                              setBends(extra.filter((_, j) => i !== j))
                            }
                          >
                            <Trash2 />
                          </button>
                        </div>
                      ))}
                      <button
                        className="rates mt-4"
                        disabled={extra.length >= 49}
                        onClick={() =>
                          setBends([
                            ...extra,
                            { radius: values.radius, angle: 90 },
                          ])
                        }
                      >
                        <Plus />
                        Add bend
                      </button>
                      {r?.bends && (
                        <div
                          className="rounded-lg p-3"
                          style={{ background: "var(--bg)" }}
                        >
                          <b>Arc lengths per bar</b>
                          {r.bends.map((b, i) => (
                            <p key={i}>
                              Bend {i + 1} · R {show(b.radius, "mm")} ×{" "}
                              {fmt(b.angle)}° = {show(arcMm(b), "mm")}
                            </p>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  <details>
                    <summary>
                      <BookOpen />
                      Formula & assumptions
                    </summary>
                    <p>{tool.formula}</p>
                  </details>
                </section>
                <section className="panel">
                  <h2>
                    <Layers />
                    {key === "slope"
                      ? "Site measurement"
                      : "Material breakdown"}
                  </h2>
                  {!wall && error && <p role="alert">{error}</p>}
                  {r && (
                    <>
                      {r.lines.map(({ material, qty, unit, amount, rate }) => {
                        const M =
                          material === "Cement"
                            ? Package
                            : material === "Sand"
                              ? Mountain
                              : material === "Aggregate"
                                ? Grip
                                : Icon;
                        return (
                          <div className="line" key={material}>
                            <div className={"tile " + material}>
                              <M />
                            </div>
                            <div>
                              <b>{material}</b>
                              <small>
                                {show(qty, unit)}{" "}
                                {material === "Cement" ? "(50 kg)" : ""}
                              </small>
                            </div>
                            <div className="ml-auto text-right">
                              <b>{money(amount)}</b>
                              <small>
                                {money(rate)} / {unit}
                              </small>
                            </div>
                          </div>
                        );
                      })}
                      {r.lines.length ? (
                        <>
                          <div className="total">
                            <span>Estimated cost</span>
                            <strong>{money(r.total)}</strong>
                          </div>
                          <button className="rates" onClick={() => go("rates")}>
                            <IndianRupee />
                            Review rates <ArrowRight />
                          </button>
                        </>
                      ) : (
                        <p>{r.details}</p>
                      )}
                      <label>
                        Item name or bar mark
                        <input
                          className="field"
                          value={mark}
                          maxLength={60}
                          placeholder="Optional"
                          onChange={(e) => {
                            name(e.target.value);
                            save(false);
                          }}
                        />
                      </label>
                      <button
                        className="primary w-full mt-4"
                        onClick={add}
                        disabled={saved}
                      >
                        {saved ? (
                          <>
                            <Check />
                            Added to BOQ
                          </>
                        ) : (
                          <>
                            <Plus />
                            Add to BOQ
                          </>
                        )}
                      </button>
                      {saved && (
                        <button
                          className="rates mt-3"
                          onClick={() => go("boq")}
                        >
                          View bill of quantities <ArrowRight />
                        </button>
                      )}
                    </>
                  )}
                </section>
              </div>
            </>
          ) : key === "rates" ? (
            <section className="panel">
              <h2>
                <IndianRupee />
                Unit prices in INR
              </h2>
              <p>
                Illustrative prices. Replace with local quotes. Saved BOQ items
                keep their original rates. Rate units stay fixed in both display
                modes.
              </p>
              <div className="grid sm:grid-cols-2 gap-5 my-6">
                {materials.map((m) => (
                  <label key={m}>
                    {m}
                    <div className="field">
                      <input
                        type="number"
                        step="any"
                        aria-label={m}
                        value={draft[m] ?? prices[m]}
                        onChange={(e) =>
                          edit({ ...draft, [m]: e.target.value })
                        }
                      />
                      <span>₹ / {units[m]}</span>
                    </div>
                  </label>
                ))}
              </div>
              {!valid && (
                <p role="alert">Enter rates between 0 and 100 million.</p>
              )}
              <button
                className="primary"
                disabled={!valid}
                onClick={() => {
                  set({
                    ...data,
                    prices: {
                      ...prices,
                      ...Object.fromEntries(
                        Object.entries(draft).map(([m, v]) => [m, +v]),
                      ),
                    },
                  });
                  edit({});
                  go("concrete");
                }}
              >
                Save rates
              </button>
            </section>
          ) : (
            <>
              <div className="panel">
                <h2 className="printOnly">CivilCalc India · {project}</h2>
                <div className="flex items-end flex-wrap gap-3 noPrint">
                  <label className="grow">
                    Project name
                    <input
                      className="field"
                      maxLength={90}
                      value={project}
                      onChange={(e) =>
                        set({ ...data, project: e.target.value })
                      }
                    />
                  </label>
                  <button
                    className="outline"
                    disabled={!entries.length}
                    onClick={() => window.print()}
                  >
                    <Printer />
                    Print / PDF
                  </button>
                  <button
                    className="primary"
                    disabled={!entries.length}
                    onClick={() => download(entries, project)}
                  >
                    <FileSpreadsheet />
                    Excel
                  </button>
                </div>
                <BackupPanel
                  current={data}
                  restore={(p) => {
                    const next = {
                      ...data,
                      ...p,
                      planningRates: p.planningRates ?? extraRates,
                    };
                    localStorage.setItem("civilcalc-v1", JSON.stringify(next));
                    set(next);
                    setWalls({});
                    setMaterialDraft(sample());
                    updateGroups({});
                    edit({});
                    change({});
                    name("");
                    save(false);
                    warn("");
                  }}
                />
                <p className="my-4">
                  Metric quantities · INR · {entries.length} items
                </p>
                {!entries.length && (
                  <button className="rates" onClick={() => go("concrete")}>
                    Add an estimate from a calculator <ArrowRight />
                  </button>
                )}
                {entries.map((e, i) => (
                  <section key={i} className="entry">
                    <div className="flex gap-3 justify-between">
                      <strong>
                        {e.mark} · {title(e.key)}
                      </strong>
                      <button
                        aria-label={"Remove " + e.mark}
                        className="noPrint"
                        onClick={() =>
                          set({
                            ...data,
                            entries: entries.filter((_, j) => i !== j),
                          })
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                    <p>
                      {e.label} · {fmt(e.value)} {e.unit} {e.details}
                    </p>
                    <small>{e.inputs}</small>
                    {e.lines.map((l) => (
                      <div
                        key={l.material}
                        className="flex justify-between gap-2 mt-2"
                      >
                        <span>
                          {l.material} · {fmt(l.qty)} {l.unit} × {money(l.rate)}
                        </span>
                        <b>{money(l.amount)}</b>
                      </div>
                    ))}
                  </section>
                ))}
                <section className="break-inside-avoid">
                  {costs.warning && (
                    <div className="note" role="note">
                      <Info />
                      {costs.warning}
                    </div>
                  )}
                  {costs.rows.map((row) => (
                    <div key={row.label} className="total">
                      {row.label}
                      <strong>{money(row.amount)}</strong>
                    </div>
                  ))}
                </section>
                {bars.length > 0 && (
                  <section className="mt-6">
                    <h2>Bar bending schedule</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr>
                            {[
                              "Mark",
                              "Ø mm",
                              "Count",
                              "Cut (m)",
                              "Total (m)",
                              "Mass (kg)",
                            ].map((s) => (
                              <th className="p-2 whitespace-nowrap" key={s}>
                                {s}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {bars.map((b, i) => (
                            <tr key={i}>
                              {[
                                b.mark,
                                b.diameter,
                                b.count,
                                b.cut,
                                b.length,
                                b.kg,
                              ].map((v, j) => (
                                <td className="p-2 wrap-anywhere" key={j}>
                                  {typeof v === "string" ? v : fmt(v)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
                {totals.length > 0 && (
                  <section className="mt-6">
                    <h2>Material totals</h2>
                    {totals.map((t) => (
                      <div
                        className="flex justify-between mb-2"
                        key={t.material}
                      >
                        <span>{t.material}</span>
                        <strong>
                          {fmt(t.qty)} {t.unit}
                        </strong>
                      </div>
                    ))}
                    <p>
                      Combined across saved items before pack rounding. Excludes
                      composite construction rates.
                    </p>
                  </section>
                )}
              </div>
            </>
          )}
          <div className="note">
            <Info />
            {disclaimer} {tool && "Rates are illustrative until updated."}
          </div>
          <div className="links flex gap-5 flex-wrap noPrint">
            {key === "materials" ? (
              <a href="https://github.com/homeauraconstruction/civilcalc-india/blob/main/docs/calculations.md#material-thumb-rules">
                Check the assumptions →
              </a>
            ) : (
              <a href={"#examples/" + (tool ? key : "concrete")}>
                Try a worked example →
              </a>
            )}
            <a href="https://github.com/homeauraconstruction/civilcalc-india/issues/new/choose">
              Report a problem
            </a>
            <a href="https://github.com/homeauraconstruction/civilcalc-india/blob/main/CONTRIBUTING.md">
              Contribute
            </a>
          </div>
        </article>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (
  import.meta.env.PROD &&
  "serviceWorker" in navigator &&
  location.protocol !== "file:"
)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
