/**
 * Styled Excel snapshot of the Naturday operations tracker.
 * Uses the same pure calculations as the on-screen dashboard.
 */

import ExcelJS from "exceljs";
import {
  attendanceEntries,
  costSummary,
  deliveryLines,
  deliveryStats,
  expensesInRange,
  flavourPerformance,
  merchPerformance,
  outletPerformance,
  parseISO,
  periodSummary,
  rangeFor,
  returnLines,
  saleLines,
  stockByFlavour,
  todayISO,
  weeklyPerformance,
} from "../src/ops/analytics.js";

const COLOR = {
  dark: "FF113B28",
  green: "FF178843",
  cream: "FFF5F2E4",
  ink: "FF18231C",
  muted: "FF627067",
  line: "FFDDE5DB",
  stripe: "FFF8FAF5",
  amber: "FFB26D30",
  red: "FFB13C2E",
};

const NUM_FMT = {
  money: '"$"#,##0.00',
  int: "#,##0",
  decimal: "0.##",
  percent: "0%",
  date: "dd mmm yyyy",
};

const asExcelDate = (iso) => (iso ? parseISO(iso) : null);

function applyWidths(ws, widths) {
  widths.forEach((width, index) => {
    ws.getColumn(index + 1).width = width;
  });
}

function writeTitle(ws, columnCount, title, subtitle) {
  ws.mergeCells(1, 1, 1, columnCount);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { name: "Aptos Display", size: 21, bold: true, color: { argb: COLOR.dark } };
  ws.getRow(1).height = 30;

  ws.mergeCells(2, 1, 2, columnCount);
  const subCell = ws.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: "Aptos", size: 10, color: { argb: COLOR.muted } };
  subCell.alignment = { wrapText: true };
  ws.getRow(2).height = 30;
}

function styleHeader(ws, rowNumber, columnCount) {
  const row = ws.getRow(rowNumber);
  row.height = 23;
  for (let col = 1; col <= columnCount; col += 1) {
    const cell = row.getCell(col);
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR.dark } };
    cell.font = { name: "Aptos", size: 9, bold: true, color: { argb: "FFFFFFFF" } };
    cell.alignment = { vertical: "middle", wrapText: true };
    cell.border = { bottom: { style: "thin", color: { argb: COLOR.green } } };
  }
}

