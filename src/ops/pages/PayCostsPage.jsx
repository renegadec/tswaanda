import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  addDaysISO,
  formatDate,
  formatWeekLabel,
  merchWeekRows,
  startOfWeekISO,
  todayISO,
  weekEndISO,
  weeksWithActivity,
} from "../analytics.js";
import { ExpenseFormModal } from "../forms.jsx";
import { formatMoney, formatPercent, formatWhole } from "../format.js";
import { useOps } from "../store.jsx";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Icon,
  PageHeader,
  StatCard,
  TableWrap,
  Toast,
} from "../ui.jsx";

function WeekNavigator({ weekStart, setWeekStart, isCurrentWeek }) {
  return (
    <div className="ops-weeknav">
      <button
        type="button"
        className="ops-iconbtn ops-weeknav__arrow"
        aria-label="Previous week"
        onClick={() => setWeekStart(addDaysISO(weekStart, -7))}
      >
        <Icon name="left" size={19} />
      </button>
      <div className="ops-weeknav__center">
        <span>Week of</span>
        <strong>{formatWeekLabel(weekStart)}</strong>
      </div>
      <button
        type="button"
        className="ops-iconbtn ops-weeknav__arrow"
        aria-label="Next week"
        onClick={() => setWeekStart(addDaysISO(weekStart, 7))}
      >
        <Icon name="right" size={19} />
      </button>

      <label className="ops-sr-only" htmlFor="pay-week-date">
        Jump to a week
      </label>
      <input
        id="pay-week-date"
        type="date"
        className="ops-input ops-input--compact ops-weeknav__date"
        value={weekStart}
        onChange={(event) => {
          if (event.target.value) setWeekStart(startOfWeekISO(event.target.value));
        }}
        title="Jump to the week containing this date"
      />

      {!isCurrentWeek ? (
        <Button variant="quiet" size="sm" onClick={() => setWeekStart(startOfWeekISO(todayISO()))}>
          This week
        </Button>
      ) : null}
    </div>
  );
}

function BillLines({ bill, airtimePerMerch, activeMerchandisers }) {
  const lines = [
    ["Merchandiser base fees", bill.baseFees],
    ["Commission over target", bill.commission],
    ["Transport allowance", bill.transport],
    ["Distributor coordination fee", bill.coordinationFee],
    ["Promotions & extras", bill.extraExpenses],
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
        <span>Weekly bill subtotal</span>
        <strong>{formatMoney(bill.total)}</strong>
      </div>
      <div className="ops-cost-list__row ops-cost-list__row--muted">
        <span>
          Airtime/data · monthly allowance ({activeMerchandisers} × {formatMoney(airtimePerMerch)})
        </span>
        <strong>{formatMoney(activeMerchandisers * airtimePerMerch)}</strong>
      </div>
    </div>
  );
}

