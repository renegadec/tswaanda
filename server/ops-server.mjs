#!/usr/bin/env node
/**
 * A tiny local server for the Naturday operations tracker.
 *
 * - Serves the built Vite app (dist/) at /ops
 * - Keeps all records in .data/ops-data.json (a plain JSON file you can back up)
 * - Exposes a small JSON API for the browser and a styled Excel export
 *
 * No database or external service is needed. Run `npm run ops` to build and start.
 */

import { createServer } from "node:http";
import { promises as fs } from "node:fs";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createDefaultState, normaliseState } from "../src/ops/defaultState.js";
import { buildOpsWorkbook } from "./ops-workbook.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");
const DATA_DIR = path.join(ROOT, ".data");
const DATA_FILE = path.join(DATA_DIR, "ops-data.json");
const PORT = Number(process.env.OPS_PORT || 4310);
const HOST = process.env.OPS_HOST || "127.0.0.1";
const MAX_BODY_BYTES = 4 * 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function log(...args) {
  console.log(...args);
}

async function writeStore(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(temp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  if (!existsSync(DATA_FILE)) {
    const initial = {
      rev: 0,
      state: createDefaultState(),
      savedAt: new Date().toISOString(),
    };
    await writeStore(initial);
    log("Created a new tracker file:", DATA_FILE);
  }
}

async function readStore() {
  await ensureStore();
  let parsed;
  try {
    parsed = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(
        "The tracker data file is not valid JSON. Restore a backup or fix .data/ops-data.json before using the tracker."
      );
    }
    throw error;
  }

  if (parsed && typeof parsed === "object" && "state" in parsed) {
    return {
      rev: Number(parsed.rev) || 0,
      state: normaliseState(parsed.state),
      savedAt: parsed.savedAt || null,
    };
  }

  // Also accept a JSON backup (a bare state document) as the data file.
  return { rev: 0, state: normaliseState(parsed), savedAt: null };
}

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  response.end(body);
}

async function readJsonBody(request) {
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw Object.assign(new Error("Request body too large"), { status: 413 });
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("Request body is not valid JSON"), { status: 400 });
  }
}

async function handleApi(request, response, url) {
  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  if (url.pathname === "/api/ops/health" && request.method === "GET") {
    sendJson(response, 200, { ok: true, app: "tswaanda-naturday-ops" });
    return;
  }

  if (url.pathname === "/api/ops/state" && request.method === "GET") {
    const store = await readStore();
    sendJson(response, 200, { rev: store.rev, state: store.state });
    return;
  }

  if (url.pathname === "/api/ops/state" && request.method === "PUT") {
    const body = await readJsonBody(request);
    if (!body || typeof body.state !== "object" || body.state === null) {
      sendJson(response, 400, { error: "A state object is required." });
      return;
    }

    // Serialise read-modify-write within this single process.
    writeLock = writeLock.then(async () => {
      const current = await readStore();
      if (Number(body.rev) !== Number(current.rev)) {
        sendJson(response, 409, {
          error: "stale",
          rev: current.rev,
          message: "The tracker was updated elsewhere. Reload the latest data before saving.",
        });
        return;
      }

      const nextState = normaliseState({
        ...body.state,
        updatedAt: new Date().toISOString(),
      });
      const next = { rev: current.rev + 1, state: nextState, savedAt: new Date().toISOString() };

      // Keep the previous good file as a small safety net for the next save.
      try {
        if (existsSync(DATA_FILE)) await fs.copyFile(DATA_FILE, `${DATA_FILE}.bak`);
      } catch {
        /* a missing backup should never stop a save */
      }

      await writeStore(next);
      sendJson(response, 200, { rev: next.rev });
    }).catch((error) => {
      if (!response.headersSent) {
        sendJson(response, 500, { error: "Could not save the tracker data.", detail: String(error?.message || error) });
      }
    });

    await writeLock.catch(() => {});
    return;
  }

  if (url.pathname === "/api/ops/export.xlsx" && request.method === "GET") {
    const store = await readStore();
    const buffer = await buildOpsWorkbook(store.state);
    const body = Buffer.from(buffer);
    const stamp = new Date().toISOString().slice(0, 10);
    response.writeHead(200, {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Length": body.length,
      "Content-Disposition": `attachment; filename="Tswaanda-Naturday-Operations-${stamp}.xlsx"`,
      "Cache-Control": "no-store",
    });
    response.end(body);
    return;
  }

  // The browser also posts its current state here so the same export path can
  // work on Vercel without a local data file.
  if (url.pathname === "/api/ops/export" && request.method === "POST") {
    const payload = await readJsonBody(request);
    const state = normaliseState(payload?.state || {});
    const buffer = await buildOpsWorkbook(state);
    const body = Buffer.from(buffer);
    const stamp = new Date().toISOString().slice(0, 10);
    response.writeHead(200, {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Length": body.length,
      "Content-Disposition": `attachment; filename="Tswaanda-Naturday-Operations-${stamp}.xlsx"`,
      "Cache-Control": "no-store",
    });
    response.end(body);
    return;
  }

  sendJson(response, 404, { error: "Unknown API endpoint." });
}

