import { useEffect, useRef, useState } from "react";
import { todayISO } from "../analytics.js";
import { normaliseState } from "../defaultState.js";
import { newId } from "../format.js";
import { useOps } from "../store.jsx";
import {
  Button,
  Card,
  ConfirmDialog,
  Field,
  Modal,
  Notice,
  PageHeader,
  TableWrap,
  Toast,
} from "../ui.jsx";

const RATE_FIELDS = [
  {
    key: "pricePerCase",
    label: "Wholesale value per case (USD)",
    hint: "Used to show the value of sales and deliveries. Default $8.25.",
    step: "0.01",
  },
  {
    key: "weeklyTarget",
    label: "Default weekly target per outlet (cases)",
    hint: "Used for every outlet-week unless the outlet has its own target.",
    step: "1",
  },
  {
    key: "daysPerWeek",
    label: "Contracted service days per week",
    hint: "Reference only — the current arrangement is 6 Gain working days.",
    step: "1",
  },
  {
    key: "dailyFee",
    label: "Merchandiser base fee per day (USD)",
    hint: "Paid for each day logged. Default $12.",
    step: "0.01",
  },
  {
    key: "commissionPerCase",
    label: "Commission per case above target (USD)",
    hint: "Applied to each outlet's weekly excess. Default $0.40.",
    step: "0.01",
  },
  {
    key: "commissionCap",
    label: "Commission cap per merchandiser-week (USD)",
    hint: "Default $20 per week per merchandiser.",
    step: "0.01",
  },
  {
    key: "transportPerDay",
    label: "Transport per day away from base outlet (USD)",
    hint: "Only for days logged at a non-base outlet. Default $3.",
    step: "0.01",
  },
  {
    key: "transportCap",
    label: "Transport cap per merchandiser-week (USD)",
    hint: "Default $15 per week.",
    step: "0.01",
  },
  {
    key: "airtimePerMonth",
    label: "Airtime / data per active merchandiser-month (USD)",
    hint: "Default $10 per month.",
    step: "0.01",
  },
  {
    key: "coordinationFeePerWeek",
    label: "Coordination fee per active merchandiser-week (USD)",
    hint: "The billing proposal to Naturday was $25 per week.",
    step: "0.01",
  },
  {
    key: "lowStockDays",
    label: "Low-stock alert threshold (days of cover)",
    hint: "Flags a flavour at or below this cover. Default 7 days.",
    step: "0.1",
  },
];

function settingsToDraft(settings) {
  return Object.fromEntries(
    RATE_FIELDS.map((field) => [field.key, String(settings?.[field.key] ?? field.default ?? "")])
  );
}

