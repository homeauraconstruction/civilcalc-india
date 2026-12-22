import { example } from "./examples.ts";
import { tools } from "./engine.ts";

const DEVANAGARI_DIGITS = /[०-९]/g;

/** Devanagari digits are the same numbers; compare them with the Latin forms. */
export function normalizeDigits(input: string): string {
  return input.replace(DEVANAGARI_DIGITS, (digit) =>
    String(digit.charCodeAt(0) - 0x0966),
  );
}

export function readAnswer(input: string, unit: string) {
  const value = normalizeDigits(input).trim();
  if (!value) return undefined;
  const decimal =
    /^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d+)?$/;
  const normalized = value.replaceAll(",", "");
  const [whole, fraction = ""] = normalized.split(".");
  // Check the original digits before Number can erase a small fractional part.
  if (
    !decimal.test(value) ||
    Number(whole) > 1e12 ||
    ((unit === "pcs" || Number(whole) === 1e12) && /[1-9]/.test(fraction))
  )
    throw Error(
      unit === "pcs"
        ? "Use a whole number of bricks, from 0 to 1 trillion."
        : "Enter a number from 0 to 1 trillion, using a dot for decimals.",
    );
  return Number(normalized);
}
// Keep decimal ties exact, including for large INR values. Results are nonnegative.
const scale = 1_000_000n;
function millionths(decimal: string) {
  const [whole, fraction = ""] = decimal.split(".");
  return (
    BigInt(whole) * scale +
    BigInt(fraction.padEnd(6, "0").slice(0, 6)) +
    (fraction[6] >= "5" ? 1n : 0n)
  );
}
function display(magnitude: bigint) {
  const fraction = (magnitude % scale)
    .toString()
    .padStart(6, "0")
    .replace(/0+$/, "");
  return (
    (magnitude / scale).toLocaleString("en-IN") +
    (fraction ? "." + fraction : "")
  );
}
export function compareAnswer(key: string, input: string) {
  const item = example(key);
  const own = readAnswer(input, item.unit);
  if (own === undefined) return;
  // Match the six-decimal example display, without introducing an engineering tolerance.
  const entered = normalizeDigits(input).trim().replaceAll(",", "");
  const answer = millionths(
    item.answer.toLocaleString("en-US", {
      useGrouping: false,
      maximumFractionDigits: 6,
    }),
  );
  const difference = millionths(entered) - answer;
  const format = (n: bigint) => display(n) + " " + item.unit;
  const comparison =
    difference === 0n
      ? "Same to six decimal places"
      : format(difference < 0n ? -difference : difference) +
        (difference > 0n ? " above" : " below") +
        " the displayed result";
  const summary = [
    tools[key].title + " · CivilCalc India v1.5.0",
    "https://homeauraconstruction.github.io/civilcalc-india/#examples/" + key,
    ...item.fields.map(([label, v]) => label + " = " + v),
    "Entered value = " + entered + " " + item.unit,
    "Displayed result = " + format(answer),
    "Comparison = " + comparison,
    "Generated comparison only. Include the original steps and rounding when reporting a check.",
  ].join("\n");
  return { own: entered, comparison, summary };
}
