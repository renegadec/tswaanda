import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  costSummary,
  deliveryStats,
  flavourPerformance,
  formatDate,
  periodSummary,
  previousRange,
  stockSummary,
  sumCases,
  todayISO,
  weeklyPerformance,
} from "../analytics.js";
import { flavourColor } from "../colors.js";
import { FlavourMixChart, WeeklyFlowChart } from "../charts.jsx";
import { formatMoney, formatNumber, formatPercent, formatWhole } from "../format.js";
import { usePeriod } from "../hooks.js";
import { useOps } from "../store.jsx";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Notice,
  PageHeader,
  PeriodFilter,
  StatCard,
} from "../ui.jsx";

function caseDelta(current, previous) {
  if (previous === null || previous === undefined) return null;
  if (current === 0 && previous === 0) return null;
  if (previous === 0) return { text: "New", tone: "ops-delta--up" };
  const change = (current - previous) / Math.abs(previous);
  return {
    text: `${change >= 0 ? "+" : ""}${Math.round(change * 100)}% vs prior`,
    tone: change >= 0 ? "ops-delta--up" : "ops-delta--down",
  };
}

function attainmentDelta(current, previous) {
  if (current === null || current === undefined || previous === null || previous === undefined) return null;
  const points = Math.round((current - previous) * 100);
  if (points === 0) return null;
  return {
    text: `${points > 0 ? "+" : ""}${points} pts vs prior`,
    tone: points > 0 ? "ops-delta--up" : "ops-delta--down",
  };
}

function recentActivity(state) {
  const merch = new Map((state.merchandisers || []).map((item) => [item.id, item.name]));
  const outlets = new Map((state.outlets || []).map((item) => [item.id, item.name]));
  const flavours = new Map((state.flavours || []).map((item) => [item.id, item.name]));
  const rows = [];

  for (const sale of state.sales || []) {
    const cases = sumCases(sale.items);
    const items = (sale.items || [])
      .map((item) => `${flavours.get(item.flavourId) || "Flavour"} ${item.cases}`)
      .join(" · ");
    rows.push({
      id: sale.id,
      date: sale.date,
      type: "Sale",
      icon: "sales",
      title: `${merch.get(sale.merchId) || "Merchandiser"} sold ${cases} cases at ${outlets.get(sale.outletId) || "outlet"}`,
      detail: items,
    });
  }

  for (const delivery of state.deliveries || []) {
    rows.push({
      id: delivery.id,
      date: delivery.date,
      type: "Delivery",
      icon: "deliveries",
      title: `Delivery received at ${outlets.get(delivery.outletId) || "outlet"}`,
      detail: `${delivery.reference ? `${delivery.reference} · ` : ""}${sumCases(delivery.items)} cases`,
    });
  }

  for (const day of state.attendance || []) {
    rows.push({
      id: day.id,
      date: day.date,
      type: "Day worked",
      icon: "clock",
      title: `${merch.get(day.merchId) || "Merchandiser"} worked at ${outlets.get(day.outletId) || "outlet"}`,
      detail: `${Number(day.days ?? 1)} ${Number(day.days ?? 1) === 1 ? "day" : "days"} logged`,
    });
  }

  for (const entry of state.returns || []) {
    rows.push({
      id: entry.id,
      date: entry.date,
      type: "Return",
      icon: "refresh",
      title: `${flavours.get(entry.flavourId) || "Flavour"} return · ${entry.cases} cases`,
      detail: entry.reason || entry.notes || "Credit recorded",
    });
  }

  for (const entry of state.expenses || []) {
    rows.push({
      id: entry.id,
      date: entry.date,
      type: "Promo cost",
      icon: "pay",
      title: `${entry.category} · ${formatMoney(entry.amount)}`,
      detail: entry.notes || "Promotion cost",
    });
  }

  return rows.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
}