function ActiveCheck({ checked, onChange, children }) {
  return (
    <label className="ops-check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

function MerchandiserModal({ open, record, onClose, onSaved }) {
  const { state, update } = useOps();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [baseOutletId, setBaseOutletId] = useState("");
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(record?.name || "");
    setPhone(record?.phone || "");
    setBaseOutletId(record?.baseOutletId || "");
    setActive(record ? record.active !== false : true);
    setError("");
  }, [open, record]);

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return setError("Give the merchandiser a name.");
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      baseOutletId: baseOutletId || "",
      active,
    };

    if (record) {
      update((prev) => ({
        ...prev,
        merchandisers: prev.merchandisers.map((item) =>
          item.id === record.id ? { ...item, ...payload } : item
        ),
      }));
    } else {
      update((prev) => ({
        ...prev,
        merchandisers: [...prev.merchandisers, { id: newId("merch"), ...payload }],
      }));
    }

    onSaved?.();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={record ? "Edit merchandiser" : "Add a merchandiser"}
      subtitle="A merchandiser can be archived without deleting their history."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-merch-modal-form">
            {record ? "Save changes" : "Add merchandiser"}
          </Button>
        </>
      }
    >
      <form id="ops-merch-modal-form" className="ops-form" onSubmit={submit}>
        <Field label="Name" htmlFor="ops-merch-name">
          <input
            id="ops-merch-name"
            className="ops-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </Field>
        <div className="ops-form__row">
          <Field label="Phone (optional)" htmlFor="ops-merch-phone">
            <input
              id="ops-merch-phone"
              className="ops-input"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+263…"
            />
          </Field>
          <Field
            label="Base outlet (optional)"
            htmlFor="ops-merch-base"
            hint="Days at other outlets can attract the transport allowance."
          >
            <select
              id="ops-merch-base"
              className="ops-input"
              value={baseOutletId}
              onChange={(event) => setBaseOutletId(event.target.value)}
            >
              <option value="">No base outlet</option>
              {(state.outlets || []).map((outlet) => (
                <option key={outlet.id} value={outlet.id}>
                  {outlet.name}
                  {outlet.active === false ? " (archived)" : ""}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <ActiveCheck checked={active} onChange={setActive}>
          Active — show this merchandiser in new entries
        </ActiveCheck>
        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

function OutletModal({ open, record, onClose, onSaved }) {
  const { state, update } = useOps();
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(record?.name || "");
    setTarget(record?.weeklyTarget === null || record?.weeklyTarget === undefined ? "" : String(record.weeklyTarget));
    setActive(record ? record.active !== false : true);
    setError("");
  }, [open, record]);

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return setError("Give the outlet a name.");
    let weeklyTarget = null;
    if (target.trim() !== "") {
      const numeric = Number(target);
      if (!Number.isFinite(numeric) || numeric < 0) {
        return setError("Weekly target must be a positive number, or left blank to use the default.");
      }
      weeklyTarget = numeric;
    }

    const payload = { name: name.trim(), weeklyTarget, active };

    if (record) {
      update((prev) => ({
        ...prev,
        outlets: prev.outlets.map((item) => (item.id === record.id ? { ...item, ...payload } : item)),
      }));
    } else {
      update((prev) => ({
        ...prev,
        outlets: [...prev.outlets, { id: newId("outlet"), ...payload }],
      }));
    }

    onSaved?.();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={record ? "Edit outlet" : "Add an outlet"}
      subtitle="Set a weekly target here when an outlet's baseline differs from the default."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-outlet-modal-form">
            {record ? "Save changes" : "Add outlet"}
          </Button>
        </>
      }
    >
      <form id="ops-outlet-modal-form" className="ops-form" onSubmit={submit}>
        <Field label="Outlet name" htmlFor="ops-outlet-name">
          <input
            id="ops-outlet-name"
            className="ops-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </Field>
        <Field
          label="Weekly target override (cases)"
          htmlFor="ops-outlet-target"
          hint={`Leave blank to use the default of ${state.settings.weeklyTarget} cases per outlet-week.`}
        >
          <input
            id="ops-outlet-target"
            className="ops-input"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            placeholder={String(state.settings.weeklyTarget)}
          />
        </Field>
        <ActiveCheck checked={active} onChange={setActive}>
          Active — show this outlet in new entries
        </ActiveCheck>
        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

function FlavourModal({ open, record, onClose, onSaved }) {
  const { update } = useOps();
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(record?.name || "");
    setActive(record ? record.active !== false : true);
    setError("");
  }, [open, record]);

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return setError("Give the flavour a name.");
    const payload = { name: name.trim(), active };

    if (record) {
      update((prev) => ({
        ...prev,
        flavours: prev.flavours.map((item) => (item.id === record.id ? { ...item, ...payload } : item)),
      }));
    } else {
      update((prev) => ({
        ...prev,
        flavours: [...prev.flavours, { id: newId("flavour"), ...payload }],
      }));
    }

    onSaved?.();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={record ? "Edit flavour" : "Add a flavour"}
      subtitle="Each flavour keeps its own delivery, sales and stock history."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ops-flavour-modal-form">
            {record ? "Save changes" : "Add flavour"}
          </Button>
        </>
      }
    >
      <form id="ops-flavour-modal-form" className="ops-form" onSubmit={submit}>
        <Field label="Flavour name" htmlFor="ops-flavour-name">
          <input
            id="ops-flavour-name"
            className="ops-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </Field>
        <ActiveCheck checked={active} onChange={setActive}>
          Active — show this flavour in new entries
        </ActiveCheck>
        {error ? (
          <p className="ops-form__error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

export default function SettingsPage() {
  const {
    state,
    mode,
    update,
    saving,
    error: saveError,
    user,
    signOut,
    exporting,
    exportExcel,
  } = useOps();
  const [draft, setDraft] = useState(() => settingsToDraft(state.settings));
  const [settingsError, setSettingsError] = useState("");
  const [flash, setFlash] = useState("");
  const [modal, setModal] = useState({ kind: null, record: null });
  const [pendingImport, setPendingImport] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);
  const fileRef = useRef(null);
  const [importError, setImportError] = useState("");

  function setField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function saveSettings(event) {
    event.preventDefault();
    setSettingsError("");
    setFlash("");
    const parsed = {};

    for (const field of RATE_FIELDS) {
      const raw = draft[field.key];
      const numeric = Number(raw);
      if (raw === "" || !Number.isFinite(numeric) || numeric < 0) {
        setSettingsError(`${field.label} must be a number at or above zero.`);
        return;
      }
      parsed[field.key] = numeric;
    }

    if (parsed.daysPerWeek < 1 || parsed.daysPerWeek > 7) {
      setSettingsError("Contracted service days per week should be between 1 and 7.");
      return;
    }

    update((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...parsed },
    }));
    setFlash("Rates and targets saved. The dashboard has recalculated.");
  }

  function applyImport() {
    if (!pendingImport) return;
    const imported = normaliseState(pendingImport);
    update(() => imported);
    setDraft(settingsToDraft(imported.settings));
    setPendingImport(null);
    setFlash("Backup restored. Everything has been recalculated.");
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImportError("");
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object") throw new Error("not an object");
      setPendingImport(parsed);
    } catch {
      setImportError("That file is not a valid Tswaanda ops backup. Nothing was changed.");
    }
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `Tswaanda-Naturday-Ops-${todayISO()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function clearAllRecords() {
    update((prev) => ({
      ...prev,
      sales: [],
      deliveries: [],
      attendance: [],
      returns: [],
      expenses: [],
    }));
    setClearOpen(false);
    setFlash("All records cleared. Settings, outlets, flavours and merchandisers were kept.");
  }

  const importedPreview = pendingImport
    ? `${pendingImport.sales?.length || 0} sales, ${pendingImport.deliveries?.length || 0} deliveries, ${
        pendingImport.attendance?.length || 0
      } day entries, ${pendingImport.returns?.length || 0} returns and ${
        pendingImport.expenses?.length || 0
      } cost lines.`
    : "";

  return (
    <>
      <PageHeader
        eyebrow="Naturday · Settings"
        title="Settings"
        description="The commercial terms, the lists behind the dropdowns, and your data backups. Every calculation uses the values here."
      />

      <Toast message={flash} onDismiss={() => setFlash("")} />
      {saveError ? (
        <Notice tone="error" className="ops-content__notice">
          {saveError}
        </Notice>
      ) : null}

      {mode === "local" ? (
        <Notice tone="info" icon="warning" className="ops-content__notice">
          You are in browser-only mode. Everything is saved in this browser, but other devices
          cannot see it and Excel export is unavailable. To use shared local-server storage, run{" "}
          <code>npm run ops</code> in the project folder and open{" "}
          <code>http://localhost:4310/ops</code>.
        </Notice>
      ) : null}

      {mode === "supabase" ? (
        <Notice tone="success" icon="check" className="ops-content__notice">
          Cloud sync is active — signed in as <strong>{user?.email || "your account"}</strong>.
          Everyone who signs in to this tracker sees the same records.
        </Notice>
      ) : null}

      <Card
        title="Rates, targets & allowances"
        subtitle="These are the numbers behind every calculated metric. Change them when the terms change."
      >
        <form className="ops-form" onSubmit={saveSettings}>
          <div className="ops-settings-grid">
            {RATE_FIELDS.map((field) => (
              <Field key={field.key} label={field.label} hint={field.hint} htmlFor={`setting-${field.key}`}>
                <input
                  id={`setting-${field.key}`}
                  className="ops-input"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step={field.step}
                  value={draft[field.key] ?? ""}
                  onChange={(event) => setField(field.key, event.target.value)}
                  required
                />
              </Field>
            ))}
          </div>

          <div className="ops-form__actions ops-form__actions--sticky">
            <Button type="submit" icon="check" disabled={saving}>
              Save rates
            </Button>
            {settingsError ? (
              <span className="ops-form__error" role="alert">
                {settingsError}
              </span>
            ) : (
              <span className="ops-form__hint">
                The starting values mirror the Naturday chat: $12/day, $0.40/case over target capped
                at $20/week, $3/day transport capped at $15/week, $10/month airtime and a $25/week
                coordination fee.
              </span>
            )}
          </div>
        </form>
      </Card>

      <div className="ops-grid ops-grid--settings">
        <Card
          title="Merchandisers"
          subtitle="People entering sales and earning the merchandiser fees"
          action={
            <Button
              size="sm"
              variant="outline"
              icon="plus"
              onClick={() => setModal({ kind: "merchandiser", record: null })}
            >
              Add
            </Button>
          }
        >
          <TableWrap>
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Base outlet</th>
                  <th>Status</th>
                  <th>
                    <span className="ops-sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(state.merchandisers || []).map((item) => (
                  <tr key={item.id}>
                    <td className="ops-table__strong">{item.name}</td>
                    <td>{item.phone || "—"}</td>
                    <td>
                      {(state.outlets || []).find((outlet) => outlet.id === item.baseOutletId)?.name ||
                        "—"}
                    </td>
                    <td>{item.active === false ? "Archived" : "Active"}</td>
                    <td>
                      <button
                        type="button"
                        className="ops-iconbtn"
                        title="Edit merchandiser"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => setModal({ kind: "merchandiser", record: item })}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 20h4l11-11-4-4L4 16v4Z" />
                          <path d="m13.5 5.5 4 4" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Card>

        <Card
          title="Outlets"
          subtitle="Where product is delivered and sold. Each can carry its own weekly target."
          action={
            <Button
              size="sm"
              variant="outline"
              icon="plus"
              onClick={() => setModal({ kind: "outlet", record: null })}
            >
              Add
            </Button>
          }
        >
          <TableWrap>
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Outlet</th>
                  <th className="ops-table__num">Weekly target</th>
                  <th>Status</th>
                  <th>
                    <span className="ops-sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(state.outlets || []).map((item) => (
                  <tr key={item.id}>
                    <td className="ops-table__strong">{item.name}</td>
                    <td className="ops-table__num">
                      {item.weeklyTarget === null || item.weeklyTarget === undefined
                        ? `Default (${state.settings.weeklyTarget})`
                        : `${item.weeklyTarget} cases`}
                    </td>
                    <td>{item.active === false ? "Archived" : "Active"}</td>
                    <td>
                      <button
                        type="button"
                        className="ops-iconbtn"
                        title="Edit outlet"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => setModal({ kind: "outlet", record: item })}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 20h4l11-11-4-4L4 16v4Z" />
                          <path d="m13.5 5.5 4 4" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Card>
      </div>

      <Card
        title="Flavours"
        subtitle="The options in the Cases by flavour grid"
        action={
          <Button
            size="sm"
            variant="outline"
            icon="plus"
            onClick={() => setModal({ kind: "flavour", record: null })}
          >
            Add
          </Button>
        }
      >
        <TableWrap>
          <table className="ops-table">
            <thead>
              <tr>
                <th>Flavour</th>
                <th>Status</th>
                <th>
                  <span className="ops-sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {(state.flavours || []).map((item) => (
                <tr key={item.id}>
                  <td className="ops-table__strong">{item.name}</td>
                  <td>{item.active === false ? "Archived" : "Active"}</td>
                  <td>
                    <button
                      type="button"
                      className="ops-iconbtn"
                      title="Edit flavour"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => setModal({ kind: "flavour", record: item })}
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 20h4l11-11-4-4L4 16v4Z" />
                        <path d="m13.5 5.5 4 4" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      <Card
        title="Data & backups"
        subtitle={
          mode === "supabase"
            ? "Your records are shared securely in Supabase. Every signed-in device sees the same data."
            : "Your records live outside the public website: in the local tracker file, or in this browser if the server is not running."
        }
      >
        {mode === "supabase" ? (
          <div className="ops-account">
            <div>
              <p className="ops-eyebrow">Cloud account</p>
              <strong className="ops-account__email">{user?.email || "Signed in"}</strong>
            </div>
            <Button variant="outline" size="sm" onClick={signOut}>
              Sign out
            </Button>
          </div>
        ) : null}

        <div className="ops-backup-actions">
          {mode === "server" || mode === "supabase" ? (
            <Button
              variant="primary"
              size="md"
              icon="download"
              onClick={exportExcel}
              disabled={exporting}
            >
              {exporting ? "Building workbook…" : "Download Excel workbook"}
            </Button>
          ) : null}
          <Button variant="outline" icon="download" onClick={downloadJson}>
            Download JSON backup
          </Button>
          <Button variant="outline" icon="upload" onClick={() => fileRef.current?.click()}>
            Restore from backup
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="ops-sr-only"
            onChange={handleImportFile}
            aria-label="Choose a JSON backup file"
          />
          <Button variant="danger" icon="trash" onClick={() => setClearOpen(true)}>
            Clear all records
          </Button>
        </div>

        {importError ? (
          <p className="ops-form__error" role="alert">
            {importError}
          </p>
        ) : null}

        <p className="ops-card__note">
          The Excel workbook is generated from the current records: a summary, weekly performance,
          sales, deliveries, attendance, returns and the main breakdowns. A JSON backup is the
          portable copy that you can restore later. Importing a backup replaces everything.
        </p>
      </Card>

      <p className="ops-footnote">
        This is a working operations tool, not legal, tax or accounting advice. The allowance and
        commission settings follow the Naturday arrangement discussed in your chat — adjust them
        here whenever the commercial terms change.
      </p>

      <MerchandiserModal
        open={modal.kind === "merchandiser"}
        record={modal.record}
        onClose={() => setModal({ kind: null, record: null })}
        onSaved={() => setFlash("Merchandiser list updated.")}
      />
      <OutletModal
        open={modal.kind === "outlet"}
        record={modal.record}
        onClose={() => setModal({ kind: null, record: null })}
        onSaved={() => setFlash("Outlet list updated.")}
      />
      <FlavourModal
        open={modal.kind === "flavour"}
        record={modal.record}
        onClose={() => setModal({ kind: null, record: null })}
        onSaved={() => setFlash("Flavour list updated.")}
      />

      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Restore this backup?"
        confirmLabel="Replace with backup"
        onClose={() => setPendingImport(null)}
        onConfirm={applyImport}
        danger={false}
      >
        <p>The backup contains: {importedPreview}</p>
        <p>This replaces all current records, lists and settings. It cannot be undone.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={clearOpen}
        title="Clear all records?"
        confirmLabel="Yes, clear all records"
        onClose={() => setClearOpen(false)}
        onConfirm={clearAllRecords}
      >
        <p>
          This permanently removes all sales, deliveries, days worked, returns and promotion costs.
          Your settings, outlets, flavours and merchandisers stay.
        </p>
        <p>Download a JSON backup first if you might need the history later.</p>
      </ConfirmDialog>
    </>
  );
}
