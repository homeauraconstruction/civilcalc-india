import test from "node:test";
import assert from "node:assert/strict";
import { readAnswer, compareAnswer } from "../src/compare.ts";
test("compare decimal ties consistently with the displayed six places", () => {
  assert.equal(
    compareAnswer("bbs", "1.2513275")?.comparison,
    "0.000001 m above the displayed result",
  );
  assert.equal(
    compareAnswer("slope", "0.2000005")?.comparison,
    "0.000001 m above the displayed result",
  );
  assert.equal(
    compareAnswer("slope", "0.200000499999999999")?.comparison,
    "Same to six decimal places",
  );
  assert.equal(
    compareAnswer("cost", "20,90,000.0000005")?.comparison,
    "0.000001 INR above the displayed result",
  );
  assert.equal(compareAnswer("slope", "0")?.own, "0");
});
test("validate the original digits before converting to floating point", () => {
  assert.throws(() => readAnswer("500.00000000000000001", "pcs"));
  assert.throws(() => readAnswer("1000000000000.00001", "INR"));
  assert.equal(readAnswer("500.000", "pcs"), 500);
  assert.match(
    compareAnswer("cost", "999999999999.999999")!.summary,
    /Entered value = 999999999999\.999999 INR/,
  );
});
test("accept grouped prices and distinguish empty from zero", () => {
  assert.equal(readAnswer("20,90,000.00", "INR"), 2090000);
  assert.equal(readAnswer("2,090,000", "INR"), 2090000);
  assert.equal(readAnswer("  ", "m"), undefined);
  assert.equal(
    compareAnswer("slope", "0")?.comparison,
    "0.2 m below the displayed result",
  );
});
test("reject malformed results and fractional bricks", () => {
  for (const value of [
    "2,0",
    "12,345,67",
    "-4",
    "1e9",
    "NaN",
    "1.2 m",
    "1,234.1,5",
    "0x10",
    "1000000000001",
  ])
    assert.throws(() => readAnswer(value, "m"));
  assert.throws(() => readAnswer("499.5", "pcs"));
});
test("six-place comparisons report the direction and exact worked example", () => {
  assert.equal(
    compareAnswer("bbs", "1.251327")?.comparison,
    "Same to six decimal places",
  );
  assert.equal(
    compareAnswer("paint", "23")?.comparison,
    "2 L above the displayed result",
  );
  assert.match(
    compareAnswer("bbs", "1.25")!.summary,
    /Bend 2 = R 60 mm × 180°/,
  );
  assert.equal(compareAnswer("paint", ""), undefined);
});

test("read Devanagari digits as the same numbers", () => {
  assert.equal(readAnswer("२१", "m"), 21);
  assert.equal(readAnswer("२०,९०,०००", "INR"), 2090000);
  assert.equal(readAnswer("५००", "pcs"), 500);
  assert.equal(
    compareAnswer("slope", "०")?.comparison,
    "0.2 m below the displayed result",
  );
});
test("still reject malformed Devanagari answers", () => {
  for (const value of ["२,०", "-४", "४९९.५"])
    assert.throws(() => readAnswer(value, value === "४९९.५" ? "pcs" : "m"));
});
