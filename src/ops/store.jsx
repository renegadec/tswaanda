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

export function OpsProvider({ children }) {
  const [state, setState] = useState(null);
  const [mode, setMode] = useState("loading");
  const [rev, setRev] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(null);

  const stateRef = useRef(null);
  const revRef = useRef(0);
  const modeRef = useRef("loading");
  const conflictRef = useRef(null);
  const queueRef = useRef(Promise.resolve());

  useEffect(() => {
    let cancelled = false;

    async function initialise() {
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
          /* A full or blocked storage area should not stop the tracker. */
        }
      } catch {
        if (cancelled) return;
        let local = null;
        try {
          const raw = window.localStorage.getItem(LOCAL_KEY);
          if (raw) local = JSON.parse(raw);
        } catch {
          local = null;
        }
        const next = local ? normaliseState(local) : createDefaultState();
        stateRef.current = next;
        modeRef.current = "local";
        setState(next);
        setMode("local");
        setSavedAt(local ? new Date() : null);
      }
    }

    initialise();
    return () => {
      cancelled = true;
    };
  }, []);

  const enqueueServerSave = useCallback((next) => {
    queueRef.current = queueRef.current.then(async () => {
      if (conflictRef.current) return;
      setSaving(true);
      try {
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
          "Couldn't reach the tracker server. Your changes are kept in this browser; try saving again when the server is back."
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
        /* keep going even when the browser storage is unavailable */
      }

      if (modeRef.current === "server") {
        enqueueServerSave(next);
      } else {
        setSavedAt(new Date());
        setError("");
      }
    },
    [enqueueServerSave]
  );

  const reloadFromServer = useCallback(async () => {
    try {
      const remote = await readFromServer();
      stateRef.current = remote.state;
      revRef.current = remote.rev;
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

  const value = useMemo(
    () => ({
      state,
      mode,
      rev,
      saving,
      savedAt,
      error,
      conflict,
      update,
      reloadFromServer,
    }),
    [state, mode, rev, saving, savedAt, error, conflict, update, reloadFromServer]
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