function WelcomePanel() {
  return (
    <div className="ops-welcome">
      <div className="ops-welcome__intro">
        <p className="ops-eyebrow">Getting started</p>
        <h2 className="ops-welcome__title">Your Naturday numbers, one place.</h2>
        <p className="ops-welcome__copy">
          Start with what actually happened. The tracker turns those entries into stock, target and
          pay numbers automatically.
        </p>
      </div>

      <ol className="ops-steps">
        <li>
          <span className="ops-steps__num">1</span>
          <div>
            <h3>Log a delivery</h3>
            <p>When stock lands at Gain, enter the date and the cases by flavour.</p>
            <Link to="/ops/entry?type=delivery" className="ops-link">
              Log a delivery <Icon name="right" size={15} />
            </Link>
          </div>
        </li>
        <li>
          <span className="ops-steps__num">2</span>
          <div>
            <h3>Record what sold</h3>
            <p>One simple entry for the date, merchandiser and cases sold by flavour.</p>
            <Link to="/ops/entry?type=sale" className="ops-link">
              Record a sale <Icon name="right" size={15} />
            </Link>
          </div>
        </li>
        <li>
          <span className="ops-steps__num">3</span>
          <div>
            <h3>Add days worked</h3>
            <p>Days logged feed the base fee, transport allowance and weekly target.</p>
            <Link to="/ops/entry?type=day" className="ops-link">
              Add days worked <Icon name="right" size={15} />
            </Link>
          </div>
        </li>
      </ol>

      <Notice tone="info" icon="spark">
        Debra, Gain and the Apple, Mango and Guava flavours are already set up from your Naturday
        chat. You can rename them or add more in <Link to="/ops/settings">Settings</Link>.
      </Notice>
    </div>
  );
}

