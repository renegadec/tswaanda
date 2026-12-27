import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { activeList, formatDate, todayISO } from "../analytics.js";
import { QuantityGrid, outletForMerchandiser, quantitiesToItems } from "../forms.jsx";
import { formatWhole, newId } from "../format.js";
import { useOps } from "../store.jsx";
import {
  Button,
  Card,
  Field,
  Icon,
  PageHeader,
  SegmentedTabs,
} from "../ui.jsx";

const TAB_OPTIONS = [
  { value: "sale", label: "Sale", icon: "sales" },
  { value: "delivery", label: "Delivery", icon: "deliveries" },
  { value: "day", label: "Day worked", icon: "clock" },
];

function ChoiceOptions({ items, placeholder = "Select…" }) {
  return (
    <>
      <option value="">{placeholder}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
    </>
  );
}

function SaleQuickForm() {
  const { state, update } = useOps();
  const merch = activeList(state.merchandisers);
  const outlets = activeList(state.outlets);
  const flavours = activeList(state.flavours);

  const [date, setDate] = useState(todayISO());
  const [merchId, setMerchId] = useState(merch[0]?.id || "");
  const [outletId, setOutletId] = useState(
    merch[0]?.baseOutletId || outlets[0]?.id || ""
  );
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!merch.some((item) => item.id === merchId)) {
      setMerchId(merch[0]?.id || "");
    }
    if (!outlets.some((item) => item.id === outletId)) {
      setOutletId(outlets[0]?.id || "");
    }
  }, [merch, outlets, merchId, outletId]);

  function submit(event) {
    event.preventDefault();
    setSuccess(null);
    setError("");

    if (!date) return setError("Choose a date.");
    if (!merchId) return setError("Add an active merchandiser in Settings first.");
    if (!outletId) return setError("Add an active outlet in Settings first.");

    const parsed = quantitiesToItems(quantities, flavours);
    if (parsed.error) return setError(parsed.error);
    if (!parsed.items.length) return setError("Enter the cases sold for at least one flavour.");

    const record = {
      id: newId("sale"),
      date,
      merchId,
      outletId,
      items: parsed.items,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    update((prev) => ({ ...prev, sales: [...prev.sales, record] }));

    const detail = parsed.items
      .map((item) => {
        const flavour = flavours.find((row) => row.id === item.flavourId);
        return `${flavour?.name || "Flavour"} ${item.cases}`;
      })
      .join(" · ");

    setSuccess(
      `${formatWhole(parsed.items.reduce((sum, item) => sum + item.cases, 0))} cases saved for ${formatDate(
        date
      )} — ${detail}.`
    );
    setQuantities({});
    setNotes("");
  }

  return (
    <form className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field label="Date sold" htmlFor="quick-sale-date">
            <input
              id="quick-sale-date"
              type="date"
              className="ops-input"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Merchandiser" htmlFor="quick-sale-merch">
            <select
              id="quick-sale-merch"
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
              <ChoiceOptions items={merch} placeholder="Choose a merchandiser" />
            </select>
          </Field>
          <Field label="Outlet" htmlFor="quick-sale-outlet">
            <select
              id="quick-sale-outlet"
              className="ops-input"
              value={outletId}
              onChange={(event) => setOutletId(event.target.value)}
              required
            >
              <ChoiceOptions items={outlets} placeholder="Choose an outlet" />
            </select>
          </Field>
        </div>

        <QuantityGrid flavours={flavours} values={quantities} onChange={setQuantities} />

        <Field label="Notes (optional)" htmlFor="quick-sale-notes">
          <textarea
            id="quick-sale-notes"
            className="ops-input ops-textarea"
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="e.g. Gain weekly report, or a note about a slow day"
          />
        </Field>

        <div className="ops-form__actions ops-form__actions--sticky">
          <Button type="submit" icon="check">
            Save sale
          </Button>
          {error ? (
            <span className="ops-form__error" role="alert">
              {error}
            </span>
          ) : success ? (
            <span className="ops-form__saved" role="status">
              {success}
            </span>
          ) : (
            <span className="ops-form__hint">
              Saves one sale record with {flavours.length} flavour line
              {flavours.length === 1 ? "" : "s"}.
            </span>
          )}
        </div>
      </form>
  );
}

