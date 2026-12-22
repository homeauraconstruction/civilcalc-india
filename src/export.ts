import { zipSync, strToU8 } from "fflate";
import {
  tools,
  schedule,
  quantities,
  costSummary,
  type Entry,
} from "./engine.ts";
export const disclaimer =
  "Preliminary estimate only. Verify quantities, rates and detailing independently before purchase or construction.";
const escapeXml = (s: string) =>
  s
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function workbook(entries: Entry[], project: string) {
  const rows: (string | number)[][] = [
    ["CivilCalc India", project],
    [disclaimer],
    [
      "Mark",
      "Work",
      "Output",
      "Unit",
      "Item",
      "Quantity",
      "Unit",
      "INR / unit",
      "Amount INR",
      "Bar totals or notes",
      "Inputs (metric)",
    ],
  ];
  for (const e of entries) {
    for (const l of e.lines.length ? e.lines : [null]) {
      rows.push([
        e.mark,
        tools[e.key].title,
        e.value,
        e.unit,
        l?.material ?? "",
        l?.qty ?? "",
        l?.unit ?? "",
        l?.rate ?? "",
        l?.amount ?? "",
        e.details ?? "",
        e.inputs,
      ]);
    }
  }
  const costs = costSummary(entries);
  if (costs.warning) rows.push([costs.warning]);
  for (const row of costs.rows)
    rows.push([row.label, "", "", "", "", "", "", "INR", row.amount]);
  rows.push([]);
  const bars = schedule(entries);
  if (bars.length) {
    rows.push(
      ["Bar bending schedule"],
      ["Mark", "Diameter (mm)", "Count", "Cut (m)", "Total (m)", "Mass (kg)"],
    );
    for (const b of bars)
      rows.push([b.mark, b.diameter, b.count, b.cut, b.length, b.kg]);
  }
  rows.push([], ["Material totals"], ["Material", "Quantity", "Unit"]);
  for (const t of quantities(entries)) rows.push([t.material, t.qty, t.unit]);
  rows.push([], ["Calculation notes"]);
  for (const key of new Set(entries.map((e) => e.key)))
    rows.push([tools[key].title, tools[key].formula]);
  return sheetBytes(rows, "BOQ");
}
export function sheetBytes(
  rows: (string | number)[][],
  sheetName: "BOQ" | "Materials",
) {
  const body = rows
    .map(
      (row, i) =>
        '<row r="' +
        (i + 1) +
        '">' +
        row
          .map((v) =>
            typeof v === "number"
              ? "<c><v>" + v + "</v></c>"
              : '<c t="inlineStr"><is><t>' + escapeXml(v) + "</t></is></c>",
          )
          .join("") +
        "</row>",
    )
    .join("");
  const base = "http://schemas.openxmlformats.org/",
    ns = base + "spreadsheetml/2006/main",
    rel = base + "officeDocument/2006/relationships";
  const link = (type: string, target: string) =>
    strToU8(
      '<Relationships xmlns="' +
        base +
        'package/2006/relationships"><Relationship Id="rId1" Type="' +
        rel +
        "/" +
        type +
        '" Target="' +
        target +
        '"/></Relationships>',
    );
  return zipSync({
    "[Content_Types].xml": strToU8(
      '<Types xmlns="' +
        base +
        'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    ),
    "_rels/.rels": link("officeDocument", "xl/workbook.xml"),
    "xl/workbook.xml": strToU8(
      '<workbook xmlns="' +
        ns +
        '" xmlns:r="' +
        rel +
        '"><sheets><sheet name="' +
        sheetName +
        '" sheetId="1" r:id="rId1"/></sheets></workbook>',
    ),
    "xl/_rels/workbook.xml.rels": link("worksheet", "worksheets/sheet1.xml"),
    "xl/worksheets/sheet1.xml": strToU8(
      '<worksheet xmlns="' +
        ns +
        '"><cols><col min="1" max="9" width="20" customWidth="1"/><col min="10" max="10" width="48" customWidth="1"/><col min="11" max="11" width="105" customWidth="1"/></cols><sheetData>' +
        body +
        "</sheetData></worksheet>",
    ),
  });
}
export function download(entries: Entry[], project: string) {
  downloadSheet(workbook(entries, project), "CivilCalc-BOQ.xlsx");
}
export function downloadSheet(bytes: Uint8Array, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