function addTableSheet(workbook, options) {
  const {
    name,
    title,
    subtitle,
    columns,
    rows,
    note,
    totals,
    tabColor = COLOR.green,
  } = options;

  const ws = workbook.addWorksheet(name, {
    views: [{ state: "frozen", ySplit: 4 }],
    properties: { tabColor: { argb: tabColor } },
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  applyWidths(
    ws,
    columns.map((column) => column.width || 14)
  );
  writeTitle(ws, columns.length, title, subtitle);

  const header = ws.getRow(4);
  columns.forEach((column, index) => {
    header.getCell(index + 1).value = column.header;
  });
  styleHeader(ws, 4, columns.length);

  if (!rows.length) {
    ws.mergeCells(5, 1, 5, columns.length);
    ws.getCell(5, 1).value = "No records yet.";
    ws.getCell(5, 1).font = { name: "Aptos", italics: true, color: { argb: COLOR.muted } };
  }

  rows.forEach((item, rowIndex) => {
    const row = ws.getRow(5 + rowIndex);
    row.height = 18;
    columns.forEach((column, colIndex) => {
      const value = item[column.key];
      const cell = row.getCell(colIndex + 1);
      cell.value = value === undefined ? null : value;

      if (column.kind === "date") cell.numFmt = NUM_FMT.date;
      else if (column.kind === "money") cell.numFmt = NUM_FMT.money;
      else if (column.kind === "int") cell.numFmt = NUM_FMT.int;
      else if (column.kind === "decimal") cell.numFmt = NUM_FMT.decimal;
      else if (column.kind === "percent") cell.numFmt = NUM_FMT.percent;

      if (["money", "int", "decimal", "percent"].includes(column.kind)) {
        cell.alignment = { horizontal: "right", vertical: "top" };
      } else if (column.kind === "date") {
        cell.alignment = { horizontal: "left", vertical: "top" };
      } else {
        cell.alignment = { vertical: "top", wrapText: Boolean(column.wrap) };
      }

      cell.font = {
        name: "Aptos",
        size: 10,
        color: { argb: COLOR.ink },
        bold: Boolean(column.bold),
      };
      cell.border = { bottom: { style: "hair", color: { argb: COLOR.line } } };
      if (rowIndex % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR.stripe } };
      }
    });
  });

  let nextRow = 5 + rows.length;

  if (totals) {
    ws.getRow(nextRow).height = 21;
    columns.forEach((column, colIndex) => {
      const value = totals[column.key];
      const cell = ws.getRow(nextRow).getCell(colIndex + 1);
      cell.value = value === undefined ? null : value;
      if (column.kind === "money") cell.numFmt = NUM_FMT.money;
      if (column.kind === "int") cell.numFmt = NUM_FMT.int;
      if (column.kind === "percent") cell.numFmt = NUM_FMT.percent;
      cell.font = { name: "Aptos", size: 10, bold: true, color: { argb: COLOR.ink } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR.cream } };
      cell.border = { top: { style: "thin", color: { argb: COLOR.line } } };
      if (["money", "int", "decimal", "percent"].includes(column.kind)) {
        cell.alignment = { horizontal: "right" };
      }
    });
    nextRow += 1;
  }

  if (note) {
    const start = nextRow + 1;
    ws.mergeCells(start, 1, start, columns.length);
    const cell = ws.getCell(start, 1);
    cell.value = note;
    cell.font = { name: "Aptos", size: 9, color: { argb: COLOR.muted } };
    cell.alignment = { wrapText: true, vertical: "top" };
    ws.getRow(start).height = Math.min(90, 18 * Math.ceil(note.length / Math.max(60, columns.length * 22)));
  }

  if (rows.length) {
    ws.autoFilter = {
      from: { row: 4, column: 1 },
      to: { row: 4, column: columns.length },
    };
  }

  ws.pageSetup.printTitlesRow = "4:4";
  return ws;
}

