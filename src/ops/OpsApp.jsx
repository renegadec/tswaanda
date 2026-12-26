import { useEffect } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import logoLight from "../assets/tswaanda-logo-light.png";
import OpsAuthScreen from "./OpsAuthScreen.jsx";
import AnalysisPage from "./pages/AnalysisPage.jsx";
import DeliveriesPage from "./pages/DeliveriesPage.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";
import PayCostsPage from "./pages/PayCostsPage.jsx";
import QuickEntryPage from "./pages/QuickEntryPage.jsx";
import SalesPage from "./pages/SalesPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import { OpsProvider, useOps } from "./store.jsx";
import { Button, Icon, Notice, Toast, cx } from "./ui.jsx";
import "./ops.css";

const NAV = [
  { to: "/ops", label: "Overview", icon: "overview", end: true },
  { to: "/ops/entry", label: "Quick entry", icon: "plus" },
  { to: "/ops/sales", label: "Sales", icon: "sales" },
  { to: "/ops/deliveries", label: "Deliveries", icon: "deliveries" },
  { to: "/ops/pay", label: "Pay & costs", icon: "pay" },
  { to: "/ops/analysis", label: "Analysis", icon: "chart" },
  { to: "/ops/settings", label: "Settings", icon: "settings" },
];

function savedTimeLabel(savedAt) {
  if (!savedAt) return "";
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(savedAt));
}

function useDocumentMeta() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Naturday Operations · Tswaanda";

    let robots = document.head.querySelector('meta[name="robots"]');
    const added = !robots;
    let previousContent = null;
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    } else {
      previousContent = robots.getAttribute("content");
    }
    robots.setAttribute("content", "noindex, nofollow");

    return () => {
      document.title = previousTitle;
      if (added) robots.remove();
      else if (previousContent !== null) robots.setAttribute("content", previousContent);
    };
  }, []);
}

function OpsShell() {
  const {
    state,
    mode,
    saving,
    savedAt,
    error,
    conflict,
    reloadFromServer,
    user,
    signOut,
    exporting,
    exportError,
    exportExcel,
    dismissExportError,
  } = useOps();
  useDocumentMeta();

  if (!state) {
    if (mode === "auth") return <OpsAuthScreen />;

    if (mode === "cloud-error") {
      return (
        <div className="ops-auth ops-auth--solo">
          <section className="ops-auth__main">
            <div className="ops-auth__card">
              <p className="ops-eyebrow">Naturday operations</p>
              <h1 className="ops-auth__heading">Can&apos;t open the shared tracker</h1>
              <p className="ops-auth__sub">{error || "Supabase could not be reached."}</p>
              <p className="ops-auth__fine">
                If this is a new project, run the SQL in <strong>supabase/schema.sql</strong> in the
                Supabase SQL editor. Then check your user exists in Supabase → Authentication →
                Users.
              </p>
              <div className="ops-auth__actions">
                <Button onClick={reloadFromServer}>Try again</Button>
                <Button variant="quiet" onClick={signOut}>
                  Sign out
                </Button>
              </div>
            </div>
          </section>
        </div>
      );
    }

    return (
      <div className="ops-loading">
        <span className="ops-loading__spinner" aria-hidden="true" />
        <p>Opening Naturday operations…</p>
      </div>
    );
  }

  const savedLabel = saving
    ? "Saving…"
    : savedAt
      ? `Saved ${savedTimeLabel(savedAt)}`
      : mode === "local"
        ? "Browser storage"
        : "Ready";
  const syncLabel =
    mode === "supabase"
      ? "Supabase cloud sync"
      : mode === "server"
        ? "Local server sync"
        : "This browser only";
  const syncTitle =
    mode === "supabase"
      ? `Shared Supabase data${user?.email ? ` · ${user.email}` : ""}`
      : mode === "server"
        ? "Saved to your local tracker file"
        : "Saved in this browser only";

  return (
    <div className="ops-app">
      <a className="ops-skiplink" href="#ops-main">
        Skip to content
      </a>

      <aside className="ops-sidebar">
        <Link to="/ops" className="ops-brand" aria-label="Tswaanda Naturday operations — overview">
          <img className="ops-brand__logo" src={logoLight} alt="" width="1000" height="186" />
          <span className="ops-brand__product">Naturday operations</span>
        </Link>

        <nav className="ops-nav" aria-label="Naturday operations">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cx("ops-nav__link", isActive && "is-active")}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="ops-sidebar__foot">
          <div className="ops-sync" title={syncTitle}>
            <span className={cx("ops-sync__dot", saving && "is-saving", error && "is-error")} />
            <span className="ops-sync__copy">
              <span className="ops-sync__label">{savedLabel || "Ready"}</span>
              <span className="ops-sync__mode">{syncLabel}</span>
            </span>
          </div>
          <p className="ops-sidebar__note">
            Internal tool · Naturday distribution, Zimbabwe
          </p>
        </div>
      </aside>

      <div className="ops-main">
        <header className="ops-topbar">
          <div className="ops-topbar__context">
            <span>Tswaanda</span>
            <span className="ops-topbar__sep">/</span>
            <span>Naturday distribution</span>
          </div>
          <div className="ops-topbar__actions">
            {mode === "server" || mode === "supabase" ? (
              <button
                type="button"
                className="ops-btn ops-btn--outline ops-btn--sm ops-topbar__export"
                onClick={exportExcel}
                disabled={exporting}
                aria-label="Download Excel export"
              >
                <Icon name="download" size={17} />
                <span>{exporting ? "Building…" : "Excel export"}</span>
              </button>
            ) : null}
            <Link className="ops-btn ops-btn--primary ops-btn--sm" to="/ops/entry">
              <Icon name="plus" size={17} />
              <span>Quick entry</span>
            </Link>
          </div>
        </header>

        <main className="ops-content" id="ops-main">
          <Toast message={exportError} onDismiss={dismissExportError} tone="error" />
          {conflict ? (
            <Notice tone="error" className="ops-content__notice">
              <strong>This tracker was changed elsewhere.</strong> Reload the latest data before
              making more edits.
              <div className="ops-notice__actions">
                <Button size="sm" variant="primary" onClick={reloadFromServer}>
                  Reload latest data
                </Button>
              </div>
            </Notice>
          ) : null}
          {error && !conflict ? (
            <Notice tone="error" className="ops-content__notice">
              {error}
            </Notice>
          ) : null}

          <Routes>
            <Route index element={<OverviewPage />} />
            <Route path="entry" element={<QuickEntryPage />} />
            <Route path="sales" element={<SalesPage />} />
            <Route path="deliveries" element={<DeliveriesPage />} />
            <Route path="pay" element={<PayCostsPage />} />
            <Route path="analysis" element={<AnalysisPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/ops" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function OpsApp() {
  return (
    <OpsProvider>
      <OpsShell />
    </OpsProvider>
  );
}
