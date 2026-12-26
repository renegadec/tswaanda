import test from "node:test";
import assert from "node:assert/strict";
import {
  addDaysISO,
  costSummary,
  deliveryStats,
  formatWeekLabel,
  merchPerformance,
  merchWeekRows,
  outletPerformance,
  periodSummary,
  previousRange,
  rangeFor,
  startOfWeekISO,
  stockByFlavour,
  stockSummary,
  weekEndISO,
  weeklyPerformance,
  weeklyTargetForWeek,
} from "./analytics.js";
import { createDefaultState } from "./defaultState.js";

function sampleState() {
  const state = createDefaultState();
  return {
    ...state,
    sales: [
      {
        id: "sale-1",
        date: "2026-12-14",
        merchId: "merch-debra",
        outletId: "outlet-gain",
        items: [
          { flavourId: "flavour-apple", cases: 60 },
          { flavourId: "flavour-mango", cases: 10 },
        ],
      },
      {
        id: "sale-2",
        date: "2026-12-16",
        merchId: "merch-debra",
        outletId: "outlet-gain",
        items: [
          { flavourId: "flavour-mango", cases: 30 },
          { flavourId: "flavour-guava", cases: 15 },
        ],
      },
    ],
    deliveries: [
      {
        id: "delivery-1",
        date: "2026-12-12",
        outletId: "outlet-gain",
        reference: "DN-1",
        receivedBy: "Gain",
        items: [
          { flavourId: "flavour-apple", cases: 100 },
          { flavourId: "flavour-mango", cases: 50 },
          { flavourId: "flavour-guava", cases: 60 },
        ],
      },
      {
        id: "delivery-2",
        date: "2026-12-20",
        outletId: "outlet-gain",
        reference: "DN-2",
        items: [{ flavourId: "flavour-apple", cases: 20 }],
      },
    ],
    attendance: [
      { id: "day-1", date: "2026-12-14", merchId: "merch-debra", outletId: "outlet-gain", days: 1 },
      { id: "day-2", date: "2026-12-15", merchId: "merch-debra", outletId: "outlet-gain", days: 1 },
      { id: "day-3", date: "2026-12-16", merchId: "merch-debra", outletId: "outlet-gain", days: 2 },
      { id: "day-4", date: "2026-12-17", merchId: "merch-debra", outletId: "outlet-gain", days: 1 },
      { id: "day-5", date: "2026-12-18", merchId: "merch-debra", outletId: "outlet-gain", days: 1 },
    ],
    returns: [
      {
        id: "return-1",
        date: "2026-12-18",
        merchId: "merch-debra",
        outletId: "outlet-gain",
        flavourId: "flavour-guava",
        cases: 5,
        reason: "Quality issue",
      },
    ],
    expenses: [
      { id: "expense-1", date: "2026-12-15", category: "Sampling", amount: 15, merchId: "" },
    ],
  };
}

function within(actual, expected, epsilon = 1e-8) {
  assert.ok(
    Math.abs(actual - expected) <= epsilon,
    `expected ${actual} to be within ${epsilon} of ${expected}`
  );
}

test("date helpers use Monday–Sunday weeks and cross year boundaries cleanly", () => {
  assert.equal(startOfWeekISO("2026-12-20"), "2026-12-14");
  assert.equal(startOfWeekISO("2026-12-14"), "2026-12-14");
  assert.equal(weekEndISO("2026-12-14"), "2026-12-20");
  assert.equal(addDaysISO("2026-12-31", 1), "2027-01-01");
  assert.equal(formatWeekLabel("2026-12-14"), "14 – 20 Dec 2026");
  assert.equal(formatWeekLabel("2026-12-28"), "28 Dec 2026 – 3 Jan 2027");

  const week = rangeFor("this-week", "2026-12-16");
  assert.equal(week.from, "2026-12-14");
  assert.equal(week.to, "2026-12-20");
  const month = rangeFor("this-month", "2026-12-16");
  assert.equal(month.from, "2026-12-01");
  assert.equal(month.to, "2026-12-31");
  const thirty = rangeFor("last-30", "2026-12-26");
  assert.equal(thirty.from, "2026-11-27");
  assert.equal(thirty.to, "2026-12-26");

  const previous = previousRange(week);
  assert.equal(previous.from, "2026-12-07");
  assert.equal(previous.to, "2026-12-13");
});