function addOverviewSheet(workbook, state, today) {
  const ws = workbook.addWorksheet("Overview", {
    views: [{ state: "frozen", ySplit: 0 }],
    properties: { tabColor: { argb: COLOR.dark } },
  });
  applyWidths(ws, [46, 18, 18, 54, 16, 16]);
  writeTitle(
    ws,
    6,
    "Naturday operations — workbook summary",
    `Snapshot generated ${new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · All money in USD · Weekly columns use Monday–Sunday weeks.`
  );

  const all = periodSummary(state, null);
  const monthRange = rangeFor("this-month", today);
  const month = periodSummary(state, monthRange);
  const allCosts = costSummary(state, null);
  const monthCosts = costSummary(state, monthRange);
  const stock = stockByFlavour(state, today);
  const delivery = deliveryStats(state, today);

  const lines = [
    ["Deliveries recorded", all.deliveryCount, month.deliveryCount, "int", "Delivery documents logged"],
    ["Cases delivered", all.deliveredCases, month.deliveredCases, "int", "Sum of all flavour lines"],
    ["Gross cases sold", all.soldCases, month.soldCases, "int", "Before returns or credits"],
    ["Returns / credits (cases)", all.returnCases, month.returnCases, "int", "Credit lines that reduce net sales"],
    ["Net cases sold", all.netSoldCases, month.netSoldCases, "int", "Gross sold − returns; drives attainment and commission"],
    ["Wholesale value of net sales", all.wholesaleValue, month.wholesaleValue, "money", "Net cases × price-per-case setting"],
    ["Target cases set for active outlet-weeks", all.targetCases, month.targetCases, "int", "Weekly target summed over outlets with a sale or day worked"],
    ["Target attainment", all.attainment, month.attainment, "percent", "Net cases sold ÷ target cases"],
    ["Days logged", all.daysWorked, month.daysWorked, "decimal", "From the Days worked ledger"],
    ["Merchandiser base fees", allCosts.baseFees, monthCosts.baseFees, "money", "Days logged × daily fee"],
    ["Commission over target", allCosts.commission, monthCosts.commission, "money", "Per outlet excess × rate, capped per merchandiser-week"],
    ["Transport allowance", allCosts.transport, monthCosts.transport, "money", "Non-base days × daily transport rate, capped weekly"],
    ["Coordination fee", allCosts.coordinationFee, monthCosts.coordinationFee, "money", "Active merchandiser-weeks × weekly fee"],
    ["Airtime / data allowance", allCosts.airtime, monthCosts.airtime, "money", "Active merchandiser-months × monthly allowance"],
    ["Promotions & extras", allCosts.extraExpenses, monthCosts.extraExpenses, "money", "Manual costs logged in the tracker"],
    ["Total programme cost", allCosts.total, monthCosts.total, "money", "Sum of all cost lines above; excludes stock purchase cost"],
  ];

  ws.getCell("A4").value = "Metric";
  ws.getCell("B4").value = "All time";
  ws.getCell("C4").value = "This month";
  ws.getCell("D4").value = "Notes";
  styleHeader(ws, 4, 4);

  lines.forEach(([label, allValue, monthValue, kind, note], index) => {
    const row = ws.getRow(5 + index);
    row.getCell(1).value = label;
    row.getCell(2).value = allValue === undefined ? null : allValue;
    row.getCell(3).value = monthValue === undefined ? null : monthValue;
    row.getCell(4).value = note;
    row.height = 24;

    for (let col = 1; col <= 4; col += 1) {
      const cell = row.getCell(col);
      cell.font = { name: "Aptos", size: 10, color: { argb: COLOR.ink } };
      cell.border = { bottom: { style: "hair", color: { argb: COLOR.line } } };
    }
    row.getCell(1).font = { name: "Aptos", size: 10, bold: true, color: { argb: COLOR.ink } };

    for (const col of [2, 3]) {
      const cell = row.getCell(col);
      cell.numFmt = NUM_FMT[kind];
      cell.alignment = { horizontal: "right" };
    }
    row.getCell(4).font = { name: "Aptos", size: 9, color: { argb: COLOR.muted } };
    row.getCell(4).alignment = { vertical: "top", wrapText: true };

    if (label === "Total programme cost") {
      [2, 3].forEach((col) => {
        row.getCell(col).font = { name: "Aptos", size: 10, bold: true, color: { argb: COLOR.ink } };
        row.getCell(col).fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR.cream } };
      });
    }
  });

  // A short orientation block under the metrics.
  const noteStart = 5 + lines.length + 1;
  ws.mergeCells(noteStart, 1, noteStart, 6);
  ws.getCell(noteStart, 1).value =
    "How to read: this workbook is a snapshot of the tracker on the date above. Re-export after new entries. " +
    "Weekly targets apply to every outlet that had a sale or a day worked in the week. Commission is $ per case above target, capped per merchandiser-week. " +
    "Stock = all-time deliveries less net sales. Airtime is counted per active merchandiser-month. Product purchase cost is not included.";
  ws.getCell(noteStart, 1).font = { name: "Aptos", size: 9, color: { argb: COLOR.muted } };
  ws.getCell(noteStart, 1).alignment = { wrapText: true, vertical: "top" };
  ws.getRow(noteStart).height = 52;

  // Current stock, flavour by flavour.
  const stockTitleRow = noteStart + 2;
  ws.mergeCells(stockTitleRow, 1, stockTitleRow, 6);
  ws.getCell(stockTitleRow, 1).value = "Stock now, by flavour";
  ws.getCell(stockTitleRow, 1).font = {
    name: "Aptos",
    size: 13,
    bold: true,
    color: { argb: COLOR.dark },
  };

  const stockHead = stockTitleRow + 1;
  ["Flavour", "Delivered", "Net sold", "Stock", "Cover (days)", "Health"].forEach((label, i) => {
    ws.getCell(stockHead, i + 1).value = label;
  });
  styleHeader(ws, stockHead, 6);

  stock.forEach((row, i) => {
    const rowNum = stockHead + 1 + i;
    const values = [row.name, row.delivered, row.netSold, row.stock, row.coverDays, row.status === "out" ? "Out" : row.status === "low" ? "Low" : row.status === "ok" ? "Healthy" : "No data"];
    values.forEach((value, j) => {
      const cell = ws.getRow(rowNum).getCell(j + 1);
      cell.value = value ?? null;
      cell.font = { name: "Aptos", size: 10, color: { argb: COLOR.ink } };
      cell.border = { bottom: { style: "hair", color: { argb: COLOR.line } } };
      if (j >= 1 && j <= 4) {
        cell.numFmt = j === 4 ? NUM_FMT.decimal : NUM_FMT.int;
        cell.alignment = { horizontal: "right" };
      }
    });
  });

  const stockNote = stockHead + stock.length + 2;
  ws.mergeCells(stockNote, 1, stockNote, 6);
  ws.getCell(stockNote, 1).value = `Delivery pulse: ${delivery.deliveryCount} deliveries · ${delivery.cases} cases delivered · average gap ${delivery.averageGapDays === null ? "—" : delivery.averageGapDays.toFixed(1) + " days"}.`;
  ws.getCell(stockNote, 1).font = { name: "Aptos", size: 9, color: { argb: COLOR.muted } };

  ws.pageSetup.orientation = "landscape";
  ws.pageSetup.fitToPage = true;
  ws.pageSetup.fitToWidth = 1;
  ws.pageSetup.fitToHeight = 0;
  return ws;
}

