import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { PERIOD_OPTIONS } from "./analytics.js";

const ICONS = {
  overview: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  sales: (
    <>
      <path d="M5 3h14v18l-2.333-1.5L14.333 21 12 19.5 9.667 21 7.333 19.5 5 21V3Z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  deliveries: (
    <>
      <path d="M2.5 6.5h11v9h-11z" />
      <path d="M13.5 10h3.5l3.5 3.2V15.5h-7z" />
      <circle cx="6.5" cy="17.5" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </>
  ),
  pay: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M16 13.5h2.5" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-5M12 16V8M16 16v-3M20 16V5" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6h9M15 6h5M4 12h4M11 12h9M4 18h12M18 18h2" />
      <circle cx="14" cy="6" r="2" />
      <circle cx="9.5" cy="12" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  download: <path d="M12 3v12M7 11l5 5 5-5M4 20h16" />,
  upload: <path d="M12 15V3M7 7l5-5 5 5M4 20h16" />,
  edit: (
    <>
      <path d="M4 20h4l11-11-4-4L4 16v4Z" />
      <path d="m13.5 5.5 4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  warning: (
    <>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 10v4.5M12 17.5v.2" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  spark: (
    <path d="M12 2c.6 5.6 4.4 9.4 10 10-5.6.6-9.4 4.4-10 10-.6-5.6-4.4-9.4-10-10 5.6-.6 9.4-4.4 10-10Z" />
  ),
  refresh: <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  box: (
    <>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z" />
      <path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-4 3-6 6.5-6s5.7 2 6.5 6" />
      <path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.2c2 .8 3.2 2.7 3.7 5.8" />
    </>
  ),
};

export function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || ICONS.overview}
    </svg>
  );
}

export function cx(...values) {
  return values.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  children,
  className = "",
  type = "button",
  ...rest
}) {
  return (
    <button
      type={type}
      className={cx("ops-btn", `ops-btn--${variant}`, `ops-btn--${size}`, className)}
      {...rest}
    >
      {icon ? <Icon name={icon} size={18} /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} size={18} /> : null}
    </button>
  );
}

export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="ops-pagehead">
      <div>
        {eyebrow ? <p className="ops-eyebrow">{eyebrow}</p> : null}
        <h1 className="ops-h1">{title}</h1>
        {description ? <p className="ops-pagehead__desc">{description}</p> : null}
      </div>
      {children ? <div className="ops-pagehead__actions">{children}</div> : null}
    </header>
  );
}

export function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={cx("ops-card", className)}>
      {title || action ? (
        <div className="ops-card__head">
          <div>
            {title ? <h2 className="ops-card__title">{title}</h2> : null}
            {subtitle ? <p className="ops-card__subtitle">{subtitle}</p> : null}
          </div>
          {action ? <div className="ops-card__action">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Field({ label, hint, error, children, htmlFor, className = "" }) {
  return (
    <div className={cx("ops-field", className)}>
      {label ? (
        <label className="ops-field__label" htmlFor={htmlFor}>
          {label}
        </label>
      ) : null}
      {children}
      {hint ? <p className="ops-field__hint">{hint}</p> : null}
      {error ? <p className="ops-field__error">{error}</p> : null}
    </div>
  );
}

export function StatCard({ label, value, helper, icon, tone = "green", delta }) {
  return (
    <article className={cx("ops-stat", `ops-stat--${tone}`)}>
      <div className="ops-stat__top">
        <span className="ops-stat__label">{label}</span>
        {icon ? (
          <span className="ops-stat__icon">
            <Icon name={icon} size={20} />
          </span>
        ) : null}
      </div>
      <div className="ops-stat__value">{value}</div>
      <div className="ops-stat__foot">
        {helper ? <span className="ops-stat__helper">{helper}</span> : null}
        {delta ? <span className={cx("ops-stat__delta", delta.tone)}>{delta.text}</span> : null}
      </div>
    </article>
  );
}

export function Badge({ tone = "neutral", children }) {
  return <span className={cx("ops-badge", `ops-badge--${tone}`)}>{children}</span>;
}

export function Notice({ tone = "info", icon = "warning", children, className = "" }) {
  return (
    <div className={cx("ops-notice", `ops-notice--${tone}`, className)} role="status">
      <Icon name={icon} size={18} />
      <div className="ops-notice__body">{children}</div>
    </div>
  );
}

/** A short-lived save confirmation that stays visible wherever the page is scrolled. */
export function Toast({ message, onDismiss, duration = 5000, tone = "success" }) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => dismissRef.current?.(), duration);
    return () => window.clearTimeout(timer);
  }, [message, duration]);

  if (!message) return null;

  return (
    <div
      className={cx("ops-toast", tone === "error" && "ops-toast--error")}
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      <span className="ops-toast__icon">
        <Icon name={tone === "error" ? "warning" : "check"} size={18} />
      </span>
      <span className="ops-toast__message">{message}</span>
      <button
        type="button"
        className="ops-toast__close"
        aria-label="Dismiss message"
        onClick={() => dismissRef.current?.()}
      >
        <Icon name="close" size={17} />
      </button>
    </div>
  );
}

