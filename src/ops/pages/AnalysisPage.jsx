import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  costSummary,
  deliveryStats,
  flavourPerformance,
  formatDate,
  formatWeekLabel,
  merchPerformance,
  outletPerformance,
  periodSummary,
  stockSummary,
  weeklyPerformance,
} from "../analytics.js";
import { usePeriod } from "../hooks.js";
import { formatMoney, formatNumber, formatPercent, formatWhole } from "../format.js";
import { useOps } from "../store.jsx";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  PeriodFilter,
  StatCard,
  TableWrap,
} from "../ui.jsx";

function Attainment({ value }) {
  if (value === null || value === undefined) return <span className="ops-muted">—</span>;
  const tone = value >= 1 ? "green" : value >= 0.75 ? "amber" : "red";
  return <Badge tone={tone}>{formatPercent(value, 0)}</Badge>;
}

function FlavourStatus({ status }) {
  if (status === "out") return <Badge tone="red">Out</Badge>;
  if (status === "low") return <Badge tone="amber">Low</Badge>;
  if (status === "ok") return <Badge tone="green">Healthy</Badge>;
  return <Badge tone="neutral">No data</Badge>;
}

export default function AnalysisPage() {
  const { state } = useOps();
  const { period, setPeriod, custom, setCustom, range, today } = usePeriod();

  const summary = useMemo(() => periodSummary(state, range), [state, range]);
  const costs = useMemo(() => costSummary(state, range), [state, range]);
  const weekly = useMemo(() => weeklyPerformance(state, range), [state, range]);
  const merch = useMemo(() => merchPerformance(state, range), [state, range]);
  const outlets = useMemo(() => outletPerformance(state, range), [state, range]);
  const flavours = useMemo(() => flavourPerformance(state, range, today), [state, range, today]);
  const stock = useMemo(() => stockSummary(state, today), [state, today]);
  const delivery = useMemo(() => deliveryStats(state, today, range), [state, today, range]);

  const hasAnyData =
    (state.sales?.length || 0) +
      (state.deliveries?.length || 0) +
      (state.attendance?.length || 0) +
      (state.returns?.length || 0) +
      (state.expenses?.length || 0) >
    0;

  const hasPeriodData =
    summary.deliveredCases > 0 ||
    summary.netSoldCases !== 0 ||
    summary.daysWorked > 0 ||
    summary.returnCases > 0 ||
    costs.extraExpenses > 0;

  const weeklyNewestFirst = useMemo(() => [...weekly].reverse(), [weekly]);
  const costPerCase =
    summary.netSoldCases > 0 ? costs.total / summary.netSoldCases : null;

  const costLines = [
    ["Merchandiser base fees", costs.baseFees],
    ["Commission over target", costs.commission],
    ["Transport allowance", costs.transport],
    ["Distributor coordination fee", costs.coordinationFee],
    ["Airtime / data", costs.airtime],
    ["Promotions & extras", costs.extraExpenses],
  ];

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Analysis"
        title="Analysis"
        description="The full read: weekly targets, merchandisers, outlets, flavour mix, stock cover and the cost picture."
      >
        <PeriodFilter
          period={period}
          onPeriodChange={setPeriod}
          custom={custom}
          onCustomChange={setCustom}
          idPrefix="analysis"
        />
      </PageHeader>

      {!hasAnyData ? (
        <Card>
          <EmptyState
            icon="chart"
            title="The analysis builds itself from your entries"
            action={
              <Link className="ops-btn ops-btn--primary" to="/ops/entry">
                Open quick entry
              </Link>
            }
          >
            <p>
              Record deliveries, sales and days worked first. Every table on this page is
              recalculated from those records — there is nothing else to maintain.
            </p>
          </EmptyState>
        </Card>
      ) : (
        <>
          {!hasPeriodData ? (
            <div className="ops-notice ops-notice--info ops-content__notice" role="status">
              <div className="ops-notice__body">
                No entries fall inside <strong>{range.label.toLowerCase()}</strong>.{" "}
                {period !== "all" ? (
                  <button type="button" className="ops-inline-button" onClick={() => setPeriod("all")}>
                    Show all time
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="ops-stat-grid">
            <StatCard
              label="Net cases sold"
              value={formatWhole(summary.netSoldCases)}
              icon="sales"
              tone="green"
              helper={`${formatMoney(summary.wholesaleValue)} wholesale value at ${formatMoney(
                Number(state.settings.pricePerCase || 0)
              )}/case`}
            />
            <StatCard
              label="Cases delivered"
              value={formatWhole(summary.deliveredCases)}
              icon="deliveries"
              tone="amber"
              helper={`${summary.deliveryCount} delivery record${summary.deliveryCount === 1 ? "" : "s"} in the period`}
            />
            <StatCard
              label="Stock on hand now"
              value={formatWhole(stock.totalStock)}
              icon="box"
              tone={stock.outOfStock > 0 || stock.lowStock > 0 ? "amber" : "green"}
              helper="All-time deliveries less net sales"
            />
            <StatCard
              label="Target attainment"
              value={summary.attainment === null ? "—" : formatPercent(summary.attainment, 0)}
              icon="chart"
              tone="green"
              helper={`${formatWhole(summary.netSoldCases)} of ${formatWhole(summary.targetCases)} cases target`}
            />
          </div>

          <Card
            title="Weekly performance"
            subtitle="Sales, delivery, targets and pay — grouped Monday to Sunday"
          >
            {weeklyNewestFirst.length ? (
              <TableWrap>
                <table className="ops-table ops-table--analysis">
                  <thead>
                    <tr>
                      <th>Week</th>
                      <th className="ops-table__num">Delivered</th>
                      <th className="ops-table__num">Net sold</th>
                      <th className="ops-table__num">Target</th>
                      <th>Attain.</th>
                      <th className="ops-table__num">Days</th>
                      <th className="ops-table__num">Base fee</th>
                      <th className="ops-table__num">Commission</th>
                      <th className="ops-table__num">Transport</th>
                      <th className="ops-table__num">Coord. fee</th>
                      <th className="ops-table__num">Merch pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyNewestFirst.map((row) => (
                      <tr key={row.weekStart}>
                        <td className="ops-table__week">{formatWeekLabel(row.weekStart)}</td>
                        <td className="ops-table__num">{formatWhole(row.deliveredCases)}</td>
                        <td className="ops-table__num ops-table__strong">{formatWhole(row.netSoldCases)}</td>
                        <td className="ops-table__num">
                          {row.targetCases > 0 ? formatWhole(row.targetCases) : "—"}
                        </td>
                        <td>
                          <Attainment value={row.attainment} />
                        </td>
                        <td className="ops-table__num">{formatWhole(row.daysWorked)}</td>
                        <td className="ops-table__num">{formatMoney(row.baseFees)}</td>
                        <td className="ops-table__num">{formatMoney(row.commission)}</td>
                        <td className="ops-table__num">{formatMoney(row.transport)}</td>
                        <td className="ops-table__num">{formatMoney(row.coordinationFee)}</td>
                        <td className="ops-table__num ops-table__strong">
                          {formatMoney(row.totalMerchandiserPay)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            ) : (
              <EmptyState icon="chart" title="No weekly activity in this period">
                <p>Pick a wider period or add sales and days worked.</p>
              </EmptyState>
            )}
            <p className="ops-card__note">
              Weekly targets apply to every outlet that had a sale or a day worked in that week.
              Commission is based on net sales above each outlet's target, capped per
              merchandiser-week. Non-base transport is capped per merchandiser-week.
            </p>
          </Card>

          <div className="ops-grid ops-grid--single">
            <Card title="By merchandiser" subtitle="Output and pay for the selected period">
              {merch.length ? (
                <TableWrap>
                  <table className="ops-table">
                    <thead>
                      <tr>
                        <th>Merchandiser</th>
                        <th className="ops-table__num">Days</th>
                        <th className="ops-table__num">Weeks</th>
                        <th className="ops-table__num">Net sold</th>
                        <th className="ops-table__num">Avg / day</th>
                        <th className="ops-table__num">Base</th>
                        <th className="ops-table__num">Commission</th>
                        <th className="ops-table__num">Transport</th>
                        <th className="ops-table__num">Total pay</th>
                      </tr>
                    </thead>
                    <tbody>
                      {merch.map((row) => (
                        <tr key={row.merchId}>
                          <td className="ops-table__strong">{row.name}</td>
                          <td className="ops-table__num">{formatWhole(row.daysWorked)}</td>
                          <td className="ops-table__num">{formatWhole(row.weeksWorked)}</td>
                          <td className="ops-table__num">{formatWhole(row.netSoldCases)}</td>
                          <td className="ops-table__num">
                            {row.daysWorked > 0
                              ? formatNumber(row.netSoldCases / row.daysWorked)
                              : "—"}
                          </td>
                          <td className="ops-table__num">{formatMoney(row.baseFees)}</td>
                          <td className="ops-table__num">{formatMoney(row.commission)}</td>
                          <td className="ops-table__num">{formatMoney(row.transport)}</td>
                          <td className="ops-table__num ops-table__strong">{formatMoney(row.totalPay)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
              ) : (
                <EmptyState icon="users" title="No merchandiser activity in this period">
                  <p>Sales or days worked will show a merchandiser's numbers here.</p>
                </EmptyState>
              )}
            </Card>

            <Card title="By outlet" subtitle="Targets, sales and stock position">
              {outlets.length ? (
                <TableWrap>
                  <table className="ops-table">
                    <thead>
                      <tr>
                        <th>Outlet</th>
                        <th className="ops-table__num">Target / week</th>
                        <th className="ops-table__num">Delivered</th>
                        <th className="ops-table__num">Net sold</th>
                        <th className="ops-table__num">Attain.</th>
                        <th className="ops-table__num">Stock now</th>
                        <th>Last delivery</th>
                      </tr>
                    </thead>
                    <tbody>
                      {outlets.map((row) => (
                        <tr key={row.outletId}>
                          <td className="ops-table__strong">{row.name}</td>
                          <td className="ops-table__num">{formatWhole(row.weeklyTarget)}</td>
                          <td className="ops-table__num">{formatWhole(row.deliveredCases)}</td>
                          <td className="ops-table__num">{formatWhole(row.netSoldCases)}</td>
                          <td>
                            <Attainment value={row.attainment} />
                          </td>
                          <td className="ops-table__num">{formatWhole(row.stock)}</td>
                          <td>{row.lastDelivery ? formatDate(row.lastDelivery) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
              ) : (
                <EmptyState icon="deliveries" title="No outlet activity in this period">
                  <p>Deliveries and sales by outlet will appear here.</p>
                </EmptyState>
              )}
            </Card>
          </div>

          <Card title="By flavour" subtitle="Delivery, sell-through and stock cover">
            {flavours.length ? (
              <TableWrap>
                <table className="ops-table">
                  <thead>
                    <tr>
                      <th>Flavour</th>
                      <th className="ops-table__num">Delivered (all time)</th>
                      <th className="ops-table__num">Net sold (period)</th>
                      <th className="ops-table__num">Stock now</th>
                      <th className="ops-table__num">Sell-through</th>
                      <th className="ops-table__num">Avg / day (14d)</th>
                      <th className="ops-table__num">Cover</th>
                      <th>Health</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flavours.map((row) => (
                      <tr key={row.flavourId}>
                        <td className="ops-table__strong">{row.name}</td>
                        <td className="ops-table__num">{formatWhole(row.delivered)}</td>
                        <td className="ops-table__num">{formatWhole(row.periodNetSold)}</td>
                        <td className="ops-table__num">{formatWhole(row.stock)}</td>
                        <td className="ops-table__num">{formatPercent(row.sellThrough, 0)}</td>
                        <td className="ops-table__num">{formatNumber(row.avgDaily)}</td>
                        <td className="ops-table__num">
                          {row.coverDays === null ? "—" : `${formatNumber(row.coverDays)} days`}
                        </td>
                        <td>
                          <FlavourStatus status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            ) : (
              <EmptyState icon="box" title="No flavours set up">
                <p>Add flavours in Settings so stock can be tracked by product.</p>
              </EmptyState>
            )}
            <p className="ops-card__note">
              Sell-through is all-time net sales ÷ deliveries. Average daily sales and cover use
              the last 14 days; a low-stock flag is raised at {state.settings.lowStockDays ?? 7} days
              of cover or less. Stock assumes credits recorded as returns are back in the outlet's
              stock — use the Returns tab for adjustments.
            </p>
          </Card>

          <div className="ops-grid ops-grid--analysis">
            <Card title="Cost breakdown" subtitle="What this period's activity would cost to run">
              <div className="ops-cost-list">
                {costLines.map(([label, value]) => (
                  <div className="ops-cost-list__row" key={label}>
                    <span>{label}</span>
                    <strong>{formatMoney(value)}</strong>
                  </div>
                ))}
                <div className="ops-cost-list__row ops-cost-list__row--total">
                  <span>Total programme cost</span>
                  <strong>{formatMoney(costs.total)}</strong>
                </div>
              </div>
              <div className="ops-mini-stats ops-mini-stats--three">
                <div>
                  <span>Wholesale value</span>
                  <strong>{formatMoney(summary.wholesaleValue)}</strong>
                </div>
                <div>
                  <span>Cost per net case</span>
                  <strong>{costPerCase === null ? "—" : formatMoney(costPerCase)}</strong>
                </div>
                <div>
                  <span>Cost ÷ wholesale value</span>
                  <strong>
                    {summary.wholesaleValue > 0
                      ? formatPercent(costs.total / summary.wholesaleValue, 0)
                      : "—"}
                  </strong>
                </div>
              </div>
              <p className="ops-card__note">
                Costs are estimates from the rates in Settings and the days, sales and expenses
                recorded. Airtime is counted per active merchandiser-month. This excludes the cost
                of the stock itself.
              </p>
            </Card>

            <Card title="Delivery analysis" subtitle="Timing, size and regularity in this period">
              <div className="ops-mini-stats">
                <div>
                  <span>Deliveries</span>
                  <strong>{formatWhole(delivery.deliveryCount)}</strong>
                </div>
                <div>
                  <span>Cases delivered</span>
                  <strong>{formatWhole(delivery.cases)}</strong>
                </div>
                <div>
                  <span>Avg delivery</span>
                  <strong>{delivery.deliveryCount ? formatNumber(delivery.averageCases) : "—"}</strong>
                </div>
                <div>
                  <span>Avg gap</span>
                  <strong>
                    {delivery.averageGapDays === null
                      ? "—"
                      : `${formatNumber(delivery.averageGapDays)} days`}
                  </strong>
                </div>
                <div>
                  <span>Last delivery</span>
                  <strong>
                    {delivery.lastDelivery ? formatDate(delivery.lastDelivery, { year: false }) : "—"}
                  </strong>
                </div>
                <div>
                  <span>Delivery dates</span>
                  <strong>{formatWhole(delivery.deliveryDates)}</strong>
                </div>
              </div>
              {!delivery.deliveryCount ? (
                <p className="ops-card__note">
                  No deliveries in this period. Change the period above or add a delivery in Quick
                  entry.
                </p>
              ) : (
                <p className="ops-card__note">
                  Average gap is the mean time between recorded delivery dates. A gap of two or
                  more days helps show whether deliveries are regular enough for the selling pace.
                </p>
              )}
            </Card>
          </div>

          <p className="ops-footnote">
            Weekly targets and commission are grouped by the Monday of the week; sales, deliveries,
            returns and days worked are filtered by the actual date. All money is in USD.
          </p>
        </>
      )}
    </>
  );
}