function DeliveryQuickForm() {
  const { state, update } = useOps();
  const outlets = activeList(state.outlets);
  const flavours = activeList(state.flavours);

  const [date, setDate] = useState(todayISO());
  const [outletId, setOutletId] = useState(outlets[0]?.id || "");
  const [reference, setReference] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!outlets.some((item) => item.id === outletId)) {
      setOutletId(outlets[0]?.id || "");
    }
  }, [outlets, outletId]);

  function submit(event) {
    event.preventDefault();
    setSuccess(null);
    setError("");

    if (!date) return setError("Choose a delivery date.");
    if (!outletId) return setError("Add an active outlet in Settings first.");

    const parsed = quantitiesToItems(quantities, flavours);
    if (parsed.error) return setError(parsed.error);
    if (!parsed.items.length) return setError("Enter the cases delivered for at least one flavour.");

    const record = {
      id: newId("delivery"),
      date,
      outletId,
      reference: reference.trim(),
      receivedBy: receivedBy.trim(),
      items: parsed.items,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    update((prev) => ({ ...prev, deliveries: [...prev.deliveries, record] }));

    setSuccess(
      `Delivery saved for ${formatDate(date)} — ${formatWhole(
        parsed.items.reduce((sum, item) => sum + item.cases, 0)
      )} cases received at ${outlets.find((item) => item.id === outletId)?.name || "the outlet"}.`
    );
    setQuantities({});
    setReference("");
    setReceivedBy("");
    setNotes("");
  }

  return (
    <form className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field label="Delivery date" htmlFor="quick-delivery-date">
            <input
              id="quick-delivery-date"
              type="date"
              className="ops-input"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Outlet" htmlFor="quick-delivery-outlet">
            <select
              id="quick-delivery-outlet"
              className="ops-input"
              value={outletId}
              onChange={(event) => setOutletId(event.target.value)}
              required
            >
              <ChoiceOptions items={outlets} placeholder="Choose an outlet" />
            </select>
          </Field>
          <Field label="Delivery note / reference (optional)" htmlFor="quick-delivery-ref">
            <input
              id="quick-delivery-ref"
              className="ops-input"
              type="text"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="DN-001"
            />
          </Field>
        </div>

        <Field label="Received by (optional)" htmlFor="quick-delivery-received">
          <input
            id="quick-delivery-received"
            className="ops-input"
            type="text"
            value={receivedBy}
            onChange={(event) => setReceivedBy(event.target.value)}
            placeholder="Name at the outlet"
          />
        </Field>

        <QuantityGrid flavours={flavours} values={quantities} onChange={setQuantities} />

        <Field label="Notes (optional)" htmlFor="quick-delivery-notes">
          <textarea
            id="quick-delivery-notes"
            className="ops-input ops-textarea"
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Batch, expiry or anything worth remembering"
          />
        </Field>

        <div className="ops-form__actions ops-form__actions--sticky">
          <Button type="submit" icon="check">
            Save delivery
          </Button>
          {error ? (
            <span className="ops-form__error" role="alert">
              {error}
            </span>
          ) : success ? (
            <span className="ops-form__saved" role="status">
              {success}
            </span>
          ) : (
            <span className="ops-form__hint">Adds these cases to stock and delivery history.</span>
          )}
        </div>
      </form>
  );
}

function DayWorkedQuickForm() {
  const { state, update } = useOps();
  const merch = activeList(state.merchandisers);
  const outlets = activeList(state.outlets);

  const [date, setDate] = useState(todayISO());
  const [merchId, setMerchId] = useState(merch[0]?.id || "");
  const [outletId, setOutletId] = useState(
    merch[0]?.baseOutletId || outlets[0]?.id || ""
  );
  const [days, setDays] = useState("1");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!merch.some((item) => item.id === merchId)) {
      setMerchId(merch[0]?.id || "");
    }
    if (!outlets.some((item) => item.id === outletId)) {
      setOutletId(outlets[0]?.id || "");
    }
  }, [merch, outlets, merchId, outletId]);

  function submit(event) {
    event.preventDefault();
    setSuccess(null);
    setError("");

    if (!date) return setError("Choose a date.");
    if (!merchId) return setError("Add an active merchandiser in Settings first.");
    if (!outletId) return setError("Add an active outlet in Settings first.");

    const numericDays = Number(days);
    if (!Number.isFinite(numericDays) || numericDays <= 0) {
      return setError("Enter how many days were worked (for example 1 or 6).");
    }

    update((prev) => ({
      ...prev,
      attendance: [
        ...prev.attendance,
        {
          id: newId("day"),
          date,
          merchId,
          outletId,
          days: numericDays,
          notes: notes.trim(),
        },
      ],
    }));

    setSuccess(
      `${numericDays === 1 ? "1 day" : `${numericDays} days`} logged for ${formatDate(date)} at ${
        outlets.find((item) => item.id === outletId)?.name || "the outlet"
      }.`
    );
    setDays("1");
    setNotes("");
  }

  return (
    <form className="ops-form" onSubmit={submit}>
        <div className="ops-form__row">
          <Field
            label="Date in the working week"
            htmlFor="quick-day-date"
            hint="Weeks run Monday to Sunday."
          >
            <input
              id="quick-day-date"
              type="date"
              className="ops-input"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Field label="Merchandiser" htmlFor="quick-day-merch">
            <select
              id="quick-day-merch"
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
              <ChoiceOptions items={merch} placeholder="Choose a merchandiser" />
            </select>
          </Field>
          <Field label="Outlet" htmlFor="quick-day-outlet">
            <select
              id="quick-day-outlet"
              className="ops-input"
              value={outletId}
              onChange={(event) => setOutletId(event.target.value)}
              required
            >
              <ChoiceOptions items={outlets} placeholder="Choose an outlet" />
            </select>
          </Field>
        </div>

        <div className="ops-form__row ops-form__row--narrow">
          <Field
            label="Days worked"
            htmlFor="quick-day-days"
            hint="Log a whole week in one go: choose any date in the week and enter 6."
          >
            <input
              id="quick-day-days"
              className="ops-input"
              type="number"
              inputMode="decimal"
              min="0.5"
              step="0.5"
              value={days}
              onChange={(event) => setDays(event.target.value)}
              required
            />
          </Field>
          <Field label="Notes (optional)" htmlFor="quick-day-notes">
            <input
              id="quick-day-notes"
              className="ops-input"
              type="text"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="e.g. Covered Ngezi branch for Debra"
            />
          </Field>
        </div>

        <div className="ops-form__actions ops-form__actions--sticky">
          <Button type="submit" icon="check">
            Save days worked
          </Button>
          {error ? (
            <span className="ops-form__error" role="alert">
              {error}
            </span>
          ) : success ? (
            <span className="ops-form__saved" role="status">
              {success}
            </span>
          ) : (
            <span className="ops-form__hint">
              Feeds the base fee and the transport allowance for non-base outlets.
            </span>
          )}
        </div>
      </form>
  );
}

