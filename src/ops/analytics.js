/**
 * Naturday operations maths.
 *
 * Everything here is pure: pass in the saved state and get numbers back.
 * That keeps the dashboard, the pay sheet and the Excel export consistent.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const PERIOD_OPTIONS = [
  { value: "this-week", label: "This week" },
  { value: "this-month", label: "This month" },
  { value: "last-30", label: "Last 30 days" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom dates" },
];

const pad2 = (n) => String(n).padStart(2, "0");

export function toNumber(value) {
  const n = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

export function parseISO(value) {
  const [year, month, day] = String(value || "").slice(0, 10).split("-").map(Number);
  return new Date(year || 1970, (month || 1) - 1, day || 1, 12);
}

export function toISO(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayISO(now = new Date()) {
  return toISO(now);
}

export function addDaysISO(value, days) {
  const date = parseISO(value);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

export function daysBetween(from, to) {
  return Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / DAY_MS);
}

/** Weeks run Monday to Sunday, as in the merchandiser agreement. */
export function startOfWeekISO(value) {
  const date = parseISO(value);
  const offset = (date.getDay() + 6) % 7;
  return addDaysISO(toISO(date), -offset);
}

export function weekEndISO(weekStart) {
  return addDaysISO(weekStart, 6);
}

export function startOfMonthISO(value) {
  return `${String(value).slice(0, 7)}-01`;
}

export function endOfMonthISO(value) {
  const date = parseISO(value);
  return toISO(new Date(date.getFullYear(), date.getMonth() + 1, 0, 12));
}