function CostLines({ costs }) {
  const lines = [
    ["Merchandiser base fees", costs.baseFees],
    ["Commission", costs.commission],
    ["Transport allowance", costs.transport],
    ["Coordination fee", costs.coordinationFee],
    ["Airtime / data", costs.airtime],
    ["Promotions & extras", costs.extraExpenses],
  ];

  return (
    <div className="ops-cost-list">
      {lines.map(([label, value]) => (
        <div className="ops-cost-list__row" key={label}>
          <span>{label}</span>
          <strong>{formatMoney(value)}</strong>
        </div>
      ))}
      <div className="ops-cost-list__row ops-cost-list__row--total">
        <span>Estimated programme cost</span>
        <strong>{formatMoney(costs.total)}</strong>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const { state } = useOps();
  const { period, setPeriod, custom, setCustom, range, today } = usePeriod();

  const hasAnyData =
    (state.sales?.length || 0) +
      (state.deliveries?.length || 0) +
      (state.attendance?.length || 0) +
      (state.returns?.length || 0) +
      (state.expenses?.length || 0) >
    0;

  const summary = useMemo(() => periodSummary(state, range), [state, range]);
  const costs = useMemo(() => costSummary(state, range), [state, range]);
  const stock = useMemo(() => stockSummary(state, today), [state, today]);
  const weekly = useMemo(() => weeklyPerformance(state, range).slice(-10), [state, range]);
  const flavourRows = useMemo(() => flavourPerformance(state, range, today), [state, range, today]);
  const delivery = useMemo(() => deliveryStats(state, today), [state, today]);
  const previous = useMemo(() => previousRange(range), [range]);
  const previousSummary = useMemo(
    () => (previous ? periodSummary(state, previous) : null),
    [state, previous]
  );

  const mixRows = flavourRows
    .map((row, index) => ({
      name: row.name,
      value: Math.max(0, row.periodNetSold),
      color: flavourColor(index),
    }))
    .filter((row) => row.value > 0);

  const hasPeriodActivity =
    summary.deliveredCases > 0 ||
    summary.netSoldCases !== 0 ||
    summary.daysWorked > 0 ||
    summary.returnCases > 0 ||
    costs.extraExpenses > 0;

  const activity = useMemo(() => recentActivity(state), [state]);
  const stockHasActivity = stock.rows.some((row) => row.status !== "none");

  if (!hasAnyData) {
    return (
      <>
        <PageHeader
          eyebrow="Naturday · Distribution"
          title="Operations overview"
          description="Sales, deliveries, stock and pay — all in one calm view."
        />
        <WelcomePanel />
      </>
    );
  }

  const stockHelper =
    stock.totalStock <= 0
      ? "Nothing left after recorded sales"
      : stock.outOfStock > 0 || stock.lowStock > 0
        ? `${stock.outOfStock} out · ${stock.lowStock} low`
        : "All flavours have cover";

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Distribution"
        title="Operations overview"
        description={`${range.from ? `${formatDate(range.from)} – ${formatDate(range.to)}` : "Every record"} · ${range.label}`}
      >
        <PeriodFilter
          period={period}
          onPeriodChange={setPeriod}
          custom={custom}
          onCustomChange={setCustom}
          idPrefix="overview"
        />
      </PageHeader>

      {!hasPeriodActivity ? (
        <Notice tone="info" icon="calendar" className="ops-content__notice">
          No entries fall inside <strong>{range.label.toLowerCase()}</strong>.{" "}
          {period !== "all" ? (
            <button type="button" className="ops-inline-button" onClick={() => setPeriod("all")}>
              Show all time
            </button>
          ) : null}
        </Notice>
      ) : null}

      <div className="ops-stat-grid">
        <StatCard
          label="Net cases sold"
          value={formatWhole(summary.netSoldCases)}
          icon="sales"
          tone="green"
          helper={
            summary.returnCases > 0
              ? `${formatWhole(summary.soldCases)} gross − ${formatWhole(summary.returnCases)} returned`
              : `${summary.activeMerchandisers} active merchandiser${summary.activeMerchandisers === 1 ? "" : "s"}`
          }
          delta={caseDelta(summary.netSoldCases, previousSummary?.netSoldCases)}
        />
        <StatCard
          label="Cases delivered"
          value={formatWhole(summary.deliveredCases)}
          icon="deliveries"
          tone="amber"
          helper={
            summary.deliveryCount > 0
              ? `${summary.deliveryCount} deliver${summary.deliveryCount === 1 ? "y" : "ies"} · avg ${formatWhole(
                  summary.deliveredCases / summary.deliveryCount
                )} cases`
              : "No deliveries in this period"
          }
          delta={caseDelta(summary.deliveredCases, previousSummary?.deliveredCases)}
        />
        <StatCard
          label="Stock on hand"
          value={formatWhole(stock.totalStock)}
          icon="box"
          tone={stock.totalStock < 0 ? "red" : stock.outOfStock > 0 || stock.lowStock > 0 ? "amber" : "green"}
          helper={stockHelper}
        />
        <StatCard
          label="Target attainment"
          value={summary.attainment === null ? "—" : formatPercent(summary.attainment, 0)}
          icon="chart"
          tone="green"
          helper={
            summary.targetCases > 0
              ? `${formatWhole(summary.netSoldCases)} of ${formatWhole(summary.targetCases)} cases target`
              : "No outlet-week target in this period"
          }
          delta={attainmentDelta(summary.attainment, previousSummary?.attainment)}
        />
      </div>

      <div className="ops-grid ops-grid--overview">
        <Card
          title="Delivered vs sold"
          subtitle="Weekly cases, with the target as a dotted line"
          className="ops-grid__wide"
        >
          {weekly.length ? (
            <>
              <WeeklyFlowChart rows={weekly} />
              <p className="ops-card__note">
                Weeks run Monday to Sunday. Showing the latest {weekly.length} active week
                {weekly.length === 1 ? "" : "s"} in this period.
              </p>
            </>
          ) : (
            <EmptyState icon="chart" title="Nothing to chart yet">
              Record a sale or delivery in this period and the weekly picture will appear here.
            </EmptyState>
          )}
        </Card>

        <Card title="Sales mix" subtitle="Net cases sold by flavour in this period">
          {mixRows.length ? (
            <FlavourMixChart rows={mixRows} />
          ) : (
            <EmptyState icon="sales" title="No sales in this period">
              Your flavour split will appear as soon as a sale is recorded.
            </EmptyState>
          )}
        </Card>
      </div>

      <div className="ops-grid ops-grid--overview">
        <Card
          title="Stock watch"
          subtitle="Delivered less net sales, across all recorded deliveries"
          action={
            <Link to="/ops/analysis" className="ops-link">
              Full analysis <Icon name="right" size={14} />
            </Link>
          }
        >
          {stockHasActivity ? (
            <div className="ops-stocklist">
              {stock.rows.map((row, index) => (
                <div className="ops-stockrow" key={row.flavourId}>
                  <span
                    className="ops-stockrow__dot"
                    style={{ backgroundColor: flavourColor(index) }}
                    aria-hidden="true"
                  />
                  <div className="ops-stockrow__name">
                    <strong>{row.name}</strong>
                    <span>
                      {row.coverDays === null
                        ? "No recent sales"
                        : `${formatNumber(row.coverDays)} days of cover`}
                    </span>
                  </div>
                  <div className="ops-stockrow__qty">
                    <strong>{formatWhole(row.stock)}</strong>
                    <span>cases</span>
                  </div>
                  <Badge
                    tone={
                      row.status === "out"
                        ? "red"
                        : row.status === "low"
                          ? "amber"
                          : row.status === "ok"
                            ? "green"
                            : "neutral"
                    }
                  >
                    {row.status === "out"
                      ? "Out"
                      : row.status === "low"
                        ? "Low"
                        : row.status === "ok"
                          ? "Healthy"
                          : "No data"}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="box" title="No stock yet">
              Log the first delivery and each flavour's stock position will appear here.
            </EmptyState>
          )}
        </Card>

        <Card
          title="What this period costs"
          subtitle="Estimated from the rates and days you have recorded"
        >
          <CostLines costs={costs} />
          <p className="ops-card__note">
            Based on {formatWhole(summary.daysWorked)} days logged, weekly
            commission over target and the allowance rates in Settings. Airtime is counted per
            active merchandiser-month.
          </p>
        </Card>
      </div>

      <div className="ops-grid ops-grid--overview">
        <Card
          title="Recent activity"
          subtitle="The latest entries in the tracker"
          action={
            <Link to="/ops/sales" className="ops-link">
              Open records <Icon name="right" size={14} />
            </Link>
          }
        >
          {activity.length ? (
            <ul className="ops-activity">
              {activity.map((entry) => (
                <li className="ops-activity__item" key={`${entry.type}-${entry.id}`}>
                  <span className="ops-activity__icon">
                    <Icon name={entry.icon} size={17} />
                  </span>
                  <div className="ops-activity__copy">
                    <strong>{entry.title}</strong>
                    <span>{entry.detail}</span>
                  </div>
                  <time dateTime={entry.date}>{formatDate(entry.date, { year: false })}</time>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="clock" title="Nothing logged yet">
              Entries you make in Quick entry will show up here.
            </EmptyState>
          )}
        </Card>

        <Card title="Delivery pulse" subtitle="How stock has been arriving">
          <div className="ops-mini-stats">
            <div>
              <span>Deliveries</span>
              <strong>{formatWhole(delivery.deliveryCount)}</strong>
            </div>
            <div>
              <span>Last delivery</span>
              <strong>{delivery.lastDelivery ? formatDate(delivery.lastDelivery, { year: false }) : "—"}</strong>
            </div>
            <div>
              <span>Days since</span>
              <strong>{delivery.daysSinceLast === null ? "—" : delivery.daysSinceLast}</strong>
            </div>
            <div>
              <span>Avg delivery</span>
              <strong>{formatNumber(delivery.averageCases)}</strong>
            </div>
          </div>
          <p className="ops-card__note">
            {delivery.averageGapDays === null
              ? "Log at least two delivery dates to see the typical gap between drops."
              : `Deliveries are typically ${formatNumber(delivery.averageGapDays)} days apart.`}
          </p>
        </Card>
      </div>
    </>
  );
}