function RecentStrip() {
  const { state } = useOps();
  const latest = [];

  for (const sale of state.sales || []) {
    latest.push({
      key: `s-${sale.id}`,
      date: sale.date,
      icon: "sales",
      text: `${formatWhole(sale.items?.reduce((sum, item) => sum + Number(item.cases || 0), 0) || 0)} cases sold`,
    });
  }
  for (const delivery of state.deliveries || []) {
    latest.push({
      key: `d-${delivery.id}`,
      date: delivery.date,
      icon: "deliveries",
      text: `${formatWhole(delivery.items?.reduce((sum, item) => sum + Number(item.cases || 0), 0) || 0)} cases delivered`,
    });
  }
  for (const day of state.attendance || []) {
    latest.push({
      key: `a-${day.id}`,
      date: day.date,
      icon: "clock",
      text: `${day.days ?? 1} day${Number(day.days ?? 1) === 1 ? "" : "s"} worked`,
    });
  }

  latest.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  if (!latest.length) return null;

  return (
    <Card title="Latest entries" subtitle="The last notes added to the tracker">
      <ul className="ops-mini-activity">
        {latest.slice(0, 4).map((entry) => (
          <li key={entry.key}>
            <span className="ops-mini-activity__icon">
              <Icon name={entry.icon} size={16} />
            </span>
            <span>{entry.text}</span>
            <time dateTime={entry.date}>{formatDate(entry.date, { year: false })}</time>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function QuickEntryPage() {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get("type");
  const initialTab = ["sale", "delivery", "day"].includes(requested) ? requested : "sale";
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    const next = searchParams.get("type");
    if (["sale", "delivery", "day"].includes(next)) setTab(next);
  }, [searchParams]);

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Quick entry"
        title="Record it while it is fresh"
        description="Pick the kind of entry, fill in the few fields, and save. The dashboards update straight away."
      />

      <SegmentedTabs
        label="Entry type"
        options={TAB_OPTIONS}
        value={tab}
        onChange={setTab}
      />

      <div className="ops-entry-grid">
        <Card className="ops-entry-card">
          {tab === "sale" ? <SaleQuickForm /> : null}
          {tab === "delivery" ? <DeliveryQuickForm /> : null}
          {tab === "day" ? <DayWorkedQuickForm /> : null}
        </Card>

        <div className="ops-entry-side">
          <Card title="What happens next?">
            <ul className="ops-help-list">
              <li>
                <Icon name="sales" size={18} />
                <span>
                  <strong>Sales</strong> reduce stock, count toward the weekly target and can earn
                  commission.
                </span>
              </li>
              <li>
                <Icon name="deliveries" size={18} />
                <span>
                  <strong>Deliveries</strong> add stock and record the date cases landed at the outlet.
                </span>
              </li>
              <li>
                <Icon name="clock" size={18} />
                <span>
                  <strong>Days worked</strong> produce the base fee and any transport allowance.
                </span>
              </li>
            </ul>
            <p className="ops-card__note">
              You can edit or delete any entry later from the Sales, Deliveries and Pay &amp; costs
              pages. <Link to="/ops/settings">Rates and targets live in Settings.</Link>
            </p>
          </Card>

          <RecentStrip />
        </div>
      </div>
    </>
  );
}