export default function PayCostsPage() {
  const { state, update } = useOps();
  const currentWeek = startOfWeekISO(todayISO());
  const [weekStart, setWeekStart] = useState(currentWeek);
  const [expenseModal, setExpenseModal] = useState({ open: false, record: null });
  const [deletingDay, setDeletingDay] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [flash, setFlash] = useState("");

  const weekEnd = weekEndISO(weekStart);
  const names = useMemo(
    () => ({
      merch: new Map((state.merchandisers || []).map((item) => [item.id, item.name])),
      outlet: new Map((state.outlets || []).map((item) => [item.id, item.name])),
    }),
    [state.merchandisers, state.outlets]
  );

  const allWeekRows = useMemo(() => merchWeekRows(state), [state]);
  const weekRows = useMemo(
    () =>
      allWeekRows
        .filter((row) => row.weekStart === weekStart)
        .sort(
          (a, b) =>
            (names.merch.get(a.merchId) || "").localeCompare(names.merch.get(b.merchId) || "")
        ),
    [allWeekRows, weekStart, names]
  );

  const days = useMemo(
    () =>
      (state.attendance || [])
        .filter((entry) => startOfWeekISO(entry.date) === weekStart)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.attendance, weekStart]
  );

  const expenses = useMemo(
    () =>
      (state.expenses || [])
        .filter((entry) => entry.date >= weekStart && entry.date <= weekEnd)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.expenses, weekStart, weekEnd]
  );

  const totals = weekRows.reduce(
    (acc, row) => ({
      days: acc.days + row.daysWorked,
      baseFees: acc.baseFees + row.baseFee,
      sold: acc.sold + row.netSoldCases,
      commission: acc.commission + row.commission,
      transport: acc.transport + row.transportAllowance,
      totalPay: acc.totalPay + row.baseFee + row.commission + row.transportAllowance,
    }),
    { days: 0, baseFees: 0, sold: 0, commission: 0, transport: 0, totalPay: 0 }
  );

  const extraExpenses = expenses.reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const coordinationFee = weekRows.length * Number(state.settings.coordinationFeePerWeek || 0);
  const bill = {
    baseFees: totals.baseFees,
    commission: totals.commission,
    transport: totals.transport,
    coordinationFee,
    extraExpenses,
    total: totals.baseFees + totals.commission + totals.transport + coordinationFee + extraExpenses,
  };
  const activeMerchandisers = weekRows.length;
  const airtimePerMerch = Number(state.settings.airtimePerMonth || 0);

  const isCurrentWeek = weekStart === currentWeek;
  const hasActivity = weekRows.length > 0 || days.length > 0 || expenses.length > 0;
  const anyWeekHistory = weeksWithActivity(state).length > 0;
  const latestWeek = weeksWithActivity(state).slice(-1)[0];

  function handleDeleteDay() {
    if (!deletingDay) return;
    update((prev) => ({
      ...prev,
      attendance: prev.attendance.filter((entry) => entry.id !== deletingDay.id),
    }));
    setDeletingDay(null);
    setFlash("Day entry deleted.");
  }

  function handleDeleteExpense() {
    if (!deletingExpense) return;
    update((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((entry) => entry.id !== deletingExpense.id),
    }));
    setDeletingExpense(null);
    setFlash("Cost deleted.");
  }

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Pay & costs"
        title="Pay & costs"
        description="The weekly payout picture: base fees, commission and allowances, plus the extra costs that feed the Naturday bill."
      />

      <div className="ops-weekbar">
        <WeekNavigator
          weekStart={weekStart}
          setWeekStart={setWeekStart}
          isCurrentWeek={isCurrentWeek}
        />
        <Link className="ops-btn ops-btn--outline ops-btn--sm" to="/ops/entry?type=day">
          <Icon name="plus" size={17} />
          <span>Add days worked</span>
        </Link>
      </div>

      <Toast message={flash} onDismiss={() => setFlash("")} />

      {!hasActivity ? (
        <Card>
          <EmptyState
            icon="pay"
            title={anyWeekHistory ? "Nothing recorded for this week" : "No pay activity yet"}
            action={
              anyWeekHistory && latestWeek && latestWeek !== weekStart ? (
                <Button onClick={() => setWeekStart(latestWeek)}>
                  Jump to the latest active week
                </Button>
              ) : (
                <Link className="ops-btn ops-btn--primary" to="/ops/entry?type=day">
                  <Icon name="plus" size={17} />
                  <span>Add days worked</span>
                </Link>
              )
            }
          >
            <p>
              Log days worked and sales for the week. Base fees, commission, transport and the
              Naturday coordination fee are calculated from those entries.
            </p>
          </EmptyState>
        </Card>
      ) : (
        <>
          <div className="ops-stat-grid">
            <StatCard
              label="Guaranteed base fees"
              value={formatMoney(totals.baseFees)}
              icon="clock"
              tone="green"
              helper={`${formatWhole(totals.days)} day${totals.days === 1 ? "" : "s"} logged`}
            />
            <StatCard
              label="Commission this week"
              value={formatMoney(totals.commission)}
              icon="sales"
              tone="amber"
              helper={`${formatWhole(totals.sold)} net cases sold · cap ${formatMoney(
                Number(state.settings.commissionCap || 0)
              )}/week`}
            />
            <StatCard
              label="Total merchandiser pay"
              value={formatMoney(totals.totalPay)}
              icon="users"
              tone="green"
              helper="Base fee + commission + transport"
            />
            <StatCard
              label="Weekly bill subtotal"
              value={formatMoney(bill.total)}
              icon="pay"
              tone="green"
              helper="Includes coordination fee and extras"
            />
          </div>

          <Card
            title="Merchandiser payout"
            subtitle={`Week of ${formatWeekLabel(weekStart)} · ${weekRows.length} active merchandiser${
              weekRows.length === 1 ? "" : "s"
            }`}
          >
            {weekRows.length === 0 ? (
              <EmptyState icon="users" title="No merchandiser activity this week">
                <p>Add days worked or record a sale to build this week's payout.</p>
              </EmptyState>
            ) : (
              <TableWrap>
                <table className="ops-table ops-table--pay">
                  <thead>
                    <tr>
                      <th>Merchandiser</th>
                      <th className="ops-table__num">Days</th>
                      <th className="ops-table__num">Net sold</th>
                      <th className="ops-table__num">Target</th>
                      <th className="ops-table__num">Base fee</th>
                      <th className="ops-table__num">Commission</th>
                      <th className="ops-table__num">Transport</th>
                      <th className="ops-table__num">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weekRows.map((row) => (
                      <tr key={`${row.weekStart}-${row.merchId}`}>
                        <td className="ops-table__strong">{names.merch.get(row.merchId) || "—"}</td>
                        <td className="ops-table__num">{formatWhole(row.daysWorked)}</td>
                        <td className="ops-table__num">{formatWhole(row.netSoldCases)}</td>
                        <td className="ops-table__num">
                          {row.targetCases ? formatWhole(row.targetCases) : "—"}
                          {row.targetCases ? (
                            <span className="ops-table__sub">
                              {formatPercent(row.netSoldCases / row.targetCases, 0)}
                            </span>
                          ) : null}
                        </td>
                        <td className="ops-table__num">{formatMoney(row.baseFee)}</td>
                        <td className="ops-table__num">{formatMoney(row.commission)}</td>
                        <td className="ops-table__num">{formatMoney(row.transportAllowance)}</td>
                        <td className="ops-table__num ops-table__strong">
                          {formatMoney(row.baseFee + row.commission + row.transportAllowance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td>Total</td>
                      <td className="ops-table__num">{formatWhole(totals.days)}</td>
                      <td className="ops-table__num">{formatWhole(totals.sold)}</td>
                      <td />
                      <td className="ops-table__num">{formatMoney(totals.baseFees)}</td>
                      <td className="ops-table__num">{formatMoney(totals.commission)}</td>
                      <td className="ops-table__num">{formatMoney(totals.transport)}</td>
                      <td className="ops-table__num">{formatMoney(totals.totalPay)}</td>
                    </tr>
                  </tfoot>
                </table>
              </TableWrap>
            )}
            <p className="ops-card__note">
              Base fee: {formatMoney(state.settings.dailyFee)} per day logged. Commission:{" "}
              {formatMoney(state.settings.commissionPerCase)} per case above the target, capped at{" "}
              {formatMoney(state.settings.commissionCap)} per merchandiser per week. Transport:{" "}
              {formatMoney(state.settings.transportPerDay)} per day at a non-base outlet, capped at{" "}
              {formatMoney(state.settings.transportCap)} per week. Outlet target:{" "}
              {formatWhole(state.settings.weeklyTarget)} cases per week unless the outlet has its own
              target. <Link to="/ops/settings">Change rates</Link>.
            </p>
          </Card>

          <div className="ops-grid ops-grid--pay">
            <Card
              title="This week's bill"
              subtitle="What the week's activity would cost to settle"
            >
              <BillLines
                bill={bill}
                airtimePerMerch={airtimePerMerch}
                activeMerchandisers={activeMerchandisers}
              />
              <p className="ops-card__note">
                Airtime is a monthly allowance, so it sits outside the weekly subtotal. It is
                budgeted at {formatMoney(airtimePerMerch)} per active merchandiser per month. The
                weekly bill is the coordination fee plus the field costs recorded above.
              </p>
            </Card>

            <Card
              title="Days logged"
              subtitle="One row can cover several days at the same outlet"
              action={
                <Link to="/ops/entry?type=day" className="ops-link">
                  Add <Icon name="plus" size={14} />
                </Link>
              }
            >
              {days.length ? (
                <ul className="ops-daylist">
                  {days.map((entry) => (
                    <li key={entry.id}>
                      <span className="ops-daylist__date">
                        {formatDate(entry.date, { year: false })}
                      </span>
                      <div className="ops-daylist__copy">
                        <strong>{names.merch.get(entry.merchId) || "Merchandiser"}</strong>
                        <span>
                          {names.outlet.get(entry.outletId) || "Outlet"} · {entry.days ?? 1} day
                          {Number(entry.days ?? 1) === 1 ? "" : "s"}
                          {entry.notes ? ` · ${entry.notes}` : ""}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="ops-iconbtn ops-iconbtn--danger"
                        aria-label={`Delete ${formatDate(entry.date)} day entry`}
                        title="Delete day entry"
                        onClick={() => setDeletingDay(entry)}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ops-card__note">
                  No days were logged this week. Base fees and transport stay at zero until you add
                  them.
                </p>
              )}
            </Card>
          </div>

          <Card
            title="Promotions & extras"
            subtitle="Sampling, POS materials, extra work and anything beyond the standard fees"
            action={
              <Button
                size="sm"
                variant="outline"
                icon="plus"
                onClick={() => setExpenseModal({ open: true, record: null })}
              >
                Add cost
              </Button>
            }
          >
            {expenses.length ? (
              <TableWrap>
                <table className="ops-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Merchandiser</th>
                      <th>Notes</th>
                      <th className="ops-table__num">Amount</th>
                      <th>
                        <span className="ops-sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((entry) => (
                      <tr key={entry.id}>
                        <td className="ops-table__date">{formatDate(entry.date)}</td>
                        <td>{entry.category}</td>
                        <td>{names.merch.get(entry.merchId) || "—"}</td>
                        <td className="ops-table__notes">{entry.notes || "—"}</td>
                        <td className="ops-table__num ops-table__strong">{formatMoney(entry.amount)}</td>
                        <td>
                          <div className="ops-row-actions">
                            <button
                              type="button"
                              className="ops-iconbtn"
                              aria-label={`Edit cost ${entry.category}`}
                              title="Edit cost"
                              onClick={() => setExpenseModal({ open: true, record: entry })}
                            >
                              <Icon name="edit" size={17} />
                            </button>
                            <button
                              type="button"
                              className="ops-iconbtn ops-iconbtn--danger"
                              aria-label={`Delete cost ${entry.category}`}
                              title="Delete cost"
                              onClick={() => setDeletingExpense(entry)}
                            >
                              <Icon name="trash" size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            ) : (
              <EmptyState icon="pay" title="No extras this week">
                <p>
                  Add sampling, POS printing, airtime top-ups or extra work here. They appear in the
                  weekly bill and the analysis.
                </p>
                <Button
                  variant="quiet"
                  size="sm"
                  icon="plus"
                  onClick={() => setExpenseModal({ open: true, record: null })}
                >
                  Add the first cost
                </Button>
              </EmptyState>
            )}
          </Card>
        </>
      )}

      <ExpenseFormModal
        open={expenseModal.open}
        entry={expenseModal.record}
        defaultDate={weekStart <= todayISO() && weekEnd >= todayISO() ? todayISO() : weekStart}
        onClose={() => setExpenseModal({ open: false, record: null })}
        onSaved={() => setFlash("Promotion cost saved.")}
      />

      <ConfirmDialog
        open={Boolean(deletingDay)}
        title="Delete this day entry?"
        confirmLabel="Delete day"
        onClose={() => setDeletingDay(null)}
        onConfirm={handleDeleteDay}
      >
        <p>
          {deletingDay
            ? `${formatDate(deletingDay.date)} · ${names.merch.get(deletingDay.merchId) || "Merchandiser"} · ${deletingDay.days ?? 1} day`
            : ""}
        </p>
        <p>This removes the base fee and any transport allowance for that day.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deletingExpense)}
        title="Delete this cost?"
        confirmLabel="Delete cost"
        onClose={() => setDeletingExpense(null)}
        onConfirm={handleDeleteExpense}
      >
        <p>
          {deletingExpense
            ? `${formatDate(deletingExpense.date)} · ${deletingExpense.category} · ${formatMoney(
                deletingExpense.amount
              )}`
            : ""}
        </p>
        <p>It will be removed from the bill and the analysis.</p>
      </ConfirmDialog>
    </>
  );
}