export function EmptyState({ icon = "box", title, children, action }) {
  return (
    <div className="ops-empty">
      <span className="ops-empty__icon">
        <Icon name={icon} size={26} />
      </span>
      <h3 className="ops-empty__title">{title}</h3>
      {children ? <div className="ops-empty__body">{children}</div> : null}
      {action ? <div className="ops-empty__action">{action}</div> : null}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, size = "md" }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="ops-modal-root">
      <div className="ops-modal__backdrop" onClick={(event) => event.target === event.currentTarget && onClose?.()} />
      <div
        className={cx("ops-modal", `ops-modal--${size}`)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="ops-modal__head">
          <div>
            <h2 id={titleId} className="ops-modal__title">
              {title}
            </h2>
            {subtitle ? <p className="ops-modal__subtitle">{subtitle}</p> : null}
          </div>
          <button type="button" className="ops-iconbtn" onClick={onClose} aria-label="Close dialog">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="ops-modal__body">{children}</div>
        {footer ? <div className="ops-modal__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({
  open,
  title = "Are you sure?",
  children,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onClose,
  danger = true,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="ops-confirm">{children}</div>
    </Modal>
  );
}

export function SegmentedTabs({ options, value, onChange, label }) {
  return (
    <div className="ops-tabs" role="tablist" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={cx("ops-tab", value === option.value && "is-active")}
          onClick={() => onChange(option.value)}
        >
          {option.icon ? <Icon name={option.icon} size={17} /> : null}
          {option.label}
          {option.badge !== undefined ? <span className="ops-tab__badge">{option.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function PeriodFilter({ period, onPeriodChange, custom, onCustomChange, idPrefix = "period" }) {
  return (
    <div className="ops-period">
      <label className="ops-period__label" htmlFor={`${idPrefix}-period`}>
        Period
      </label>
      <select
        id={`${idPrefix}-period`}
        className="ops-input ops-period__select"
        value={period}
        onChange={(event) => onPeriodChange(event.target.value)}
      >
        {PERIOD_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {period === "custom" ? (
        <div className="ops-period__custom">
          <label className="ops-sr-only" htmlFor={`${idPrefix}-from`}>
            From date
          </label>
          <input
            id={`${idPrefix}-from`}
            type="date"
            className="ops-input"
            value={custom?.from || ""}
            onChange={(event) => onCustomChange({ ...custom, from: event.target.value })}
          />
          <span>to</span>
          <label className="ops-sr-only" htmlFor={`${idPrefix}-to`}>
            To date
          </label>
          <input
            id={`${idPrefix}-to`}
            type="date"
            className="ops-input"
            value={custom?.to || ""}
            onChange={(event) => onCustomChange({ ...custom, to: event.target.value })}
          />
        </div>
      ) : null}
    </div>
  );
}

export function TableWrap({ children }) {
  return <div className="ops-table-wrap">{children}</div>;
}
