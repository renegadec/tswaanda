import { useMemo, useState } from "react";
import { formatDate, sumCases } from "../analytics.js";
import { SaleFormModal, ReturnFormModal, flavourSummary } from "../forms.jsx";
import { formatMoney, formatWhole } from "../format.js";
import { useOps } from "../store.jsx";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Icon,
  PageHeader,
  SegmentedTabs,
  TableWrap,
  Toast,
} from "../ui.jsx";

function nameMaps(state) {
  return {
    merch: new Map((state.merchandisers || []).map((item) => [item.id, item.name])),
    outlet: new Map((state.outlets || []).map((item) => [item.id, item.name])),
    flavour: new Map((state.flavours || []).map((item) => [item.id, item.name])),
  };
}

function ClearButton({ show, onClick }) {
  if (!show) return null;
  return (
    <Button type="button" variant="quiet" size="sm" onClick={onClick}>
      Clear filters
    </Button>
  );
}

export default function SalesPage() {
  const { state, update } = useOps();
  const [tab, setTab] = useState("sales");
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [merchFilter, setMerchFilter] = useState("");
  const [outletFilter, setOutletFilter] = useState("");
  const [flavourFilter, setFlavourFilter] = useState("");

  const [saleModal, setSaleModal] = useState({ open: false, record: null });
  const [returnModal, setReturnModal] = useState({ open: false, record: null });
  const [deletingSale, setDeletingSale] = useState(null);
  const [deletingReturn, setDeletingReturn] = useState(null);
  const [flash, setFlash] = useState("");

  const names = useMemo(() => nameMaps(state), [state]);

  const hasFilters = Boolean(query || from || to || merchFilter || outletFilter || flavourFilter);

  function matchesCommon(entry, haystack) {
    if (from && entry.date < from) return false;
    if (to && entry.date > to) return false;
    if (query && !haystack.some((part) => String(part || "").toLowerCase().includes(query.toLowerCase()))) {
      return false;
    }
    return true;
  }

  const sales = useMemo(() => {
    return (state.sales || [])
      .filter((sale) => {
        if (merchFilter && sale.merchId !== merchFilter) return false;
        if (outletFilter && sale.outletId !== outletFilter) return false;
        if (flavourFilter && !(sale.items || []).some((item) => item.flavourId === flavourFilter)) {
          return false;
        }
        const haystack = [
          names.merch.get(sale.merchId),
          names.outlet.get(sale.outletId),
          sale.notes,
          ...(sale.items || []).map((item) => names.flavour.get(item.flavourId)),
        ];
        return matchesCommon(sale, haystack);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
    // matchesCommon is intentionally re-created from the filter values below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.sales,
    names,
    merchFilter,
    outletFilter,
    flavourFilter,
    query,
    from,
    to,
  ]);

  const returns = useMemo(() => {
    return (state.returns || [])
      .filter((entry) => {
        if (merchFilter && entry.merchId !== merchFilter) return false;
        if (outletFilter && entry.outletId !== outletFilter) return false;
        if (flavourFilter && entry.flavourId !== flavourFilter) return false;
        const haystack = [
          names.merch.get(entry.merchId),
          names.outlet.get(entry.outletId),
          names.flavour.get(entry.flavourId),
          entry.reason,
          entry.notes,
        ];
        return matchesCommon(entry, haystack);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.returns, names, merchFilter, outletFilter, flavourFilter, query, from, to]);

  const salesCases = sales.reduce((sum, sale) => sum + sumCases(sale.items), 0);
  const salesValue = salesCases * Number(state.settings.pricePerCase || 0);
  const returnCases = returns.reduce((sum, entry) => sum + Number(entry.cases || 0), 0);

  function clearFilters() {
    setQuery("");
    setFrom("");
    setTo("");
    setMerchFilter("");
    setOutletFilter("");
    setFlavourFilter("");
  }

  function handleDeleteSale() {
    if (!deletingSale) return;
    update((prev) => ({
      ...prev,
      sales: prev.sales.filter((sale) => sale.id !== deletingSale.id),
    }));
    setDeletingSale(null);
    setFlash("Sale deleted.");
  }

  function handleDeleteReturn() {
    if (!deletingReturn) return;
    update((prev) => ({
      ...prev,
      returns: prev.returns.filter((entry) => entry.id !== deletingReturn.id),
    }));
    setDeletingReturn(null);
    setFlash("Return deleted.");
  }

  const noSalesAtAll = (state.sales || []).length === 0;
  const noReturnsAtAll = (state.returns || []).length === 0;

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Records"
        title="Sales"
        description="What each merchandiser sold, by date, outlet and flavour. Returns and credits sit alongside the sales ledger."
      />

      <Toast message={flash} onDismiss={() => setFlash("")} />

      <SegmentedTabs
        label="Sales records"
        value={tab}
        onChange={(next) => {
          setTab(next);
          setFlash("");
        }}
        options={[
          { value: "sales", label: "Sales", icon: "sales", badge: state.sales?.length || 0 },
          { value: "returns", label: "Returns & credits", icon: "refresh", badge: state.returns?.length || 0 },
        ]}
      />

      <Card className="ops-records-card">
        <div className="ops-toolbar">
          <div className="ops-searchbox">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={tab === "sales" ? "Search notes or flavours…" : "Search returns…"}
              aria-label="Search records"
            />
          </div>

          <div className="ops-toolbar__dates">
            <label className="ops-sr-only" htmlFor="sales-from">
              From date
            </label>
            <input
              id="sales-from"
              type="date"
              className="ops-input ops-input--compact"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
            <span aria-hidden="true">to</span>
            <label className="ops-sr-only" htmlFor="sales-to">
              To date
            </label>
            <input
              id="sales-to"
              type="date"
              className="ops-input ops-input--compact"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>

          <select
            className="ops-input ops-input--compact"
            aria-label="Filter by merchandiser"
            value={merchFilter}
            onChange={(event) => setMerchFilter(event.target.value)}
          >
            <option value="">All merchandisers</option>
            {(state.merchandisers || []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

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

          <ClearButton show={hasFilters} onClick={clearFilters} />
        </div>

        {tab === "sales" ? (
          <>
            <div className="ops-records-summary">
              <span>
                <strong>{sales.length}</strong> sale record{sales.length === 1 ? "" : "s"}
              </span>
              <span>
                <strong>{formatWhole(salesCases)}</strong> cases
              </span>
              <span>
                <strong>{formatMoney(salesValue)}</strong> wholesale value
              </span>
              <span className="ops-records-summary__spacer" />
              <Button
                size="sm"
                icon="plus"
                onClick={() => setSaleModal({ open: true, record: null })}
              >
                Add sale
              </Button>
            </div>

            {noSalesAtAll ? (
              <EmptyState
                icon="sales"
                title="No sales recorded yet"
                action={
                  <Button icon="plus" onClick={() => setSaleModal({ open: true, record: null })}>
                    Record the first sale
                  </Button>
                }
              >
                <p>Use Add sale above, or Quick entry when you are out in the field.</p>
              </EmptyState>
            ) : sales.length === 0 ? (
              <EmptyState icon="search" title="No sales match these filters">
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
                      <th>Merchandiser</th>
                      <th>Outlet</th>
                      <th>Flavours</th>
                      <th className="ops-table__num">Cases</th>
                      <th className="ops-table__num">Value</th>
                      <th>Notes</th>
                      <th>
                        <span className="ops-sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale.id}>
                        <td className="ops-table__date">{formatDate(sale.date)}</td>
                        <td>{names.merch.get(sale.merchId) || "—"}</td>
                        <td>{names.outlet.get(sale.outletId) || "—"}</td>
                        <td>{flavourSummary(state, sale.items)}</td>
                        <td className="ops-table__num ops-table__strong">{sumCases(sale.items)}</td>
                        <td className="ops-table__num">
                          {formatMoney(sumCases(sale.items) * Number(state.settings.pricePerCase || 0))}
                        </td>
                        <td className="ops-table__notes">{sale.notes || "—"}</td>
                        <td>
                          <div className="ops-row-actions">
                            <button
                              type="button"
                              className="ops-iconbtn"
                              title="Edit sale"
                              aria-label={`Edit sale from ${formatDate(sale.date)}`}
                              onClick={() => setSaleModal({ open: true, record: sale })}
                            >
                              <Icon name="edit" size={17} />
                            </button>
                            <button
                              type="button"
                              className="ops-iconbtn ops-iconbtn--danger"
                              title="Delete sale"
                              aria-label={`Delete sale from ${formatDate(sale.date)}`}
                              onClick={() => setDeletingSale(sale)}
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
          </>
        ) : (
          <>
            <div className="ops-records-summary">
              <span>
                <strong>{returns.length}</strong> return record{returns.length === 1 ? "" : "s"}
              </span>
              <span>
                <strong>{formatWhole(returnCases)}</strong> cases returned
              </span>
              <span className="ops-records-summary__spacer" />
              <Button
                size="sm"
                icon="plus"
                variant="secondary"
                onClick={() => setReturnModal({ open: true, record: null })}
              >
                Add return
              </Button>
            </div>

            {noReturnsAtAll ? (
              <EmptyState icon="refresh" title="No returns or credits">
                <p>
                  When stock is credited back, record it here so net sales and commission stay
                  accurate.
                </p>
                <Button
                  icon="plus"
                  variant="quiet"
                  onClick={() => setReturnModal({ open: true, record: null })}
                >
                  Add first return
                </Button>
              </EmptyState>
            ) : returns.length === 0 ? (
              <EmptyState icon="search" title="No returns match these filters">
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
                      <th>Merchandiser</th>
                      <th>Outlet</th>
                      <th>Flavour</th>
                      <th className="ops-table__num">Cases</th>
                      <th>Reason</th>
                      <th>Notes</th>
                      <th>
                        <span className="ops-sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {returns.map((entry) => (
                      <tr key={entry.id}>
                        <td className="ops-table__date">{formatDate(entry.date)}</td>
                        <td>{names.merch.get(entry.merchId) || "—"}</td>
                        <td>{names.outlet.get(entry.outletId) || "—"}</td>
                        <td>{names.flavour.get(entry.flavourId) || "—"}</td>
                        <td className="ops-table__num ops-table__strong">{entry.cases}</td>
                        <td>{entry.reason || "—"}</td>
                        <td className="ops-table__notes">{entry.notes || "—"}</td>
                        <td>
                          <div className="ops-row-actions">
                            <button
                              type="button"
                              className="ops-iconbtn"
                              title="Edit return"
                              aria-label={`Edit return from ${formatDate(entry.date)}`}
                              onClick={() => setReturnModal({ open: true, record: entry })}
                            >
                              <Icon name="edit" size={17} />
                            </button>
                            <button
                              type="button"
                              className="ops-iconbtn ops-iconbtn--danger"
                              title="Delete return"
                              aria-label={`Delete return from ${formatDate(entry.date)}`}
                              onClick={() => setDeletingReturn(entry)}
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
          </>
        )}
      </Card>

      <SaleFormModal
        open={saleModal.open}
        sale={saleModal.record}
        onClose={() => setSaleModal({ open: false, record: null })}
        onSaved={() => setFlash("Sale saved.")}
      />
      <ReturnFormModal
        open={returnModal.open}
        entry={returnModal.record}
        onClose={() => setReturnModal({ open: false, record: null })}
        onSaved={() => setFlash("Return saved.")}
      />

      <ConfirmDialog
        open={Boolean(deletingSale)}
        title="Delete this sale?"
        confirmLabel="Delete sale"
        onClose={() => setDeletingSale(null)}
        onConfirm={handleDeleteSale}
      >
        <p>
          {deletingSale
            ? `${formatDate(deletingSale.date)} · ${flavourSummary(state, deletingSale.items)} · ${sumCases(
                deletingSale.items
              )} cases`
            : ""}
        </p>
        <p>This will reduce stock and replace the commission calculation for that week.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deletingReturn)}
        title="Delete this return?"
        confirmLabel="Delete return"
        onClose={() => setDeletingReturn(null)}
        onConfirm={handleDeleteReturn}
      >
        <p>
          {deletingReturn
            ? `${formatDate(deletingReturn.date)} · ${deletingReturn.cases} cases · ${
                deletingReturn.reason || "Return"
              }`
            : ""}
        </p>
        <p>Deleting it will put those cases back into net sales.</p>
      </ConfirmDialog>
    </>
  );
}
