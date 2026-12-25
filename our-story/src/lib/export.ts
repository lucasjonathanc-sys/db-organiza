"use client";
export type Sheet = { title: string; columns: string[]; rows: (string | number | null)[][]; money?: number[]; note?: string };
/** No app instalado do iPhone, abre a folha de compartilhar (Salvar em Arquivos, WhatsApp, imprimir…). */
export async function saveFile(data: BlobPart, type: string, name: string) {
  const file = new File([data], name, { type: type.split(";")[0] });
  if ((navigator as { standalone?: boolean }).standalone && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; }
  }
  const u = URL.createObjectURL(file), a = document.createElement("a");
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
// texto que começa com = + - @ seria executado como fórmula ao abrir o CSV no Excel
const guard = (x: string | number | null) => (typeof x === "string" && /^[=+\-@\t\r]/.test(x) && !/^\+?[\d\s()-]+$/.test(x) ? "'" + x : x ?? "");
export async function toCSV(s: Sheet) {
  const { default: Papa } = await import("papaparse");
  await saveFile("\ufeff" + Papa.unparse({ fields: s.columns, data: s.rows.map(r => r.map(x => (typeof x === "number" ? String(x).replace(".", ",") : guard(x)))) }, { delimiter: ";" }), "text/csv;charset=utf-8", slug(s.title) + ".csv");
}
export async function toExcel(name: string, sheets: Sheet[]) {
  const { default: Excel } = await import("exceljs/dist/exceljs.min.js");
  const wb = new Excel.Workbook();
  const used = new Set<string>();
  for (const s of sheets) {
    let n = s.title.replace(/[[\]*?/\\:]/g, " ").slice(0, 28); while (used.has(n)) n += "·"; used.add(n);
    const ws = wb.addWorksheet(n, { views: [{ state: "frozen", ySplit: 1 }] });
    ws.columns = s.columns.map((c, i) => ({ header: c, width: Math.min(45, Math.max(c.length + 3, ...s.rows.map(r => String(r[i] ?? "").length + 2))) }));
    ws.addRows(s.rows);
    s.money?.forEach(i => { ws.getColumn(i + 1).numFmt = '"R$" #,##0.00'; });
    ws.getRow(1).eachCell(c => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF722F42" } }; });
    if (s.note) { ws.addRow([]); ws.addRow([s.note]); }
  }
  await saveFile(await wb.xlsx.writeBuffer(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", slug(name) + ".xlsx");
}
export async function toPDF(name: string, sheets: Sheet[], subtitle: string) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: sheets.some(s => s.columns.length > 6) ? "landscape" : "portrait" });
  doc.setFont("times", "normal").setFontSize(24).setTextColor("#722F42").text(name, 14, 20);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor("#75625A").text(subtitle, 14, 27);
  let y = 36;
  const f = (x: string | number | null, money?: boolean) => (x == null ? "" : typeof x === "number" ? (money ? x.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : x.toLocaleString("pt-BR")) : x);
  for (const s of sheets) {
    if (y > doc.internal.pageSize.getHeight() - 45) { doc.addPage(); y = 20; }
    doc.setFont("times", "normal").setFontSize(15).setTextColor("#722F42").text(s.title, 14, y);
    autoTable(doc, {
      startY: y + 4, head: [s.columns], body: s.rows.length ? s.rows.map(r => r.map((x, i) => f(x, s.money?.includes(i)))) : [[{ content: "Sem registros", colSpan: s.columns.length }]],
      styles: { fontSize: 8.5, textColor: "#49372F", lineColor: "#DFD0BD", lineWidth: 0.1 }, headStyles: { fillColor: "#722F42", textColor: "#FFFFFF" }, alternateRowStyles: { fillColor: "#F7F2EA" },
      columnStyles: Object.fromEntries((s.money ?? []).map(i => [i, { halign: "right" as const }])),
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    if (s.note) { doc.setFont("helvetica", "normal").setFontSize(8).setTextColor("#75625A").text(doc.splitTextToSize(s.note, 180), 14, y); y += 6; }
    y += 8;
  }
  await saveFile(doc.output("arraybuffer"), "application/pdf", slug(name) + ".pdf");
}
/** Lê CSV ou .xlsx e devolve linhas como objetos pelo cabeçalho. */
export async function readTable(f: File): Promise<Record<string, string>[]> {
  if (/\.xlsx$/i.test(f.name)) {
    const { default: Excel } = await import("exceljs/dist/exceljs.min.js");
    const wb = new Excel.Workbook(); await wb.xlsx.load(await f.arrayBuffer());
    const ws = wb.worksheets[0]; if (!ws) return [];
    const heads: string[] = []; ws.getRow(1).eachCell((c, i) => { heads[i] = c.text.trim(); });
    const out: Record<string, string>[] = [];
    ws.eachRow((r, n) => { if (n > 1) { const o: Record<string, string> = {}; heads.forEach((h, i) => { if (h) o[h] = r.getCell(i).text.trim(); }); if (Object.values(o).some(Boolean)) out.push(o); } });
    return out;
  }
  const { default: Papa } = await import("papaparse");
  const buf = await f.arrayBuffer();
  let text = new TextDecoder("utf-8").decode(buf); if (text.includes("\ufffd")) text = new TextDecoder("windows-1252").decode(buf);
  return Papa.parse<Record<string, string>>(text.replace(/^\ufeff/, ""), { header: true, skipEmptyLines: "greedy", transformHeader: h => h.trim() }).data;
}