test("period summary nets returns and calculates the weekly target", () => {
  const state = sampleState();
  const summary = periodSummary(state, rangeFor("this-week", "2026-12-16"));

  assert.equal(summary.soldCases, 115);
  assert.equal(summary.returnCases, 5);
  assert.equal(summary.netSoldCases, 110);
  assert.equal(summary.deliveredCases, 20); // only the 20 Dec delivery falls in this week
  assert.equal(summary.deliveryCount, 1);
  assert.equal(summary.targetCases, 100);
  within(summary.attainment, 1.1);
  within(summary.wholesaleValue, 907.5);
  within(summary.deliveredValue, 165);
  assert.equal(summary.daysWorked, 6);
  assert.equal(summary.activeMerchandisers, 1);
  assert.equal(summary.activeOutlets, 1);
  assert.equal(summary.commission, 4);
});

test("weekly rows only count outlets with activity and cap commission once", () => {
  const state = sampleState();
  const rows = weeklyPerformance(state);
  assert.equal(rows.length, 2);

  const deliveryOnlyWeek = rows.find((row) => row.weekStart === "2026-12-07");
  assert.equal(deliveryOnlyWeek.deliveredCases, 210);
  assert.equal(deliveryOnlyWeek.targetCases, 0);
  assert.equal(deliveryOnlyWeek.commission, 0);

  const week = rows.find((row) => row.weekStart === "2026-12-14");
  assert.equal(week.deliveredCases, 20);
  assert.equal(week.soldCases, 115);
  assert.equal(week.returnCases, 5);
  assert.equal(week.netSoldCases, 110);
  assert.equal(week.targetCases, 100);
  within(week.attainment, 1.1);
  assert.equal(week.daysWorked, 6);
  assert.equal(week.baseFees, 72);
  assert.equal(week.commission, 4);
  assert.equal(week.transport, 0);
  assert.equal(week.coordinationFee, 25);
  assert.equal(week.totalMerchandiserPay, 76);
  within(week.wholesaleValue, 907.5);
});

test("cost summary includes allowances, extras and one airtime per active month", () => {
  const state = sampleState();
  const costs = costSummary(state, rangeFor("this-week", "2026-12-16"));
  assert.equal(costs.baseFees, 72);
  assert.equal(costs.commission, 4);
  assert.equal(costs.transport, 0);
  assert.equal(costs.coordinationFee, 25);
  assert.equal(costs.airtime, 10);
  assert.equal(costs.extraExpenses, 15);
  assert.equal(costs.total, 126);
});

test("stock and cover by flavour reconcile with deliveries, sales and returns", () => {
  const state = sampleState();
  const rows = stockByFlavour(state, "2026-12-20");
  const byName = Object.fromEntries(rows.map((row) => [row.name, row]));

  assert.equal(byName.Apple.delivered, 120);
  assert.equal(byName.Apple.netSold, 60);
  assert.equal(byName.Apple.stock, 60);
  within(byName.Apple.avgDaily, 60 / 14);
  within(byName.Apple.coverDays, 14);
  assert.equal(byName.Apple.status, "ok");

  assert.equal(byName.Mango.delivered, 50);
  assert.equal(byName.Mango.netSold, 40);
  assert.equal(byName.Mango.stock, 10);
  within(byName.Mango.coverDays, 3.5);
  assert.equal(byName.Mango.status, "low");

  assert.equal(byName.Guava.delivered, 60);
  assert.equal(byName.Guava.netSold, 10);
  assert.equal(byName.Guava.stock, 50);

  const summary = stockSummary(state, "2026-12-20");
  assert.equal(summary.totalStock, 120);
  assert.equal(summary.lowStock, 1);
  assert.equal(summary.outOfStock, 0);
});

