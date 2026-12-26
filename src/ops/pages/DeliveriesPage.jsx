import { useMemo, useState } from "react";
import { deliveryStats, formatDate, sumCases, todayISO } from "../analytics.js";
import { DeliveryFormModal, flavourSummary } from "../forms.jsx";
import { formatMoney, formatNumber, formatWhole } from "../format.js";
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

export default function DeliveriesPage() {
  const { state, update } = useOps();
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [outletFilter, setOutletFilter] = useState("");
  const [flavourFilter, setFlavourFilter] = useState("");
  const [modal, setModal] = useState({ open: false, record: null });
  const [deleting, setDeleting] = useState(null);
  const [flash, setFlash] = useState("");

  const names = useMemo(
    () => ({
      outlet: new Map((state.outlets || []).map((item) => [item.id, item.name])),
      flavour: new Map((state.flavours || []).map((item) => [item.id, item.name])),
    }),
    [state.outlets, state.flavours]
  );

  const hasFilters = Boolean(query || from || to || outletFilter || flavourFilter);

  const deliveries = useMemo(() => {
    const needle = query.toLowerCase();
    return (state.deliveries || [])
      .filter((delivery) => {
        if (from && delivery.date < from) return false;
        if (to && delivery.date > to) return false;
        if (outletFilter && delivery.outletId !== outletFilter) return false;
        if (
          flavourFilter &&
          !(delivery.items || []).some((item) => item.flavourId === flavourFilter)
        ) {
          return false;
        }
        if (needle) {
          const haystack = [
            delivery.reference,
            delivery.receivedBy,
            delivery.notes,
            names.outlet.get(delivery.outletId),
            ...(delivery.items || []).map((item) => names.flavour.get(item.flavourId)),
          ];
          if (!haystack.some((part) => String(part || "").toLowerCase().includes(needle))) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.deliveries, names, query, from, to, outletFilter, flavourFilter]);

  const stats = useMemo(() => deliveryStats(state, todayISO()), [state]);
  const visibleCases = deliveries.reduce((sum, delivery) => sum + sumCases(delivery.items), 0);
  const visibleValue = visibleCases * Number(state.settings.pricePerCase || 0);
  const noDeliveriesAtAll = (state.deliveries || []).length === 0;

  function clearFilters() {
    setQuery("");
    setFrom("");
    setTo("");
    setOutletFilter("");
    setFlavourFilter("");
  }

  function handleDelete() {
    if (!deleting) return;
    update((prev) => ({
      ...prev,
      deliveries: prev.deliveries.filter((delivery) => delivery.id !== deleting.id),
    }));
    setDeleting(null);
    setFlash("Delivery deleted.");
  }

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Records"
        title="Deliveries"
        description="Every case that landed at an outlet — the date, the delivery note and the flavours it contained."
      >
        <Button icon="plus" onClick={() => setModal({ open: true, record: null })}>
          Add delivery
        </Button>
      </PageHeader>

      <Toast message={flash} onDismiss={() => setFlash("")} />

      <div className="ops-stat-grid">
        <StatCard
          label="Cases delivered"
          value={formatWhole(stats.cases)}
          icon="deliveries"
          tone="green"
          helper={`${formatWhole(stats.deliveryCount)} delivery record${stats.deliveryCount === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Average delivery"
          value={stats.deliveryCount ? `${formatNumber(stats.averageCases)} cases` : "—"}
          icon="box"
          tone="amber"
          helper="Across all recorded deliveries"
        />
        <StatCard
          label="Delivery dates"
          value={formatWhole(stats.deliveryDates)}
          icon="calendar"
          tone="green"
          helper={
            stats.averageGapDays === null
              ? "Two delivery dates reveal the usual gap"
              : `About ${formatNumber(stats.averageGapDays)} days between drops`
          }
        />
        <StatCard
          label="Days since last delivery"
          value={stats.daysSinceLast === null ? "—" : `${stats.daysSinceLast}`}
          icon="clock"
          tone={stats.daysSinceLast !== null && stats.daysSinceLast > 7 ? "amber" : "green"}
          helper={stats.lastDelivery ? `Last received ${formatDate(stats.lastDelivery)}` : "Nothing delivered yet"}
        />
      </div>

      <Card className="ops-records-card">
        <div className="ops-toolbar">
          <div className="ops-searchbox">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search references, people or notes…"
              aria-label="Search deliveries"
            />
          </div>

          <div className="ops-toolbar__dates">
            <label className="ops-sr-only" htmlFor="deliveries-from">
              From date
            </label>
            <input
              id="deliveries-from"
              type="date"
              className="ops-input ops-input--compact"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
            <span aria-hidden="true">to</span>
            <label className="ops-sr-only" htmlFor="deliveries-to">
              To date
            </label>
            <input
              id="deliveries-to"
              type="date"
              className="ops-input ops-input--compact"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>

          <select
            className="ops-input ops-input--compact"
            aria-label="Filter by outlet"
            value={outletFilter}
            onChange={(event) => setOutletFilter(event.target.value)}
          >
            <option value="">All outlets</option>
            {(state.outlets || []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            className="ops-input ops-input--compact"
            aria-label="Filter by flavour"
            value={flavourFilter}
            onChange={(event) => setFlavourFilter(event.target.value)}
          >
            <option value="">All flavours</option>
            {(state.flavours || []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          {hasFilters ? (
            <Button variant="quiet" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>

        <div className="ops-records-summary">
          <span>
            <strong>{deliveries.length}</strong> deliver{deliveries.length === 1 ? "y" : "ies"}
          </span>
          <span>
            <strong>{formatWhole(visibleCases)}</strong> cases
          </span>
          <span>
            <strong>{formatMoney(visibleValue)}</strong> wholesale value
          </span>
        </div>

        {noDeliveriesAtAll ? (
          <EmptyState
            icon="deliveries"
            title="No deliveries recorded yet"
            action={
              <Button icon="plus" onClick={() => setModal({ open: true, record: null })}>
                Record the first delivery
              </Button>
            }
          >
            <p>Log the date and cases received so stock and delivery timing have a starting point.</p>
          </EmptyState>
        ) : deliveries.length === 0 ? (
          <EmptyState icon="search" title="No deliveries match these filters">
            <p>Try clearing the filters or widening the dates.</p>
            <Button variant="quiet" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <TableWrap>
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Reference</th>
                  <th>Outlet</th>
                  <th>Flavours</th>
                  <th className="ops-table__num">Cases</th>
                  <th className="ops-table__num">Value</th>
                  <th>Received by</th>
                  <th>Notes</th>
                  <th>
                    <span className="ops-sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((delivery) => (
                  <tr key={delivery.id}>
                    <td className="ops-table__date">{formatDate(delivery.date)}</td>
                    <td>{delivery.reference || "—"}</td>
                    <td>{names.outlet.get(delivery.outletId) || "—"}</td>
                    <td>{flavourSummary(state, delivery.items)}</td>
                    <td className="ops-table__num ops-table__strong">{sumCases(delivery.items)}</td>
                    <td className="ops-table__num">
                      {formatMoney(sumCases(delivery.items) * Number(state.settings.pricePerCase || 0))}
                    </td>
                    <td>{delivery.receivedBy || "—"}</td>
                    <td className="ops-table__notes">{delivery.notes || "—"}</td>
                    <td>
                      <div className="ops-row-actions">
                        <button
                          type="button"
                          className="ops-iconbtn"
                          title="Edit delivery"
                          aria-label={`Edit delivery from ${formatDate(delivery.date)}`}
                          onClick={() => setModal({ open: true, record: delivery })}
                        >
                          <Icon name="edit" size={17} />
                        </button>
                        <button
                          type="button"
                          className="ops-iconbtn ops-iconbtn--danger"
                          title="Delete delivery"
                          aria-label={`Delete delivery from ${formatDate(delivery.date)}`}
                          onClick={() => setDeleting(delivery)}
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
        )}
      </Card>

      <DeliveryFormModal
        open={modal.open}
        delivery={modal.record}
        onClose={() => setModal({ open: false, record: null })}
        onSaved={() => setFlash("Delivery saved.")}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this delivery?"
        confirmLabel="Delete delivery"
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      >
        <p>
          {deleting
            ? `${formatDate(deleting.date)} · ${deleting.reference || "No reference"} · ${formatWhole(
                sumCases(deleting.items)
              )} cases`
            : ""}
        </p>
        <p>This reduces stock by those cases and removes the delivery date from the history.</p>
      </ConfirmDialog>
    </>
  );
}