// One promise chain for saves so two browser tabs cannot overwrite each other.
let writeLock = Promise.resolve();

function resolveStaticFile(pathname) {
  if (!existsSync(DIST_DIR)) return { error: "missing build" };

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { error: "bad path" };
  }

  const relative = decoded.replace(/^\/+/, "");
  const candidate = path.resolve(DIST_DIR, relative);

  if (candidate !== DIST_DIR && !candidate.startsWith(`${DIST_DIR}${path.sep}`)) {
    return { error: "forbidden" };
  }

  try {
    const stat = statSync(candidate);
    if (stat.isFile()) return { file: candidate };

    if (stat.isDirectory()) {
      const indexFile = path.join(candidate, "index.html");
      if (existsSync(indexFile)) return { file: indexFile };
    }
  } catch {
    /* fall through to SPA entry below */
  }

  // Client-side routes such as /ops, /ops/sales and /products all use index.html.
  const fallback = path.join(DIST_DIR, "index.html");
  if (existsSync(fallback)) return { file: fallback, fallback: true };
  return { error: "not found" };
}

async function serveStatic(request, response, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }

  const resolved = resolveStaticFile(url.pathname);
  if (!resolved.file) {
    if (resolved.error === "missing build") {
      response.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("The built app is missing. Run `npm run build` first, or use `npm run ops`.");
      return;
    }
    response.writeHead(resolved.error === "forbidden" ? 403 : 404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(resolved.error === "forbidden" ? "Forbidden" : "Not found");
    return;
  }

  let stat;
  try {
    stat = await fs.stat(resolved.file);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const extension = path.extname(resolved.file).toLowerCase();
  const isHashedAsset = url.pathname.startsWith("/assets/");
  const headers = {
    "Content-Type": MIME[extension] || "application/octet-stream",
    "Content-Length": stat.size,
    "Cache-Control": isHashedAsset ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
  };

  response.writeHead(200, headers);
  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const data = await fs.readFile(resolved.file);
  response.end(data);
}

async function route(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (url.pathname.startsWith("/api/")) {
    await handleApi(request, response, url);
    return;
  }

  await serveStatic(request, response, url);
}

export function startOpsServer() {
  return createServer((request, response) => {
    route(request, response).catch((error) => {
      console.error("Request failed:", error);
      if (!response.headersSent) {
        sendJson(response, error?.status || 500, {
          error: "The tracker server could not complete that request.",
          detail: String(error?.message || error),
        });
      } else {
        response.end();
      }
    });
  });
}

function localUrls() {
  const urls = [`http://localhost:${PORT}/ops`];
  if (HOST === "0.0.0.0" || HOST === "::") {
    for (const interfaces of Object.values(os.networkInterfaces() || {})) {
      for (const entry of interfaces || []) {
        if (entry.family === "IPv4" && !entry.internal) urls.push(`http://${entry.address}:${PORT}/ops`);
      }
    }
  }
  return [...new Set(urls)];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await ensureStore().catch((error) => {
    console.error("Could not prepare the tracker data file:", error);
    process.exitCode = 1;
  });

  const server = startOpsServer();
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Set OPS_PORT to a free port and try again.`);
    } else {
      console.error(error);
    }
    process.exitCode = 1;
  });

  server.listen(PORT, HOST, () => {
    log("");
    log("  Tswaanda · Naturday operations");
    log("  ─────────────────────────────────────────────");
    for (const url of localUrls()) log(`  Open:  ${url}`);
    log(`  Data:  ${DATA_FILE}`);
    if (HOST === "127.0.0.1") {
      log("  Bound to this computer only.");
      log("  For another device on your Wi-Fi: OPS_HOST=0.0.0.0 npm run ops");
      log("  Only do that on a trusted network — the tracker has no login.");
    } else {
      log(`  Listening on ${HOST} — anyone on this network can reach the tracker. Use a trusted network.`);
    }
    log("  Stop with Ctrl+C.");
    log("");
  });
}
