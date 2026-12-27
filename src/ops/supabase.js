import { createClient } from "@supabase/supabase-js";
import { createDefaultState, normaliseState } from "./defaultState.js";

const url = String(__OPS_SUPABASE_URL__ || import.meta.env.VITE_SUPABASE_URL || "")
  .trim()
  .replace(/\/+$/, "");
const anonKey = String(
  __OPS_SUPABASE_ANON_KEY__ || import.meta.env.VITE_SUPABASE_ANON_KEY || ""
).trim();

/**
 * When these two values are present at build time the tracker stores its one
 * shared state row in Supabase instead of calling the local /api/ops server.
 */
export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

const TABLE = "ops_state";
const ROW_ID = "main";

/** Read the shared state. If the row has been deleted, create a clean one. */
export async function loadSupabaseState() {
  if (!supabase) throw new Error("Supabase is not configured.");

  const first = await supabase
    .from(TABLE)
    .select("state, rev")
    .eq("id", ROW_ID)
    .maybeSingle();

  if (first.error) throw first.error;

  if (first.data) {
    return {
      state: normaliseState(first.data.state),
      rev: Number(first.data.rev) || 0,
    };
  }

  const initial = createDefaultState();
  const created = await supabase
    .from(TABLE)
    .insert({ id: ROW_ID, state: initial, rev: 0 })
    .select("state, rev")
    .single();

  if (!created.error && created.data) {
    return {
      state: normaliseState(created.data.state),
      rev: Number(created.data.rev) || 0,
    };
  }

  // If another device inserted the row first, read their copy.
  const retry = await supabase
    .from(TABLE)
    .select("state, rev")
    .eq("id", ROW_ID)
    .maybeSingle();

  if (!retry.error && retry.data) {
    return {
      state: normaliseState(retry.data.state),
      rev: Number(retry.data.rev) || 0,
    };
  }

  throw created.error || new Error("Could not create the shared tracker row.");
}

/**
 * Save with optimistic concurrency. The update only succeeds when the database
 * still has the revision we loaded; otherwise the caller shows the reload notice.
 */
export async function saveSupabaseState(nextState, expectedRev) {
  if (!supabase) throw new Error("Supabase is not configured.");

  const nextRev = Number(expectedRev) + 1;
  const result = await supabase
    .from(TABLE)
    .update({
      state: nextState,
      rev: nextRev,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ROW_ID)
    .eq("rev", expectedRev)
    .select("rev")
    .maybeSingle();

  if (result.error) throw result.error;

  if (!result.data) {
    return { conflict: true, rev: null };
  }

  return { conflict: false, rev: Number(result.data.rev) || nextRev };
}

/** Turn common setup errors into something a normal person can act on. */
export function supabaseSetupMessage(error) {
  const message = String(error?.message || error || "");
  const code = String(error?.code || "");

  if (code === "42P01" || /ops_state.*(does not exist|not found)/i.test(message)) {
    return "The shared tracker table was not found. Run the SQL in supabase/schema.sql in your Supabase project, then try again.";
  }

  if (code === "42501" || /row-level security|permission denied/i.test(message)) {
    return "Supabase is blocking access. Make sure you are signed in and that supabase/schema.sql policies have been applied.";
  }

  if (/Invalid login credentials/i.test(message)) {
    return "That email and password were not recognised. Use the account created in your Supabase project.";
  }

  return message || "Could not reach Supabase. Check your connection and project settings.";
}
