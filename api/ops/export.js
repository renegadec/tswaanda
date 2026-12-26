/**
 * Vercel serverless endpoint: POST /api/ops/export
 *
 * The browser sends its current tracker state and receives the styled .xlsx
 * workbook. Nothing is read from the database here, so no service-role key is
 * needed; the client already has the data it is allowed to see.
 */

import { buildOpsWorkbook } from "../../server/ops-workbook.mjs";
import { normaliseState } from "../../src/ops/defaultState.js";

export const config = { maxDuration: 60 };

const MAX_BODY_BYTES = 4 * 1024 * 1024;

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
  // Vercel may have parsed the body already. Handle that and a raw stream.
  if (request.body !== undefined && request.body !== null) {
    if (typeof request.body === "string") return JSON.parse(request.body);
    if (Buffer.isBuffer(request.body)) return JSON.parse(request.body.toString("utf8"));
    if (typeof request.body === "object") return request.body;
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw Object.assign(new Error("The request body is too large."), { status: 413 });
    }
    chunks.push(chunk);
  }

  const text = Buffer.concat(chunks).toString("utf8");
  if (!text) throw new Error("A state object is required.");
  return JSON.parse(text);
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    sendJson(response, 405, { error: "Use POST /api/ops/export with the tracker state." });
    return;
  }

  try {
    const body = await readJsonBody(request);
    if (!body || typeof body.state !== "object" || body.state === null) {
      sendJson(response, 400, { error: "A state object is required." });
      return;
    }

    const buffer = await buildOpsWorkbook(normaliseState(body.state));
    const xlsx = Buffer.from(buffer);
    const stamp = new Date().toISOString().slice(0, 10);

    response.writeHead(200, {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Length": xlsx.length,
      "Content-Disposition": `attachment; filename="Tswaanda-Naturday-Operations-${stamp}.xlsx"`,
      "Cache-Control": "no-store",
    });
    response.end(xlsx);
  } catch (error) {
    console.error("Excel export failed:", error);
    sendJson(response, error?.status || 500, {
      error: "Could not build the Excel workbook.",
      detail: String(error?.message || error),
    });
  }
}
