import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createDefaultState, normaliseState } from "./defaultState.js";
import {
  isSupabaseConfigured,
  loadSupabaseState,
  saveSupabaseState,
  supabase,
  supabaseSetupMessage,
} from "./supabase.js";

const OpsContext = createContext(null);
const LOCAL_KEY = "tswaanda.ops.state.v1";

async function readFromServer() {
  const response = await fetch("/api/ops/state", {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const type = response.headers.get("content-type") || "";
  if (!response.ok || !type.includes("json")) {
    throw new Error("No local tracker API");
  }
  const payload = await response.json();
  return { rev: Number(payload.rev) || 0, state: normaliseState(payload.state) };
}

function readLocalSnapshot() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearCloudState(settle) {
  settle.stateRef.current = null;
  settle.revRef.current = 0;
  settle.modeRef.current = "auth";
  settle.conflictRef.current = null;
  settle.setState(null);
  settle.setRev(0);
  settle.setUser(null);
  settle.setMode("auth");
  settle.setSavedAt(null);
  settle.setConflict(null);
  settle.setError("");
  settle.setAuthError("");
  settle.setSaving(false);
}

export function OpsProvider({ children }) {
  const [state, setState] = useState(null);
  const [mode, setMode] = useState("loading");
  const [rev, setRev] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(null);
  const [user, setUser] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const stateRef = useRef(null);
  const revRef = useRef(0);
  const modeRef = useRef("loading");
  const conflictRef = useRef(null);
  const queueRef = useRef(Promise.resolve());

  useEffect(() => {
    let cancelled = false;

    if (isSupabaseConfigured) {
      async function connect(session) {
        if (cancelled) return;
        if (!session) {
          setUser(null);
          setState(null);
          setMode("auth");
          return;
        }

        setUser(session.user);

        try {
          const remote = await loadSupabaseState();
          if (cancelled) return;

          stateRef.current = remote.state;
          revRef.current = remote.rev;
          modeRef.current = "supabase";
          conflictRef.current = null;
          setState(remote.state);
          setRev(remote.rev);
          setMode("supabase");
          setSavedAt(new Date());
          setConflict(null);
          setError("");
          setAuthError("");
          try {
            window.localStorage.setItem(LOCAL_KEY, JSON.stringify(remote.state));
          } catch {
            /* A full or blocked storage area should not stop the tracker. */
          }
        } catch (err) {
          if (cancelled) return;
          modeRef.current = "cloud-error";
          setMode("cloud-error");
          setError(supabaseSetupMessage(err));
        }
      }

      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (cancelled) return;

        if (event === "SIGNED_OUT") {
          clearCloudState({
            stateRef,
            revRef,
            modeRef,
            conflictRef,
            setState,
            setRev,
            setUser,
            setMode,
            setSavedAt,
            setConflict,
            setError,
            setAuthError,
            setSaving,
          });
          return;
        }

        if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
          if (session) {
            // Leave the auth callback before querying the table so Supabase's
            // auth client is not held open by a nested database request.
            window.setTimeout(() => {
              if (!cancelled) connect(session);
            }, 0);
          } else {
            setUser(null);
            setState(null);
            setMode("auth");
          }
        }
      });

      return () => {
        cancelled = true;
        data.subscription.unsubscribe();
      };
    }

    async function initialiseLocal() {
      try {
        const remote = await readFromServer();
        if (cancelled) return;
        stateRef.current = remote.state;
        revRef.current = remote.rev;
        modeRef.current = "server";
        setState(remote.state);
        setRev(remote.rev);
        setMode("server");
        setSavedAt(new Date());
        try {
          window.localStorage.setItem(LOCAL_KEY, JSON.stringify(remote.state));
        } catch {
          /* ignore */
        }
      } catch {
        if (cancelled) return;
        const local = readLocalSnapshot();
        const next = local ? normaliseState(local) : createDefaultState();
        stateRef.current = next;
        modeRef.current = "local";
        setState(next);
        setMode("local");
        setSavedAt(local ? new Date() : null);
      }
    }

    initialiseLocal();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!supabase) {
      return { error: "Supabase sign-in is not configured." };
    }

    setAuthBusy(true);
    setAuthError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setAuthBusy(false);

    if (signInError) {
      const message = supabaseSetupMessage(signInError);
      setAuthError(message);
      return { error: message };
    }

    // The SIGNED_IN auth event opens the shared state.
    setMode("loading");
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
    } catch {
      /* sign out locally even if the network call fails */
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        /* fall through to the reset below */
      }
    }

    clearCloudState({
      stateRef,
      revRef,
      modeRef,
      conflictRef,
      setState,
      setRev,
      setUser,
      setMode,
      setSavedAt,
      setConflict,
      setError,
      setAuthError,
      setSaving,
    });
    queueRef.current = Promise.resolve();

    try {
      window.localStorage.removeItem(LOCAL_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const enqueueServerSave = useCallback((next) => {
    queueRef.current = queueRef.current.then(async () => {
      if (conflictRef.current) return;
      const targetMode = modeRef.current;
      if (targetMode !== "server" && targetMode !== "supabase") return;
      setSaving(true);

      try {
        if (targetMode === "supabase") {
          const result = await saveSupabaseState(next, revRef.current);
          if (result.conflict) {
            const payload = {
              error: "stale",
              rev: revRef.current,
              message:
                "This tracker was updated on another device. Reload the latest data before saving.",
            };
            conflictRef.current = payload;
            setConflict(payload);
            return;
          }

          revRef.current = result.rev;
          setRev(result.rev);
          setSavedAt(new Date());
          setError("");
          return;
        }

        const response = await fetch("/api/ops/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ state: next, rev: revRef.current }),
        });

        if (response.status === 409) {
          const payload = await response.json().catch(() => ({}));
          conflictRef.current = payload;
          setConflict(payload);
          setSaving(false);
          return;
        }

        if (!response.ok) {
          throw new Error(`The tracker server returned ${response.status}.`);
        }

        const payload = await response.json();
        revRef.current = Number(payload.rev) || revRef.current + 1;
        setRev(revRef.current);
        setSavedAt(new Date());
        setError("");
      } catch (err) {
        setError(
          targetMode === "supabase"
            ? "Couldn't save to Supabase. Your changes are kept in this browser — refresh and try again."
            : "Couldn't reach the tracker server. Your changes are kept in this browser; try saving again when the server is back."
        );
      } finally {
        setSaving(false);
      }
    });
  }, []);

  const update = useCallback(
    (updater) => {
      const current = stateRef.current;
      if (!current) return;

      const proposed = typeof updater === "function" ? updater(current) : updater;
      if (!proposed) return;
      const next = normaliseState({
        ...proposed,
        updatedAt: new Date().toISOString(),
      });

      stateRef.current = next;
      setState(next);

      try {
        window.localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      } catch {
        /* keep going even when browser storage is unavailable */
      }

      if (modeRef.current === "server" || modeRef.current === "supabase") {
        enqueueServerSave(next);
      } else {
        setSavedAt(new Date());
        setError("");
      }
    },
    [enqueueServerSave]
  );

  const reloadFromServer = useCallback(async () => {
    if (modeRef.current === "supabase" || modeRef.current === "cloud-error") {
      try {
        const remote = await loadSupabaseState();
        stateRef.current = remote.state;
        revRef.current = remote.rev;
        modeRef.current = "supabase";
        conflictRef.current = null;
        setConflict(null);
        setRev(remote.rev);
        setState(remote.state);
        setMode("supabase");
        setSavedAt(new Date());
        setError("");
        setSaving(false);
        queueRef.current = Promise.resolve();
      } catch (err) {
        setError(supabaseSetupMessage(err));
        setMode("cloud-error");
      }
      return;
    }

    try {
      const remote = await readFromServer();
      stateRef.current = remote.state;
      revRef.current = remote.rev;
      conflictRef.current = null;
      setConflict(null);
      setRev(remote.rev);
      setState(remote.state);
      setMode("server");
      modeRef.current = "server";
      setSavedAt(new Date());
      setError("");
      setSaving(false);
      queueRef.current = Promise.resolve();
    } catch {
      setError("The tracker server is not reachable right now.");
    }
  }, []);

  const exportExcel = useCallback(async () => {
    if (!stateRef.current) return;

    setExporting(true);
    setExportError("");
    try {
      const response = await fetch("/api/ops/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: stateRef.current }),
      });

      if (!response.ok) {
        throw new Error(`Excel export returned ${response.status}.`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Tswaanda-Naturday-Operations-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setExportError("");
    } catch (err) {
      console.error("Excel export failed", err);
      setExportError("Couldn't download the Excel workbook. Check your connection and try again.");
    } finally {
      setExporting(false);
    }
  }, []);

  const dismissExportError = useCallback(() => setExportError(""), []);

  const value = useMemo(
    () => ({
      state,
      mode,
      rev,
      saving,
      savedAt,
      error,
      conflict,
      user,
      authBusy,
      authError,
      signIn,
      signOut,
      exporting,
      exportError,
      exportExcel,
      dismissExportError,
      update,
      reloadFromServer,
    }),
    [
      state,
      mode,
      rev,
      saving,
      savedAt,
      error,
      conflict,
      user,
      authBusy,
      authError,
      signIn,
      signOut,
      exporting,
      exportError,
      exportExcel,
      dismissExportError,
      update,
      reloadFromServer,
    ]
  );

  return <OpsContext.Provider value={value}>{children}</OpsContext.Provider>;
}

export function useOps() {
  const context = useContext(OpsContext);
  if (!context) {
    throw new Error("useOps must be used inside OpsProvider");
  }
  return context;
}

/** A tiny state helper that survives page reloads (used for the date filter). */
export function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initialValue : JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });

  const setStored = useCallback(
    (next) => {
      setValue((current) => {
        const resolved = typeof next === "function" ? next(current) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* ignore */
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, setStored];
}