export function formatDate(value, { year = true } = {}) {
  if (!value) return "—";
  const date = parseISO(value);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}${year ? ` ${date.getFullYear()}` : ""}`;
}

export function formatWeekLabel(weekStart, { year = true } = {}) {
  const end = weekEndISO(weekStart);
  const a = parseISO(weekStart);
  const b = parseISO(end);
  const aLabel = `${a.getDate()} ${MONTHS[a.getMonth()]}`;
  const bLabel = `${b.getDate()} ${MONTHS[b.getMonth()]}`;
  if (!year) return `${aLabel} – ${bLabel}`;
  if (a.getFullYear() !== b.getFullYear()) {
    return `${aLabel} ${a.getFullYear()} – ${bLabel} ${b.getFullYear()}`;
  }
  if (a.getMonth() === b.getMonth()) {
    return `${a.getDate()} – ${b.getDate()} ${MONTHS[b.getMonth()]} ${a.getFullYear()}`;
  }
  return `${aLabel} – ${bLabel} ${a.getFullYear()}`;
}

export function rangeFor(period, today = todayISO(), custom = null) {
  switch (period) {
    case "this-week": {
      const from = startOfWeekISO(today);
      return {
        kind: "this-week",
        from,
        to: weekEndISO(from),
        label: "This week",
      };
    }
    case "this-month":
      return {
        kind: "this-month",
        from: startOfMonthISO(today),
        to: endOfMonthISO(today),
        label: "This month",
      };
    case "last-month": {
      const prev = addDaysISO(startOfMonthISO(today), -1);
      return {
        kind: "last-month",
        from: startOfMonthISO(prev),
        to: endOfMonthISO(prev),
        label: "Last month",
      };
    }
    case "last-30":
      return {
        kind: "last-30",
        from: addDaysISO(today, -29),
        to: today,
        label: "Last 30 days",
      };
    case "custom": {
      let from = custom?.from || today;
      let to = custom?.to || today;
      if (from > to) [from, to] = [to, from];
      return { kind: "custom", from, to, label: "Custom dates" };
    }
    case "all":
    default:
      return { kind: "all", from: null, to: null, label: "All time" };
  }
}

export function previousRange(range) {
  if (!range?.from || !range?.to) return null;
  const days = daysBetween(range.from, range.to) + 1;
  return {
    kind: "previous",
    from: addDaysISO(range.from, -days),
    to: addDaysISO(range.from, -1),
    label: "Previous period",
  };
}

export function inRange(date, range) {
  if (!range) return true;
  if (range.from && date < range.from) return false;
  if (range.to && date > range.to) return false;
  return true;
}

export function sumCases(items) {
  return (items || []).reduce((total, item) => total + Math.max(0, toNumber(item?.cases)), 0);
}

export function activeList(list) {
  return (list || []).filter((item) => item && item.active !== false);
}

export function getOutletTarget(state, outlet) {
  if (outlet && outlet.weeklyTarget !== null && outlet.weeklyTarget !== undefined && outlet.weeklyTarget !== "") {
    return Math.max(0, toNumber(outlet.weeklyTarget));
  }
  return Math.max(0, toNumber(state?.settings?.weeklyTarget));
}

export function saleLines(state, range = null) {
  const lines = [];
  for (const sale of state?.sales || []) {
    if (!sale || !inRange(sale.date, range)) continue;
    for (const item of sale.items || []) {
      const cases = Math.max(0, toNumber(item.cases));
      if (!cases) continue;
      lines.push({
        saleId: sale.id,
        date: sale.date,
        weekStart: startOfWeekISO(sale.date),
        merchId: sale.merchId || "",
        outletId: sale.outletId || "",
        flavourId: item.flavourId || "",
        cases,
        notes: sale.notes || "",
      });
    }
  }
  return lines;
}

export function deliveryLines(state, range = null) {
  const lines = [];
  for (const delivery of state?.deliveries || []) {
    if (!delivery || !inRange(delivery.date, range)) continue;
    for (const item of delivery.items || []) {
      const cases = Math.max(0, toNumber(item.cases));
      if (!cases) continue;
      lines.push({
        deliveryId: delivery.id,
        date: delivery.date,
        weekStart: startOfWeekISO(delivery.date),
        outletId: delivery.outletId || "",
        reference: delivery.reference || "",
        receivedBy: delivery.receivedBy || "",
        flavourId: item.flavourId || "",
        cases,
        notes: delivery.notes || "",
      });
    }
  }
  return lines;
}

export function returnLines(state, range = null) {
  return (state?.returns || [])
    .filter((entry) => entry && inRange(entry.date, range))
    .map((entry) => ({
      ...entry,
      weekStart: startOfWeekISO(entry.date),
      cases: Math.max(0, toNumber(entry.cases)),
    }));
}

export function attendanceEntries(state, range = null) {
  return (state?.attendance || [])
    .filter((entry) => entry && inRange(entry.date, range))
    .map((entry) => ({
      ...entry,
      weekStart: startOfWeekISO(entry.date),
      days: Math.max(0, toNumber(entry.days ?? 1)),
    }));
}

export function expensesInRange(state, range = null) {
  return (state?.expenses || [])
    .filter((entry) => entry && inRange(entry.date, range))
    .map((entry) => ({ ...entry, amount: toNumber(entry.amount) }));
}

export function weeksWithActivity(state) {
  const weeks = new Set();
  for (const entry of state?.sales || []) if (entry?.date) weeks.add(startOfWeekISO(entry.date));
  for (const entry of state?.deliveries || []) if (entry?.date) weeks.add(startOfWeekISO(entry.date));
  for (const entry of state?.attendance || []) if (entry?.date) weeks.add(startOfWeekISO(entry.date));
  for (const entry of state?.returns || []) if (entry?.date) weeks.add(startOfWeekISO(entry.date));
  return [...weeks].sort();
}

function weekWithinRange(weekStart, range) {
  if (!range) return true;
  if (range.from && weekStart < range.from) return false;
  if (range.to && weekStart > range.to) return false;
  return true;
}

/** Outlets that had a sale or a day worked in a given week. */
export function weekOutletIds(state, weekStart) {
  const outlets = new Set();
  for (const sale of state?.sales || []) {
    if (sale?.outletId && startOfWeekISO(sale.date) === weekStart) outlets.add(sale.outletId);
  }
  for (const day of state?.attendance || []) {
    if (day?.outletId && startOfWeekISO(day.date) === weekStart) outlets.add(day.outletId);
  }
  return outlets;
}

/** Total weekly target for the outlet-weeks that were actually active. */
export function weeklyTargetForWeek(state, weekStart) {
  const outlets = new Map((state?.outlets || []).map((outlet) => [outlet.id, outlet]));
  let total = 0;
  for (const outletId of weekOutletIds(state, weekStart)) {
    total += getOutletTarget(state, outlets.get(outletId));
  }
  return total;
}

function transportForWeek(state, weekStart) {
  const settings = state?.settings || {};
  const merchById = new Map((state?.merchandisers || []).map((m) => [m.id, m]));
  const eligibleDays = new Map();

  for (const day of state?.attendance || []) {
    if (!day || startOfWeekISO(day.date) !== weekStart) continue;
    const merch = merchById.get(day.merchId);
    // Transport is for shifts away from the merchandiser's base outlet.
    if (!merch?.baseOutletId || day.outletId === merch.baseOutletId) continue;
    eligibleDays.set(day.merchId, (eligibleDays.get(day.merchId) || 0) + Math.max(0, toNumber(day.days ?? 1)));
  }

  const perDay = Math.max(0, toNumber(settings.transportPerDay));
  const cap = Math.max(0, toNumber(settings.transportCap));
  let total = 0;
  for (const days of eligibleDays.values()) {
    total += Math.min(cap, days * perDay);
  }
  return total;
}

/**
 * One row per merchandiser per week: days, commission and allowances.
 * Commission is earned on cases above the target of each outlet worked,
 * capped once per merchandiser-week.
 */
export function merchWeekRows(state) {
  const settings = state?.settings || {};
  const rate = Math.max(0, toNumber(settings.commissionPerCase));
  const cap = Math.max(0, toNumber(settings.commissionCap));
  const dailyFee = Math.max(0, toNumber(settings.dailyFee));
  const outletById = new Map((state?.outlets || []).map((outlet) => [outlet.id, outlet]));
  const allSales = saleLines(state);
  const allReturns = returnLines(state);
  const allDays = attendanceEntries(state);

  const rows = [];

  for (const weekStart of weeksWithActivity(state)) {
    const weekSales = allSales.filter((line) => line.weekStart === weekStart);
    const weekReturns = allReturns.filter((line) => line.weekStart === weekStart);
    const weekDays = allDays.filter((day) => day.weekStart === weekStart);
    const merchIds = new Set();

    for (const line of weekSales) if (line.merchId) merchIds.add(line.merchId);
    for (const line of weekReturns) if (line.merchId) merchIds.add(line.merchId);
    for (const day of weekDays) if (day.merchId) merchIds.add(day.merchId);

    for (const merchId of merchIds) {
      const merchSales = weekSales.filter((line) => line.merchId === merchId);
      const merchReturns = weekReturns.filter((line) => line.merchId === merchId);
      const merchDays = weekDays.filter((day) => day.merchId === merchId);

      const outlets = new Set();
      for (const line of merchSales) if (line.outletId) outlets.add(line.outletId);
      for (const line of merchReturns) if (line.outletId) outlets.add(line.outletId);
      for (const day of merchDays) if (day.outletId) outlets.add(day.outletId);

      let targetCases = 0;
      let excessCases = 0;

      for (const outletId of outlets) {
        const outlet = outletById.get(outletId);
        const target = getOutletTarget(state, outlet);
        targetCases += target;

        const sold = merchSales
          .filter((line) => line.outletId === outletId)
          .reduce((sum, line) => sum + line.cases, 0);
        const returned = merchReturns
          .filter((line) => line.outletId === outletId)
          .reduce((sum, line) => sum + line.cases, 0);

        excessCases += Math.max(0, sold - returned - target);
      }

      const soldCases = merchSales.reduce((sum, line) => sum + line.cases, 0);
      const returnCases = merchReturns.reduce((sum, line) => sum + line.cases, 0);
      const daysWorked = merchDays.reduce((sum, day) => sum + day.days, 0);
      const commission = Math.min(cap, excessCases * rate);

      rows.push({
        weekStart,
        merchId,
        outletIds: [...outlets],
        daysWorked,
        baseFee: daysWorked * dailyFee,
        soldCases,
        returnCases,
        netSoldCases: soldCases - returnCases,
        targetCases,
        excessCases,
        commission,
        transportAllowance: transportForWeekForMerch(state, weekStart, merchId),
      });
    }
  }

  return rows;
}

function transportForWeekForMerch(state, weekStart, merchId) {
  const settings = state?.settings || {};
  const merch = (state?.merchandisers || []).find((item) => item.id === merchId);
  if (!merch?.baseOutletId) return 0;

  let days = 0;
  for (const day of state?.attendance || []) {
    if (!day || day.merchId !== merchId) continue;
    if (startOfWeekISO(day.date) !== weekStart) continue;
    if (day.outletId === merch.baseOutletId) continue;
    days += Math.max(0, toNumber(day.days ?? 1));
  }

  if (days === 0) return 0;
  const perDay = Math.max(0, toNumber(settings.transportPerDay));
  const cap = Math.max(0, toNumber(settings.transportCap));
  return Math.min(cap, days * perDay);
}

export function weeklyPerformance(state, range = null) {
  const settings = state?.settings || {};
  const merchRows = merchWeekRows(state);
  const weeks = weeksWithActivity(state).filter((weekStart) => weekWithinRange(weekStart, range));

  return weeks.map((weekStart) => {
    const sales = saleLines(state).filter((line) => line.weekStart === weekStart);
    const deliveries = deliveryLines(state).filter((line) => line.weekStart === weekStart);
    const returns = returnLines(state).filter((line) => line.weekStart === weekStart);
    const days = attendanceEntries(state).filter((day) => day.weekStart === weekStart);
    const thisWeekRows = merchRows.filter((row) => row.weekStart === weekStart);

    const sold = sales.reduce((sum, line) => sum + line.cases, 0);
    const returned = returns.reduce((sum, line) => sum + line.cases, 0);
    const netSold = sold - returned;
    const delivered = deliveries.reduce((sum, line) => sum + line.cases, 0);
    const targetCases = weeklyTargetForWeek(state, weekStart);

    const baseFees = thisWeekRows.reduce((sum, row) => sum + row.baseFee, 0);
    const commission = thisWeekRows.reduce((sum, row) => sum + row.commission, 0);
    const transport = thisWeekRows.reduce((sum, row) => sum + row.transportAllowance, 0);
    const daysWorked = days.reduce((sum, day) => sum + day.days, 0);
    const activeMerchandisers = thisWeekRows.length;
    const coordinationFee =
      activeMerchandisers * Math.max(0, toNumber(settings.coordinationFeePerWeek));

    return {
      weekStart,
      weekEnd: weekEndISO(weekStart),
      deliveredCases: delivered,
      deliveryCount: (state?.deliveries || []).filter(
        (entry) => entry?.date && startOfWeekISO(entry.date) === weekStart
      ).length,
      soldCases: sold,
      returnCases: returned,
      netSoldCases: netSold,
      targetCases,
      attainment: targetCases > 0 ? netSold / targetCases : null,
      daysWorked,
      baseFees,
      commission,
      coordinationFee,
      transport,
      activeMerchandisers,
      wholesaleValue: netSold * toNumber(settings.pricePerCase),
      totalMerchandiserPay: baseFees + commission + transport,
    };
  });
}

export function costSummary(state, range = null) {
  const settings = state?.settings || {};
  const weekly = weeklyPerformance(state, range);
  const baseFees = weekly.reduce((sum, row) => sum + row.baseFees, 0);
  const commission = weekly.reduce((sum, row) => sum + row.commission, 0);
  const transport = weekly.reduce((sum, row) => sum + row.transport, 0);
  const coordinationFee = weekly.reduce((sum, row) => sum + row.coordinationFee, 0);

  // Airtime is a monthly allowance for each merchandiser-month with activity.
  const activePairs = new Set();
  for (const line of saleLines(state, range)) {
    activePairs.add(`${String(line.date).slice(0, 7)}|${line.merchId}`);
  }
  for (const day of attendanceEntries(state, range)) {
    activePairs.add(`${String(day.date).slice(0, 7)}|${day.merchId}`);
  }
  for (const line of returnLines(state, range)) {
    activePairs.add(`${String(line.date).slice(0, 7)}|${line.merchId}`);
  }
  const airtime = activePairs.size * Math.max(0, toNumber(settings.airtimePerMonth));

  const extraExpenses = expensesInRange(state, range).reduce((sum, entry) => sum + entry.amount, 0);
  const total = baseFees + commission + transport + coordinationFee + airtime + extraExpenses;

  return {
    baseFees,
    commission,
    transport,
    coordinationFee,
    airtime,
    extraExpenses,
    total,
  };
}

export function periodSummary(state, range = null) {
  const settings = state?.settings || {};
  const sales = saleLines(state, range);
  const deliveries = deliveryLines(state, range);
  const returns = returnLines(state, range);
  const days = attendanceEntries(state, range);
  const weekly = weeklyPerformance(state, range);

  const soldCases = sales.reduce((sum, line) => sum + line.cases, 0);
  const returnCases = returns.reduce((sum, line) => sum + line.cases, 0);
  const netSoldCases = soldCases - returnCases;
  const deliveredCases = deliveries.reduce((sum, line) => sum + line.cases, 0);

  const merchIds = new Set();
  for (const line of sales) if (line.merchId) merchIds.add(line.merchId);
  for (const line of returns) if (line.merchId) merchIds.add(line.merchId);
  for (const day of days) if (day.merchId) merchIds.add(day.merchId);

  const outletIds = new Set();
  for (const line of sales) if (line.outletId) outletIds.add(line.outletId);
  for (const line of deliveries) if (line.outletId) outletIds.add(line.outletId);
  for (const day of days) if (day.outletId) outletIds.add(day.outletId);

  const targetCases = weekly.reduce((sum, week) => sum + week.targetCases, 0);

  return {
    soldCases,
    returnCases,
    netSoldCases,
    deliveredCases,
    deliveryCount: (state?.deliveries || []).filter((entry) => inRange(entry.date, range)).length,
    wholesaleValue: netSoldCases * toNumber(settings.pricePerCase),
    deliveredValue: deliveredCases * toNumber(settings.pricePerCase),
    targetCases,
    attainment: targetCases > 0 ? netSoldCases / targetCases : null,
    daysWorked: days.reduce((sum, day) => sum + day.days, 0),
    activeMerchandisers: merchIds.size,
    activeOutlets: outletIds.size,
    commission: weekly.reduce((sum, week) => sum + week.commission, 0),
  };
}

export function stockByFlavour(state, today = todayISO()) {
  const settings = state?.settings || {};
  const allDeliveries = deliveryLines(state);
  const allSales = saleLines(state);
  const allReturns = returnLines(state);
  const lowStockDays = Math.max(0, toNumber(settings.lowStockDays));
  const recentFrom = addDaysISO(today, -13);

  return (state?.flavours || []).map((flavour) => {
    const delivered = allDeliveries
      .filter((line) => line.flavourId === flavour.id)
      .reduce((sum, line) => sum + line.cases, 0);
    const sold = allSales
      .filter((line) => line.flavourId === flavour.id)
      .reduce((sum, line) => sum + line.cases, 0);
    const returned = allReturns
      .filter((line) => line.flavourId === flavour.id)
      .reduce((sum, line) => sum + line.cases, 0);
    const netSold = sold - returned;
    const stock = delivered - netSold;

    const recentNet = allSales
      .filter((line) => line.flavourId === flavour.id && line.date >= recentFrom && line.date <= today)
      .reduce((sum, line) => sum + line.cases, 0) -
      allReturns
        .filter((line) => line.flavourId === flavour.id && line.date >= recentFrom && line.date <= today)
        .reduce((sum, line) => sum + line.cases, 0);

    const avgDaily = Math.max(0, recentNet / 14);
    const coverDays = avgDaily > 0 ? stock / avgDaily : null;
    const lastDelivery = allDeliveries
      .filter((line) => line.flavourId === flavour.id)
      .reduce((latest, line) => (line.date > latest ? line.date : latest), "");

    let status = "none";
    if (delivered > 0 || sold > 0) {
      if (stock <= 0) status = "out";
      else if (coverDays !== null && coverDays <= lowStockDays) status = "low";
      else status = "ok";
    }

    return {
      flavourId: flavour.id,
      name: flavour.name,
      active: flavour.active !== false,
      delivered,
      netSold,
      returnCases: returned,
      stock,
      avgDaily,
      coverDays,
      lastDelivery,
      sellThrough: delivered > 0 ? netSold / delivered : null,
      status,
    };
  });
}

export function stockSummary(state, today = todayISO()) {
  const rows = stockByFlavour(state, today);
  return {
    totalStock: rows.reduce((sum, row) => sum + row.stock, 0),
    outOfStock: rows.filter((row) => row.status === "out").length,
    lowStock: rows.filter((row) => row.status === "low").length,
    rows,
  };
}

export function flavourPerformance(state, range = null, today = todayISO()) {
  const sales = saleLines(state, range);
  const returns = returnLines(state, range);

  return stockByFlavour(state, today).map((row) => {
    const periodSold = sales
      .filter((line) => line.flavourId === row.flavourId)
      .reduce((sum, line) => sum + line.cases, 0);
    const periodReturns = returns
      .filter((line) => line.flavourId === row.flavourId)
      .reduce((sum, line) => sum + line.cases, 0);
    return {
      ...row,
      periodSold,
      periodReturns,
      periodNetSold: periodSold - periodReturns,
    };
  });
}

export function deliveryStats(state, today = todayISO(), range = null) {
  const docs = (state?.deliveries || []).filter((entry) => entry?.date && inRange(entry.date, range));
  const lines = deliveryLines(state, range);
  const cases = lines.reduce((sum, line) => sum + line.cases, 0);
  const dates = [...new Set(docs.map((entry) => entry.date))].sort();
  const lastDelivery = dates[dates.length - 1] || null;
  const gaps = [];
  for (let index = 1; index < dates.length; index += 1) {
    gaps.push(daysBetween(dates[index - 1], dates[index]));
  }

  return {
    deliveryCount: docs.length,
    deliveryDates: dates.length,
    cases,
    averageCases: docs.length > 0 ? cases / docs.length : 0,
    lastDelivery,
    daysSinceLast: lastDelivery ? Math.max(0, daysBetween(lastDelivery, today)) : null,
    averageGapDays: gaps.length > 0 ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length : null,
  };
}

export function outletPerformance(state, range = null) {
  const sales = saleLines(state, range);
  const deliveries = deliveryLines(state, range);
  const returns = returnLines(state, range);
  const weekly = weeklyPerformance(state, range);
  const allSales = saleLines(state);
  const allDeliveries = deliveryLines(state);
  const allReturns = returnLines(state);
  const outletById = new Map((state?.outlets || []).map((outlet) => [outlet.id, outlet]));

  return (state?.outlets || [])
    .map((outlet) => {
      const sold = sales
        .filter((line) => line.outletId === outlet.id)
        .reduce((sum, line) => sum + line.cases, 0);
      const returned = returns
        .filter((line) => line.outletId === outlet.id)
        .reduce((sum, line) => sum + line.cases, 0);
      const netSold = sold - returned;
      const delivered = deliveries
        .filter((line) => line.outletId === outlet.id)
        .reduce((sum, line) => sum + line.cases, 0);
      const allTimeSold = allSales
        .filter((line) => line.outletId === outlet.id)
        .reduce((sum, line) => sum + line.cases, 0);
      const allTimeReturned = allReturns
        .filter((line) => line.outletId === outlet.id)
        .reduce((sum, line) => sum + line.cases, 0);
      const allTimeDelivered = allDeliveries
        .filter((line) => line.outletId === outlet.id)
        .reduce((sum, line) => sum + line.cases, 0);

      let target = 0;
      for (const week of weekly) {
        if (weekOutletIds(state, week.weekStart).has(outlet.id)) {
          target += getOutletTarget(state, outlet);
        }
      }

      const lastDelivery = allDeliveries
        .filter((line) => line.outletId === outlet.id)
        .reduce((latest, line) => (line.date > latest ? line.date : latest), "");

      return {
        outletId: outlet.id,
        name: outlet.name,
        active: outlet.active !== false,
        weeklyTarget: getOutletTarget(state, outlet),
        deliveredCases: delivered,
        soldCases: sold,
        returnCases: returned,
        netSoldCases: netSold,
        targetCases: target,
        attainment: target > 0 ? netSold / target : null,
        stock: allTimeDelivered - (allTimeSold - allTimeReturned),
        lastDelivery,
      };
    })
    .filter((row) => row.active || row.deliveredCases > 0 || row.soldCases > 0 || row.targetCases > 0)
    .sort((a, b) => b.netSoldCases - a.netSoldCases);
}

export function merchPerformance(state, range = null) {
  const rows = merchWeekRows(state).filter((row) => weekWithinRange(row.weekStart, range));
  const merchandisers = state?.merchandisers || [];

  return merchandisers
    .map((merch) => {
      const own = rows.filter((row) => row.merchId === merch.id);
      const daysWorked = own.reduce((sum, row) => sum + row.daysWorked, 0);
      const baseFees = own.reduce((sum, row) => sum + row.baseFee, 0);
      const commission = own.reduce((sum, row) => sum + row.commission, 0);
      const transport = own.reduce((sum, row) => sum + row.transportAllowance, 0);
      const soldCases = own.reduce((sum, row) => sum + row.soldCases, 0);
      const returnCases = own.reduce((sum, row) => sum + row.returnCases, 0);

      return {
        merchId: merch.id,
        name: merch.name,
        active: merch.active !== false,
        daysWorked,
        baseFees,
        soldCases,
        returnCases,
        netSoldCases: soldCases - returnCases,
        commission,
        transport,
        totalPay: baseFees + commission + transport,
        weeksWorked: new Set(own.map((row) => row.weekStart)).size,
      };
    })
    .filter((row) => row.active || row.daysWorked > 0 || row.soldCases > 0 || row.commission > 0)
    .sort((a, b) => b.netSoldCases - a.netSoldCases);
}
