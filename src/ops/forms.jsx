import { useEffect, useId, useState } from "react";
import { activeList, formatDate, todayISO } from "./analytics.js";
import { EXPENSE_CATEGORIES, RETURN_REASONS } from "./defaultState.js";
import { flavourColor } from "./colors.js";
import { newId } from "./format.js";
import { useOps } from "./store.jsx";
import { Button, Field, Modal } from "./ui.jsx";

export function sumQuantities(values) {
  return Object.values(values || {}).reduce((total, value) => {
    const n = Number(value);
    return total + (Number.isFinite(n) && n > 0 ? n : 0);
  }, 0);
}

export function itemsToQuantities(items) {
  const values = {};
  for (const item of items || []) {
    if (item?.flavourId) values[item.flavourId] = String(item.cases ?? "");
  }
  return values;
}

/** Turns the visible quantity inputs into line items, with friendly errors. */
export function quantitiesToItems(quantities, flavours) {
  const items = [];
  for (const flavour of flavours || []) {
    const raw = quantities?.[flavour.id];
    if (raw === "" || raw === undefined || raw === null) continue;
    const cases = Number(raw);
    if (!Number.isFinite(cases) || cases < 0 || !Number.isInteger(cases)) {
      return { error: `${flavour.name}: enter cases as a whole number.` };
    }
    if (cases > 0) items.push({ flavourId: flavour.id, cases });
  }
  return { items };
}