function merchandiseNameMaps(state) {
  return {
    merch: new Map((state.merchandisers || []).map((item) => [item.id, item.name])),
    outlet: new Map((state.outlets || []).map((item) => [item.id, item.name])),
    flavour: new Map((state.flavours || []).map((item) => [item.id, item.name])),
  };
}

function addSettingsSheet(workbook, state) {
  const ws = workbook.addWorksheet("Settings & lists", {
    properties: { tabColor: { argb: COLOR.amber } },
  });
  applyWidths(ws, [38, 24, 25, 20]);
  writeTitle(ws, 4, "Rates, targets and lists", "The commercial settings at the time of export.");
  const settings = state.settings;
  const rows = [
    ["Wholesale value per case (USD)", settings.pricePerCase, "money"],
    ["Default weekly target per outlet (cases)", settings.weeklyTarget, "int"],
    ["Contracted service days per week", settings.daysPerWeek, "int"],
    ["Merchandiser base fee per day (USD)", settings.dailyFee, "money"],
    ["Commission per case above target (USD)", settings.commissionPerCase, "money"],
    ["Commission cap per merchandiser-week (USD)", settings.commissionCap, "money"],
    ["Transport per day away from base outlet (USD)", settings.transportPerDay, "money"],
    ["Transport cap per merchandiser-week (USD)", settings.transportCap, "money"],
    ["Airtime / data per active merchandiser-month (USD)", settings.airtimePerMonth, "money"],
    ["Coordination fee per active merchandiser-week (USD)", settings.coordinationFeePerWeek, "money"],
    ["Low-stock alert threshold (days of cover)", settings.lowStockDays, "decimal"],
  ];

  ws.getCell("A4").value = "Setting";
  ws.getCell("B4").value = "Value";
  styleHeader(ws, 4, 2);
  rows.forEach(([label, value, kind], i) => {
    const rowNum = 5 + i;
    ws.getCell(rowNum, 1).value = label;
    ws.getCell(rowNum, 2).value = value;
    ws.getCell(rowNum, 2).numFmt = NUM_FMT[kind];
    ws.getCell(rowNum, 1).font = { name: "Aptos", size: 10, color: { argb: COLOR.ink } };
    ws.getCell(rowNum, 2).font = { name: "Aptos", size: 10, color: { argb: COLOR.ink } };
    ws.getCell(rowNum, 2).alignment = { horizontal: "right" };
  });

  let cursor = 5 + rows.length + 2;

  ws.mergeCells(cursor, 1, cursor, 4);
  ws.getCell(cursor, 1).value = "Merchandisers";
  ws.getCell(cursor, 1).font = { name: "Aptos", size: 13, bold: true, color: { argb: COLOR.dark } };
  cursor += 1;
  ["Name", "Phone", "Base outlet", "Active"].forEach((label, i) => {
    ws.getCell(cursor, i + 1).value = label;
  });
  styleHeader(ws, cursor, 4);
  cursor += 1;
  for (const item of state.merchandisers || []) {
    ws.getCell(cursor, 1).value = item.name;
    ws.getCell(cursor, 2).value = item.phone || "";
    ws.getCell(cursor, 3).value =
      (state.outlets || []).find((outlet) => outlet.id === item.baseOutletId)?.name || "";
    ws.getCell(cursor, 4).value = item.active === false ? "No" : "Yes";
    cursor += 1;
  }

  cursor += 1;
  ws.mergeCells(cursor, 1, cursor, 4);
  ws.getCell(cursor, 1).value = "Outlets";
  ws.getCell(cursor, 1).font = { name: "Aptos", size: 13, bold: true, color: { argb: COLOR.dark } };
  cursor += 1;
  ["Outlet", "Weekly target", "Uses default", "Active"].forEach((label, i) => {
    ws.getCell(cursor, i + 1).value = label;
  });
  styleHeader(ws, cursor, 4);
  cursor += 1;
  for (const item of state.outlets || []) {
    ws.getCell(cursor, 1).value = item.name;
    ws.getCell(cursor, 2).value = item.weeklyTarget ?? null;
    ws.getCell(cursor, 3).value = item.weeklyTarget === null || item.weeklyTarget === undefined ? "Yes" : "No";
    ws.getCell(cursor, 4).value = item.active === false ? "No" : "Yes";
    cursor += 1;
  }

  cursor += 1;
  ws.mergeCells(cursor, 1, cursor, 4);
  ws.getCell(cursor, 1).value = "Flavours";
  ws.getCell(cursor, 1).font = { name: "Aptos", size: 13, bold: true, color: { argb: COLOR.dark } };
  cursor += 1;
  ["Flavour", "Active"].forEach((label, i) => {
    ws.getCell(cursor, i + 1).value = label;
  });
  styleHeader(ws, cursor, 2);
  cursor += 1;
  for (const item of state.flavours || []) {
    ws.getCell(cursor, 1).value = item.name;
    ws.getCell(cursor, 2).value = item.active === false ? "No" : "Yes";
    cursor += 1;
  }

  return ws;
}