test("delivery stats describe timing and can be restricted to a period", () => {
  const state = sampleState();
  const all = deliveryStats(state, "2026-12-26");
  assert.equal(all.deliveryCount, 2);
  assert.equal(all.deliveryDates, 2);
  assert.equal(all.cases, 230);
  assert.equal(all.averageCases, 115);
  assert.equal(all.lastDelivery, "2026-12-20");
  assert.equal(all.daysSinceLast, 6);
  assert.equal(all.averageGapDays, 8);

  const week = deliveryStats(state, "2026-12-26", rangeFor("this-week", "2026-12-16"));
  assert.equal(week.deliveryCount, 1);
  assert.equal(week.cases, 20);
  assert.equal(week.averageCases, 20);
  assert.equal(week.averageGapDays, null);
});

test("merchandiser and outlet breakdowns agree with the weekly numbers", () => {
  const state = sampleState();
  const merch = merchPerformance(state, null).find((row) => row.merchId === "merch-debra");
  assert.equal(merch.daysWorked, 6);
  assert.equal(merch.baseFees, 72);
  assert.equal(merch.netSoldCases, 110);
  assert.equal(merch.commission, 4);
  assert.equal(merch.transport, 0);
  assert.equal(merch.totalPay, 76);
  assert.equal(merch.weeksWorked, 1);

  const outlet = outletPerformance(state, null).find((row) => row.outletId === "outlet-gain");
  assert.equal(outlet.deliveredCases, 230);
  assert.equal(outlet.netSoldCases, 110);
  assert.equal(outlet.targetCases, 100);
  within(outlet.attainment, 1.1);
  assert.equal(outlet.stock, 120);
  assert.equal(outlet.lastDelivery, "2026-12-20");
  assert.equal(outlet.weeklyTarget, 100);
});

test("a second outlet gets its own target and a capped transport allowance", () => {
  const base = sampleState();
  const state = {
    ...base,
    outlets: [
      ...base.outlets,
      { id: "outlet-ngezi", name: "Gain Ngezi", active: true, weeklyTarget: 50 },
    ],
    sales: [
      ...base.sales,
      {
        id: "sale-3",
        date: "2026-12-17",
        merchId: "merch-debra",
        outletId: "outlet-ngezi",
        items: [{ flavourId: "flavour-mango", cases: 55 }],
      },
    ],
    attendance: [
      { id: "day-1", date: "2026-12-14", merchId: "merch-debra", outletId: "outlet-gain", days: 3 },
      { id: "day-2", date: "2026-12-15", merchId: "merch-debra", outletId: "outlet-ngezi", days: 3 },
    ],
  };

  assert.equal(weeklyTargetForWeek(state, "2026-12-14"), 150);

  const [row] = merchWeekRows(state).filter((entry) => entry.weekStart === "2026-12-14");
  assert.equal(row.daysWorked, 6);
  assert.equal(row.baseFee, 72);
  assert.equal(row.netSoldCases, 165); // 110 at Gain + 55 at Ngezi - 0 returns
  assert.equal(row.targetCases, 150);
  assert.equal(row.excessCases, 15); // Gain 110 − 100 + Ngezi 55 − 50
  assert.equal(row.commission, 6);
  assert.equal(row.transportAllowance, 9); // 3 days × $3 at the non-base outlet

  const week = weeklyPerformance(state, rangeFor("this-week", "2026-12-16"))[0];
  assert.equal(week.netSoldCases, 165);
  assert.equal(week.targetCases, 150);
  within(week.attainment, 1.1);
  assert.equal(week.commission, 6);
  assert.equal(week.transport, 9);
  assert.equal(week.totalMerchandiserPay, 87);

  const ngezi = outletPerformance(state, null).find((entry) => entry.outletId === "outlet-ngezi");
  assert.equal(ngezi.netSoldCases, 55);
  assert.equal(ngezi.targetCases, 50);
  within(ngezi.attainment, 1.1);
});

test("an empty tracker produces zeroed summaries and empty weekly rows", () => {
  const state = createDefaultState();
  const summary = periodSummary(state, null);
  assert.equal(summary.netSoldCases, 0);
  assert.equal(summary.attainment, null);
  assert.deepEqual(weeklyPerformance(state), []);
  assert.equal(costSummary(state, null).total, 0);
  assert.equal(stockSummary(state, "2026-12-26").totalStock, 0);
});