export function QuantityGrid({ flavours, values, onChange }) {
  const groupId = useId();

  function setFlavour(flavourId, value) {
    onChange({ ...values, [flavourId]: value });
  }

  function bump(flavourId, amount) {
    const current = Number(values?.[flavourId]) || 0;
    setFlavour(flavourId, String(Math.max(0, current + amount)));
  }

  if (!flavours.length) {
    return (
      <p className="ops-qty-empty">
        No flavours are active. Add or activate a flavour in Settings first.
      </p>
    );
  }

  return (
    <div className="ops-qty">
      <div className="ops-qty__head">
        <span className="ops-qty__heading">Cases by flavour</span>
        <span className="ops-qty__total">
          Total <strong>{sumQuantities(values)}</strong> cases
        </span>
      </div>
      <div className="ops-qty__grid">
        {flavours.map((flavour, index) => {
          const inputId = `${groupId}-${flavour.id}`;
          const value = values?.[flavour.id] ?? "";
          return (
            <div className="ops-qty__item" key={flavour.id}>
              <label className="ops-qty__label" htmlFor={inputId}>
                <span
                  className="ops-qty__dot"
                  style={{ backgroundColor: flavourColor(index) }}
                  aria-hidden="true"
                />
                {flavour.name}
              </label>
              <div className="ops-qty__control">
                <button
                  type="button"
                  className="ops-qty__step"
                  aria-label={`Remove one ${flavour.name} case`}
                  onClick={() => bump(flavour.id, -1)}
                >
                  −
                </button>
                <input
                  id={inputId}
                  className="ops-qty__input"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={value}
                  onChange={(event) => setFlavour(flavour.id, event.target.value)}
                />
                <button
                  type="button"
                  className="ops-qty__step"
                  aria-label={`Add one ${flavour.name} case`}
                  onClick={() => bump(flavour.id, 1)}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SelectOptions({ items, placeholder = "Select…" }) {
  return (
    <>
      <option value="">{placeholder}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
          {item.active === false ? " (archived)" : ""}
        </option>
      ))}
    </>
  );
}

function useFormFlavours(state, existingItems = []) {
  const ids = new Set((existingItems || []).map((item) => item.flavourId));
  return (state.flavours || []).filter((flavour) => flavour.active !== false || ids.has(flavour.id));
}

function useFormMerchandisers(state, currentId = "") {
  return (state.merchandisers || []).filter((m) => m.active !== false || m.id === currentId);
}

function useFormOutlets(state, currentId = "") {
  return (state.outlets || []).filter((o) => o.active !== false || o.id === currentId);
}

/** The outlet to preselect when a merchandiser is chosen (their base outlet). */
export function outletForMerchandiser(state, merchId, outletOptions = null) {
  const merch = (state.merchandisers || []).find((item) => item.id === merchId);
  if (!merch?.baseOutletId) return "";
  const options = outletOptions || activeList(state.outlets);
  return options.some((outlet) => outlet.id === merch.baseOutletId) ? merch.baseOutletId : "";
}

function defaultsForSale(state, sale, defaultDate) {
  const merchants = activeList(state.merchandisers);
  const outlets = activeList(state.outlets);
  const defaultMerchId = sale?.merchId || merchants[0]?.id || "";
  return {
    date: sale?.date || defaultDate || todayISO(),
    merchId: defaultMerchId,
    outletId:
      sale?.outletId ||
      outletForMerchandiser(state, defaultMerchId, outlets) ||
      outlets[0]?.id ||
      "",
    quantities: sale ? itemsToQuantities(sale.items) : {},
    notes: sale?.notes || "",
  };
}

export function SaleFormModal({ open, onClose, sale = null, defaultDate, onSaved }) {
  const { state, update } = useOps();
  const [date, setDate] = useState(todayISO());
  const [merchId, setMerchId] = useState("");
  const [outletId, setOutletId] = useState("");
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const defaults = defaultsForSale(state, sale, defaultDate);
    setDate(defaults.date);
    setMerchId(defaults.merchId);
    setOutletId(defaults.outletId);
    setQuantities(defaults.quantities);
    setNotes(defaults.notes);
    setError("");
  }, [open, sale, defaultDate, state]);

  const flavours = useFormFlavours(state, sale?.items);
  const merchants = useFormMerchandisers(state, sale?.merchId);
  const outlets = useFormOutlets(state, sale?.outletId);

  function submit(event) {
    event.preventDefault();
    if (!date) return setError("Choose a date.");
    if (!merchId) return setError("Choose a merchandiser.");
    if (!outletId) return setError("Choose an outlet.");

    const parsed = quantitiesToItems(quantities, flavours);
    if (parsed.error) return setError(parsed.error);
    if (!parsed.items.length) return setError("Enter at least one case for a flavour.");

    const payload = {
      date,
      merchId,
      outletId,
      items: parsed.items,
      notes: notes.trim(),
    };

    if (sale) {
      update((prev) => ({
        ...prev,
        sales: prev.sales.map((entry) =>
          entry.id === sale.id ? { ...entry, ...payload } : entry
        ),
      }));
    } else {
      update((prev) => ({
        ...prev,
        sales: [
          ...prev.sales,
          { id: newId("sale"), ...payload, createdAt: new Date().toISOString() },
        ],
      }));
    }

    onSaved?.(parsed.items);
    onClose?.();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={sale ? "Edit sale" : "Record a sale"}
      subtitle="One date, one outlet, one merchandiser. Add the cases per flavour."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-sale-modal-form" icon="check">
            {sale ? "Save changes" : "Save sale"}
          </Button>
        </>
      }
    >
      <form id="ops-sale-modal-form" className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field label="Date" htmlFor="ops-sale-modal-date">
            <input
              id="ops-sale-modal-date"
              className="ops-input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Merchandiser" htmlFor="ops-sale-modal-merch">
            <select
              id="ops-sale-modal-merch"
              className="ops-input"
              value={merchId}
              onChange={(event) => {
                const next = event.target.value;
                setMerchId(next);
                const baseOutlet = outletForMerchandiser(state, next, outlets);
                if (baseOutlet) setOutletId(baseOutlet);
              }}
              required
            >
              <SelectOptions items={merchants} />
            </select>
          </Field>
          <Field label="Outlet" htmlFor="ops-sale-modal-outlet">
            <select
              id="ops-sale-modal-outlet"
              className="ops-input"
              value={outletId}
              onChange={(event) => setOutletId(event.target.value)}
              required
            >
              <SelectOptions items={outlets} />
            </select>
          </Field>
        </div>

        <QuantityGrid flavours={flavours} values={quantities} onChange={setQuantities} />

        <Field label="Notes (optional)" htmlFor="ops-sale-modal-notes">
          <textarea
            id="ops-sale-modal-notes"
            className="ops-input ops-textarea"
            rows="2"
            placeholder="e.g. Gain weekly report, or a stock note from the outlet"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </Field>

        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

export function DeliveryFormModal({ open, onClose, delivery = null, defaultDate, onSaved }) {
  const { state, update } = useOps();
  const [date, setDate] = useState(todayISO());
  const [outletId, setOutletId] = useState("");
  const [reference, setReference] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const outlets = activeList(state.outlets);
    setDate(delivery?.date || defaultDate || todayISO());
    setOutletId(delivery?.outletId || outlets[0]?.id || "");
    setReference(delivery?.reference || "");
    setReceivedBy(delivery?.receivedBy || "");
    setQuantities(delivery ? itemsToQuantities(delivery.items) : {});
    setNotes(delivery?.notes || "");
    setError("");
  }, [open, delivery, defaultDate, state]);

  const flavours = useFormFlavours(state, delivery?.items);
  const outlets = useFormOutlets(state, delivery?.outletId);

  function submit(event) {
    event.preventDefault();
    if (!date) return setError("Choose a delivery date.");
    if (!outletId) return setError("Choose an outlet.");

    const parsed = quantitiesToItems(quantities, flavours);
    if (parsed.error) return setError(parsed.error);
    if (!parsed.items.length) return setError("Enter at least one case for a flavour.");

    const payload = {
      date,
      outletId,
      reference: reference.trim(),
      receivedBy: receivedBy.trim(),
      items: parsed.items,
      notes: notes.trim(),
    };

    if (delivery) {
      update((prev) => ({
        ...prev,
        deliveries: prev.deliveries.map((entry) =>
          entry.id === delivery.id ? { ...entry, ...payload } : entry
        ),
      }));
    } else {
      update((prev) => ({
        ...prev,
        deliveries: [
          ...prev.deliveries,
          { id: newId("delivery"), ...payload, createdAt: new Date().toISOString() },
        ],
      }));
    }

    onSaved?.(parsed.items);
    onClose?.();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={delivery ? "Edit delivery" : "Record a delivery"}
      subtitle="Use one entry for all flavours that arrived on the same delivery note."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-delivery-modal-form" icon="check">
            {delivery ? "Save changes" : "Save delivery"}
          </Button>
        </>
      }
    >
      <form id="ops-delivery-modal-form" className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field label="Delivery date" htmlFor="ops-delivery-modal-date">
            <input
              id="ops-delivery-modal-date"
              className="ops-input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Outlet" htmlFor="ops-delivery-modal-outlet">
            <select
              id="ops-delivery-modal-outlet"
              className="ops-input"
              value={outletId}
              onChange={(event) => setOutletId(event.target.value)}
              required
            >
              <SelectOptions items={outlets} />
            </select>
          </Field>
        </div>

        <div className="ops-form__row">
          <Field
            label="Delivery note / reference (optional)"
            htmlFor="ops-delivery-modal-reference"
            hint="e.g. the invoice or delivery note number"
          >
            <input
              id="ops-delivery-modal-reference"
              className="ops-input"
              type="text"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="DN-001"
            />
          </Field>
          <Field label="Received by (optional)" htmlFor="ops-delivery-modal-received">
            <input
              id="ops-delivery-modal-received"
              className="ops-input"
              type="text"
              value={receivedBy}
              onChange={(event) => setReceivedBy(event.target.value)}
              placeholder="Name at the outlet"
            />
          </Field>
        </div>

        <QuantityGrid flavours={flavours} values={quantities} onChange={setQuantities} />

        <Field label="Notes (optional)" htmlFor="ops-delivery-modal-notes">
          <textarea
            id="ops-delivery-modal-notes"
            className="ops-input ops-textarea"
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Batch, expiry or anything worth remembering"
          />
        </Field>

        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

export function ReturnFormModal({ open, onClose, entry = null, defaultDate, onSaved }) {
  const { state, update } = useOps();
  const [date, setDate] = useState(todayISO());
  const [merchId, setMerchId] = useState("");
  const [outletId, setOutletId] = useState("");
  const [flavourId, setFlavourId] = useState("");
  const [cases, setCases] = useState("");
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const defaultOutlets = activeList(state.outlets);
    const defaultMerch = entry?.merchId || activeList(state.merchandisers)[0]?.id || "";
    setDate(entry?.date || defaultDate || todayISO());
    setMerchId(defaultMerch);
    setOutletId(
      entry?.outletId ||
        outletForMerchandiser(state, defaultMerch, defaultOutlets) ||
        defaultOutlets[0]?.id ||
        ""
    );
    setFlavourId(entry?.flavourId || activeList(state.flavours)[0]?.id || "");
    setCases(entry ? String(entry.cases ?? "") : "");
    setReason(entry?.reason || RETURN_REASONS[0]);
    setNotes(entry?.notes || "");
    setError("");
  }, [open, entry, defaultDate, state]);

  const merchants = useFormMerchandisers(state, entry?.merchId);
  const outlets = useFormOutlets(state, entry?.outletId);
  const flavours = useFormFlavours(state);

  function submit(event) {
    event.preventDefault();
    const numericCases = Number(cases);
    if (!date) return setError("Choose a date.");
    if (!flavourId) return setError("Choose a flavour.");
    if (!Number.isFinite(numericCases) || numericCases <= 0 || !Number.isInteger(numericCases)) {
      return setError("Enter the returned cases as a whole number.");
    }

    const payload = {
      date,
      merchId,
      outletId,
      flavourId,
      cases: numericCases,
      reason,
      notes: notes.trim(),
    };

    if (entry) {
      update((prev) => ({
        ...prev,
        returns: prev.returns.map((row) => (row.id === entry.id ? { ...row, ...payload } : row)),
      }));
    } else {
      update((prev) => ({
        ...prev,
        returns: [...prev.returns, { id: newId("return"), ...payload }],
      }));
    }

    onSaved?.();
    onClose?.();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry ? "Edit return / credit" : "Record a return or credit"}
      subtitle="Returns reduce net sales. Use the date the credit applies to."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-return-modal-form" icon="check">
            {entry ? "Save changes" : "Save return"}
          </Button>
        </>
      }
    >
      <form id="ops-return-modal-form" className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field label="Date" htmlFor="ops-return-date">
            <input
              id="ops-return-date"
              className="ops-input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Flavour" htmlFor="ops-return-flavour">
            <select
              id="ops-return-flavour"
              className="ops-input"
              value={flavourId}
              onChange={(event) => setFlavourId(event.target.value)}
              required
            >
              <SelectOptions items={flavours} />
            </select>
          </Field>
          <Field label="Cases returned" htmlFor="ops-return-cases">
            <input
              id="ops-return-cases"
              className="ops-input"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={cases}
              onChange={(event) => setCases(event.target.value)}
              required
            />
          </Field>
        </div>

        <div className="ops-form__row">
          <Field label="Merchandiser" htmlFor="ops-return-merch">
            <select
              id="ops-return-merch"
              className="ops-input"
              value={merchId}
              onChange={(event) => {
                const next = event.target.value;
                setMerchId(next);
                const baseOutlet = outletForMerchandiser(state, next, outlets);
                if (baseOutlet) setOutletId(baseOutlet);
              }}
            >
              <SelectOptions items={merchants} placeholder="Not attributed" />
            </select>
          </Field>
          <Field label="Outlet" htmlFor="ops-return-outlet">
            <select
              id="ops-return-outlet"
              className="ops-input"
              value={outletId}
              onChange={(event) => setOutletId(event.target.value)}
            >
              <SelectOptions items={outlets} placeholder="Not attributed" />
            </select>
          </Field>
          <Field label="Reason" htmlFor="ops-return-reason">
            <select
              id="ops-return-reason"
              className="ops-input"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {RETURN_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Notes (optional)" htmlFor="ops-return-notes">
          <textarea
            id="ops-return-notes"
            className="ops-input ops-textarea"
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Credit note number or details"
          />
        </Field>

        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

export function ExpenseFormModal({ open, onClose, entry = null, defaultDate, onSaved }) {
  const { state, update } = useOps();
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [merchId, setMerchId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setDate(entry?.date || defaultDate || todayISO());
    setCategory(entry?.category || EXPENSE_CATEGORIES[0]);
    setAmount(entry ? String(entry.amount ?? "") : "");
    setMerchId(entry?.merchId || "");
    setNotes(entry?.notes || "");
    setError("");
  }, [open, entry, defaultDate]);

  const merchants = state.merchandisers || [];

  function submit(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!date) return setError("Choose a date.");
    if (!Number.isFinite(value) || value <= 0) return setError("Enter an amount above zero.");

    const payload = {
      date,
      category,
      amount: value,
      merchId,
      notes: notes.trim(),
    };

    if (entry) {
      update((prev) => ({
        ...prev,
        expenses: prev.expenses.map((row) => (row.id === entry.id ? { ...row, ...payload } : row)),
      }));
    } else {
      update((prev) => ({
        ...prev,
        expenses: [...prev.expenses, { id: newId("expense"), ...payload }],
      }));
    }

    onSaved?.();
    onClose?.();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry ? "Edit cost" : "Add a promotion cost"}
      subtitle="Use this for sampling, POS materials and other extras — not the automatic fees."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-expense-modal-form" icon="check">
            {entry ? "Save changes" : "Save cost"}
          </Button>
        </>
      }
    >
      <form id="ops-expense-modal-form" className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field label="Date" htmlFor="ops-expense-date">
            <input
              id="ops-expense-date"
              className="ops-input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Category" htmlFor="ops-expense-category">
            <select
              id="ops-expense-category"
              className="ops-input"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {EXPENSE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Amount (USD)" htmlFor="ops-expense-amount">
            <input
              id="ops-expense-amount"
              className="ops-input"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </Field>
        </div>

        <Field label="Merchandiser (optional)" htmlFor="ops-expense-merch">
          <select
            id="ops-expense-merch"
            className="ops-input"
            value={merchId}
            onChange={(event) => setMerchId(event.target.value)}
          >
            <SelectOptions items={merchants} placeholder="Team-wide / not specific" />
          </select>
        </Field>

        <Field label="What was it for?" htmlFor="ops-expense-notes">
          <textarea
            id="ops-expense-notes"
            className="ops-input ops-textarea"
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="e.g. 50 sample cups for Gain, Saturday activation"
          />
        </Field>

        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

export function flavourSummary(state, items) {
  const names = new Map((state.flavours || []).map((flavour) => [flavour.id, flavour.name]));
  return (items || [])
    .map((item) => `${names.get(item.flavourId) || "Unknown flavour"} ${item.cases}`)
    .join(" · ");
}

export function dateSummary(value) {
  return formatDate(value);
}