export async function buildOpsWorkbook(state, options = {}) {
  const today = options.today || todayISO();
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Tswaanda";
  workbook.title = "Naturday operations";
  workbook.subject = "Sales, deliveries, stock, targets and pay";
  workbook.description = "Exported from the Tswaanda Naturday operations tracker.";
  workbook.created = new Date();

  addOverviewSheet(workbook, state, today);

  const names = merchandiseNameMaps(state);
  const price = Number(state.settings?.pricePerCase) || 0;

  // Weekly performance.
  const weekly = weeklyPerformance(state, null);
  addTableSheet(workbook, {
    name: "Weekly performance",
    title: "Weekly performance",
    subtitle: "Monday–Sunday weeks with activity. Target and commission use outlet targets; money is USD.",
    columns: [
      { header: "Week start", key: "weekStart", kind: "date", width: 14 },
      { header: "Week end", key: "weekEnd", kind: "date", width: 14 },
      { header: "Deliveries", key: "deliveryCount", kind: "int", width: 11 },
      { header: "Delivered cases", key: "deliveredCases", kind: "int", width: 14 },
      { header: "Net sold cases", key: "netSoldCases", kind: "int", width: 14 },
      { header: "Target cases", key: "targetCases", kind: "int", width: 12 },
      { header: "Attainment", key: "attainment", kind: "percent", width: 12 },
      { header: "Days", key: "daysWorked", kind: "decimal", width: 9 },
      { header: "Base fees", key: "baseFees", kind: "money", width: 12 },
      { header: "Commission", key: "commission", kind: "money", width: 12 },
      { header: "Transport", key: "transport", kind: "money", width: 12 },
      { header: "Coord. fee", key: "coordinationFee", kind: "money", width: 12 },
      { header: "Merch pay", key: "totalMerchandiserPay", kind: "money", width: 12 },
    ],
    rows: weekly.map((row) => ({
      ...row,
      weekStart: asExcelDate(row.weekStart),
      weekEnd: asExcelDate(row.weekEnd),
    })),
    totals: weekly.length
      ? {
          deliveryCount: weekly.reduce((s, r) => s + r.deliveryCount, 0),
          deliveredCases: weekly.reduce((s, r) => s + r.deliveredCases, 0),
          netSoldCases: weekly.reduce((s, r) => s + r.netSoldCases, 0),
          targetCases: weekly.reduce((s, r) => s + r.targetCases, 0),
          daysWorked: weekly.reduce((s, r) => s + r.daysWorked, 0),
          baseFees: weekly.reduce((s, r) => s + r.baseFees, 0),
          commission: weekly.reduce((s, r) => s + r.commission, 0),
          transport: weekly.reduce((s, r) => s + r.transport, 0),
          coordinationFee: weekly.reduce((s, r) => s + r.coordinationFee, 0),
          totalMerchandiserPay: weekly.reduce((s, r) => s + r.totalMerchandiserPay, 0),
        }
      : null,
    note:
      "Attainment = net sold cases ÷ target cases for the week. Commission is $0.40 per case above each outlet's target, " +
      "capped at $20 per merchandiser per week. Transport is for days at non-base outlets, capped weekly.",
  });

  // Sales.
  const sales = saleLines(state).sort((a, b) => a.date.localeCompare(b.date));
  addTableSheet(workbook, {
    name: "Sales",
    title: "Sales ledger",
    subtitle: "One row per flavour line. Records are grouped by date, outlet and merchandiser in the tracker.",
    columns: [
      { header: "Date", key: "date", kind: "date", width: 14 },
      { header: "Week start", key: "weekStart", kind: "date", width: 14 },
      { header: "Merchandiser", key: "merch", width: 17 },
      { header: "Outlet", key: "outlet", width: 16 },
      { header: "Flavour", key: "flavour", width: 14 },
      { header: "Cases", key: "cases", kind: "int", width: 10 },
      { header: "Wholesale value", key: "value", kind: "money", width: 16 },
      { header: "Notes", key: "notes", width: 44, wrap: true },
    ],
    rows: sales.map((line) => ({
      date: asExcelDate(line.date),
      weekStart: asExcelDate(line.weekStart),
      merch: names.merch.get(line.merchId) || "—",
      outlet: names.outlet.get(line.outletId) || "—",
      flavour: names.flavour.get(line.flavourId) || "—",
      cases: line.cases,
      value: line.cases * price,
      notes: line.notes || "",
    })),
    totals: sales.length
      ? { cases: sales.reduce((s, r) => s + r.cases, 0), value: sales.reduce((s, r) => s + r.cases * price, 0) }
      : null,
    note: "Wholesale value uses the price-per-case setting, not an actual selling price per invoice.",
  });

  // Deliveries.
  const deliveries = deliveryLines(state).sort((a, b) => a.date.localeCompare(b.date));
  addTableSheet(workbook, {
    name: "Deliveries",
    title: "Delivery ledger",
    subtitle: "Cases delivered, with the date and delivery note for each flavour line.",
    columns: [
      { header: "Date", key: "date", kind: "date", width: 14 },
      { header: "Week start", key: "weekStart", kind: "date", width: 14 },
      { header: "Reference", key: "reference", width: 16 },
      { header: "Outlet", key: "outlet", width: 16 },
      { header: "Received by", key: "receivedBy", width: 18 },
      { header: "Flavour", key: "flavour", width: 14 },
      { header: "Cases", key: "cases", kind: "int", width: 10 },
      { header: "Wholesale value", key: "value", kind: "money", width: 16 },
      { header: "Notes", key: "notes", width: 40, wrap: true },
    ],
    rows: deliveries.map((line) => ({
      date: asExcelDate(line.date),
      weekStart: asExcelDate(line.weekStart),
      reference: line.reference || "",
      outlet: names.outlet.get(line.outletId) || "—",
      receivedBy: line.receivedBy || "",
      flavour: names.flavour.get(line.flavourId) || "—",
      cases: line.cases,
      value: line.cases * price,
      notes: line.notes || "",
    })),
    totals: deliveries.length
      ? { cases: deliveries.reduce((s, r) => s + r.cases, 0), value: deliveries.reduce((s, r) => s + r.cases * price, 0) }
      : null,
    note: "Delivery dates drive stock-on-hand, average delivery size and the gap between deliveries.",
  });

  // Days worked.
  const days = attendanceEntries(state).sort((a, b) => a.date.localeCompare(b.date));
  addTableSheet(workbook, {
    name: "Days worked",
    title: "Days worked",
    subtitle: "Each row is a day or block of days logged for a merchandiser at an outlet.",
    columns: [
      { header: "Date", key: "date", kind: "date", width: 14 },
      { header: "Week start", key: "weekStart", kind: "date", width: 14 },
      { header: "Merchandiser", key: "merch", width: 18 },
      { header: "Outlet", key: "outlet", width: 17 },
      { header: "Days", key: "days", kind: "decimal", width: 9 },
      { header: "Notes", key: "notes", width: 42, wrap: true },
    ],
    rows: days.map((entry) => ({
      date: asExcelDate(entry.date),
      weekStart: asExcelDate(entry.weekStart),
      merch: names.merch.get(entry.merchId) || "—",
      outlet: names.outlet.get(entry.outletId) || "—",
      days: entry.days,
      notes: entry.notes || "",
    })),
    totals: days.length ? { days: days.reduce((s, r) => s + r.days, 0) } : null,
    note: "Base fee = days × the daily fee. Transport allowance = days at a non-base outlet × the daily transport rate, capped weekly.",
  });

  // Returns.
  const returns = returnLines(state).sort((a, b) => a.date.localeCompare(b.date));
  addTableSheet(workbook, {
    name: "Returns",
    title: "Returns and credits",
    subtitle: "Credit lines that reduce net sales for targets, commission and stock.",
    columns: [
      { header: "Date", key: "date", kind: "date", width: 14 },
      { header: "Merchandiser", key: "merch", width: 18 },
      { header: "Outlet", key: "outlet", width: 16 },
      { header: "Flavour", key: "flavour", width: 14 },
      { header: "Cases", key: "cases", kind: "int", width: 10 },
      { header: "Reason", key: "reason", width: 24 },
      { header: "Notes", key: "notes", width: 36, wrap: true },
    ],
    rows: returns.map((entry) => ({
      date: asExcelDate(entry.date),
      merch: names.merch.get(entry.merchId) || "—",
      outlet: names.outlet.get(entry.outletId) || "—",
      flavour: names.flavour.get(entry.flavourId) || "—",
      cases: entry.cases,
      reason: entry.reason || "",
      notes: entry.notes || "",
    })),
    totals: returns.length ? { cases: returns.reduce((s, r) => s + r.cases, 0) } : null,
    note: "Stock assumes returned/credited cases are back in the outlet's stock position.",
  });

  // Extras.
  const expenses = expensesInRange(state).sort((a, b) => a.date.localeCompare(b.date));
  addTableSheet(workbook, {
    name: "Promotion costs",
    title: "Promotion costs and extras",
    subtitle: "Recording, POS materials, extra work and other promotion costs outside the standard allowances.",
    columns: [
      { header: "Date", key: "date", kind: "date", width: 14 },
      { header: "Category", key: "category", width: 22 },
      { header: "Merchandiser", key: "merch", width: 18 },
      { header: "Amount", key: "amount", kind: "money", width: 13 },
      { header: "Notes", key: "notes", width: 46, wrap: true },
    ],
    rows: expenses.map((entry) => ({
      date: asExcelDate(entry.date),
      category: entry.category,
      merch: names.merch.get(entry.merchId) || "Not specific",
      amount: entry.amount,
      notes: entry.notes || "",
    })),
    totals: expenses.length ? { amount: expenses.reduce((s, r) => s + r.amount, 0) } : null,
    note: "These amounts feed the estimated programme cost and the coordination billing picture.",
  });

  // Merchandiser breakdown.
  const merchRows = merchPerformance(state, null);
  addTableSheet(workbook, {
    name: "By merchandiser",
    title: "Performance by merchandiser",
    subtitle: "All-time output and calculated pay based on the terms in Settings.",
    columns: [
      { header: "Merchandiser", key: "name", width: 18 },
      { header: "Days", key: "daysWorked", kind: "decimal", width: 9 },
      { header: "Weeks", key: "weeksWorked", kind: "int", width: 9 },
      { header: "Net cases sold", key: "netSoldCases", kind: "int", width: 14 },
      { header: "Avg cases / day", key: "avgPerDay", kind: "decimal", width: 14 },
      { header: "Base fees", key: "baseFees", kind: "money", width: 12 },
      { header: "Commission", key: "commission", kind: "money", width: 12 },
      { header: "Transport", key: "transport", kind: "money", width: 12 },
      { header: "Total pay", key: "totalPay", kind: "money", width: 12 },
    ],
    rows: merchRows.map((row) => ({
      ...row,
      avgPerDay: row.daysWorked > 0 ? row.netSoldCases / row.daysWorked : null,
    })),
    note: "Total pay excludes airtime and the distributor coordination fee. It is the merchandiser-level pay component of the bill.",
  });

  // Outlet breakdown.
  const outletRows = outletPerformance(state, null);
  addTableSheet(workbook, {
    name: "By outlet",
    title: "Performance by outlet",
    subtitle: "All-time deliveries, net sales and stock; target is calculated from outlet-weeks with activity.",
    columns: [
      { header: "Outlet", key: "name", width: 18 },
      { header: "Weekly target", key: "weeklyTarget", kind: "int", width: 13 },
      { header: "Delivered", key: "deliveredCases", kind: "int", width: 11 },
      { header: "Net sold", key: "netSoldCases", kind: "int", width: 11 },
      { header: "Target cases", key: "targetCases", kind: "int", width: 13 },
      { header: "Attainment", key: "attainment", kind: "percent", width: 12 },
      { header: "Stock now", key: "stock", kind: "int", width: 11 },
      { header: "Last delivery", key: "lastDelivery", kind: "date", width: 14 },
    ],
    rows: outletRows.map((row) => ({ ...row, lastDelivery: asExcelDate(row.lastDelivery) })),
    note: "Stock now is all-time deliveries less all-time net sales. The weekly target can be overridden for an outlet.",
  });

  // Flavour breakdown.
  const flavourRows = stockByFlavour(state, today);
  addTableSheet(workbook, {
    name: "By flavour",
    title: "Flavour and stock analysis",
    subtitle: "Delivered, sold, stock cover and health by flavour.",
    columns: [
      { header: "Flavour", key: "name", width: 16 },
      { header: "Delivered", key: "delivered", kind: "int", width: 11 },
      { header: "Net sold", key: "netSold", kind: "int", width: 11 },
      { header: "Returns", key: "returnCases", kind: "int", width: 10 },
      { header: "Stock now", key: "stock", kind: "int", width: 11 },
      { header: "Sell-through", key: "sellThrough", kind: "percent", width: 12 },
      { header: "Avg daily (14d)", key: "avgDaily", kind: "decimal", width: 14 },
      { header: "Cover days", key: "coverDays", kind: "decimal", width: 11 },
      { header: "Health", key: "statusLabel", width: 11 },
      { header: "Last delivery", key: "lastDelivery", kind: "date", width: 14 },
    ],
    rows: flavourRows.map((row) => ({
      ...row,
      statusLabel:
        row.status === "out" ? "Out" : row.status === "low" ? "Low" : row.status === "ok" ? "Healthy" : "No data",
      lastDelivery: asExcelDate(row.lastDelivery),
    })),
    note: "Cover days uses average daily net sales over the last 14 days. Low-stock threshold is set in Settings. " +
      "Returns are assumed to go back into stock.",
  });

  addSettingsSheet(workbook, state);

  return workbook.xlsx.writeBuffer();
}
