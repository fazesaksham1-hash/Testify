"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var serviceHealth_util_exports = {};
__export(serviceHealth_util_exports, {
  observe: () => observe,
  recordOutcome: () => recordOutcome,
  resetServiceHealth: () => resetServiceHealth,
  serviceChecks: () => serviceChecks,
  serviceLevel: () => serviceLevel
});
module.exports = __toCommonJS(serviceHealth_util_exports);
var import_shared = require("@testify/shared");
const KEPT_PER_SERVICE = 20;
const MAX_SERVICES = 50;
const outcomes = /* @__PURE__ */ new Map();
function recordOutcome(service, outcome) {
  let kept = outcomes.get(service);
  if (kept === void 0) {
    if (outcomes.size >= MAX_SERVICES) return;
    kept = [];
    outcomes.set(service, kept);
  }
  kept.push(outcome);
  if (kept.length > KEPT_PER_SERVICE) kept.shift();
}
async function observe(service, task, options = {}) {
  const now = options.now ?? Date.now;
  const started = now();
  try {
    const result = await task();
    recordOutcome(service, { ok: true, at: now(), latencyMs: now() - started });
    return result;
  } catch (error) {
    const blamed = options.blame?.(error) ?? true;
    recordOutcome(service, { ok: !blamed, at: now(), latencyMs: now() - started });
    throw error;
  }
}
function serviceLevel(recent) {
  if (recent.length === 0) return "unknown";
  const trailing = recent.slice(-import_shared.STATUS_LIMITS.serviceDownAfter);
  if (trailing.length === import_shared.STATUS_LIMITS.serviceDownAfter && trailing.every((outcome) => !outcome.ok)) return "down";
  return recent.some((outcome) => !outcome.ok) ? "degraded" : "operational";
}
function serviceChecks(now = Date.now()) {
  return [...outcomes.entries()].map(([name, kept]) => {
    const recent = kept.filter((outcome) => now - outcome.at <= import_shared.STATUS_LIMITS.windowMs);
    const last = kept.at(-1);
    return {
      name,
      level: serviceLevel(recent),
      calls: recent.length,
      failures: recent.filter((outcome) => !outcome.ok).length,
      lastAt: last === void 0 ? null : new Date(last.at).toISOString(),
      lastOk: last?.ok ?? null,
      latencyMs: last?.latencyMs ?? null
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
function resetServiceHealth() {
  outcomes.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  observe,
  recordOutcome,
  resetServiceHealth,
  serviceChecks,
  serviceLevel
});
//# sourceMappingURL=serviceHealth.util.js.map