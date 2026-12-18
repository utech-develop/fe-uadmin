import { strFromU8, strToU8, unzip, zipSync } from "fflate";

/*
 * Just enough Excel for import and export: the first sheet as text. Dates
 * arrive as serial numbers (`excelDate`). Rendered formulas are read by value.
 */

const MAX_UNZIPPED_BYTES = 30 * 1024 * 1024;
const NS = "http://schemas.openxmlformats.org";

const escapeXml = (text: string) =>
  text.replace(/[<>&"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[char] ?? char);

const parseXml = (bytes: Uint8Array | undefined) =>
  bytes ? new DOMParser().parseFromString(strFromU8(bytes), "application/xml") : null;

const textOf = (node: Element) =>
  Array.from(node.getElementsByTagNameNS("*", "t"), (item) => item.textContent ?? "").join("");

/** `AB12` → 27. */
function columnIndex(reference: string): number {
  let index = 0;
  for (const letter of reference.replace(/\d+$/, "")) index = index * 26 + letter.charCodeAt(0) - 64;
  return index - 1;
}

/** 27 → `AB`. */
function columnName(index: number): string {
  const rest = Math.floor(index / 26);
  return (rest ? columnName(rest - 1) : "") + String.fromCharCode(65 + (index % 26));
}

/** Rows of the first sheet, trimmed, without empty rows. Throws when the file is not a workbook. */
export async function readXlsx(file: File): Promise<string[][]> {
  const data = new Uint8Array(await file.arrayBuffer());
  let total = 0;
  const files = await new Promise<Record<string, Uint8Array>>((resolve, reject) => {
    unzip(
      data,
      {
        // Refuses zip bombs before anything is unpacked.
        filter: (entry) => {
          if (!/^xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml$/.test(entry.name)) return false;
          total += entry.originalSize;
          return total <= MAX_UNZIPPED_BYTES;
        },
      },
      (error, result) => (error ? reject(error) : resolve(result)),
    );
  });
  if (total > MAX_UNZIPPED_BYTES) throw new Error("Workbook is too large");
  const sheetName = Object.keys(files)
    .filter((name) => name.startsWith("xl/worksheets/"))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))[0];
  const sheet = parseXml(files[sheetName]);
  if (!sheet) throw new Error("Not a workbook");

  const strings = Array.from(parseXml(files["xl/sharedStrings.xml"])?.getElementsByTagNameNS("*", "si") ?? [], textOf);
  return Array.from(sheet.getElementsByTagNameNS("*", "row"), (row) => {
    const cells: string[] = [];
    Array.from(row.getElementsByTagNameNS("*", "c")).forEach((cell, position) => {
      const reference = cell.getAttribute("r");
      const value = cell.getElementsByTagNameNS("*", "v")[0]?.textContent ?? "";
      const type = cell.getAttribute("t");
      const text = type === "s" ? (strings[Number(value)] ?? "") : type === "inlineStr" ? textOf(cell) : value;
      cells[reference ? columnIndex(reference) : position] = text.trim();
    });
    return Array.from(cells, (cell) => cell ?? "");
  }).filter((cells) => cells.some(Boolean));
}

/** Builds a one-sheet workbook of text cells, so phone numbers keep their leading zero. */
export function buildXlsx(
  rows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>>,
): Uint8Array<ArrayBuffer> {
  const header = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const body = rows
    .map((cells, row) => {
      const columns = cells.map((cell, column) => {
        const reference = `${columnName(column)}${row + 1}`;
        return typeof cell === "number"
          ? `<c r="${reference}"><v>${cell}</v></c>`
          : `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(cell ?? "")}</t></is></c>`;
      });
      return `<row r="${row + 1}">${columns.join("")}</row>`;
    })
    .join("");
  const part = (xml: string) => strToU8(header + xml);
  return zipSync({
    "[Content_Types].xml": part(
      `<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    ),
    "_rels/.rels": part(
      `<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    "xl/workbook.xml": part(
      `<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    "xl/_rels/workbook.xml.rels": part(
      `<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    ),
    "xl/worksheets/sheet1.xml": part(
      `<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`,
    ),
  });
}

/** Saves rows as `name.xlsx` on the user's computer. */
export function downloadXlsx(name: string, rows: Parameters<typeof buildXlsx>[0]) {
  const url = URL.createObjectURL(
    new Blob([buildXlsx(rows)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.xlsx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Date cell → `YYYY-MM-DD`: an Excel serial number, `dd/MM/yyyy` or ISO. Null when it is none of them. */
export function excelDate(value: string): string | null {
  if (/^\d{4,6}(\.\d+)?$/.test(value)) {
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(value)) * 86_400_000).toISOString().slice(0, 10);
  }
  const local = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value);
  const iso = local ? `${local[3]}-${local[2].padStart(2, "0")}-${local[1].padStart(2, "0")}` : value;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}
