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
var resilience_exports = {};
__export(resilience_exports, {
  ErrorThrottle: () => ErrorThrottle,
  SUMMARY_INTERVAL_MS: () => SUMMARY_INTERVAL_MS,
  gatewayRefusal: () => gatewayRefusal,
  reportSurvivable: () => reportSurvivable
});
module.exports = __toCommonJS(resilience_exports);
var import_errors = require("./errors.js");
const SUMMARY_INTERVAL_MS = 6e4;
const MAX_SIGNATURES = 500;
class ErrorThrottle {
  seen = /* @__PURE__ */ new Map();
  intervalMs;
  constructor(intervalMs = SUMMARY_INTERVAL_MS) {
    this.intervalMs = intervalMs;
  }
  /** Null when this occurrence should be swallowed; otherwise how many were swallowed since the last line. */
  consider(signature, now = Date.now()) {
    const existing = this.seen.get(signature);
    if (existing === void 0) {
      if (this.seen.size >= MAX_SIGNATURES) this.sweep(now);
      this.seen.set(signature, { suppressed: 0, lastLoggedAt: now });
      return { suppressed: 0 };
    }
    if (now - existing.lastLoggedAt < this.intervalMs) {
      existing.suppressed += 1;
      return null;
    }
    const suppressed = existing.suppressed;
    existing.suppressed = 0;
    existing.lastLoggedAt = now;
    return { suppressed };
  }
  sweep(now) {
    for (const [signature, entry] of this.seen) {
      if (now - entry.lastLoggedAt >= this.intervalMs) this.seen.delete(signature);
    }
    if (this.seen.size >= MAX_SIGNATURES) {
      const oldest = [...this.seen.entries()].sort((a, b) => a[1].lastLoggedAt - b[1].lastLoggedAt);
      for (const [signature] of oldest.slice(0, Math.ceil(MAX_SIGNATURES / 4))) this.seen.delete(signature);
    }
  }
  get size() {
    return this.seen.size;
  }
}
function signatureOf(error, scope) {
  return `${scope}:${error.name}:${error.message}`;
}
function gatewayRefusal(error, scope) {
  if (!/^(GATEWAY|SHARD_\d+)$/.test(scope)) return null;
  const match = /^Unexpected server response: (5\d\d)$/.exec(error.message);
  return match === null ? null : Number(match[1]);
}
function reportSurvivable(logger, throttle, scope, reason, now = Date.now()) {
  const error = (0, import_errors.toError)(reason);
  const verdict = throttle.consider(signatureOf(error, scope), now);
  if (verdict === null) return;
  const repeated = verdict.suppressed > 0 ? { repeatedSince: verdict.suppressed } : {};
  const refusal = gatewayRefusal(error, scope);
  if (refusal !== null) {
    logger.warn(
      { scope, status: refusal, ...repeated },
      `[${scope}] Discord's gateway refused the connection (${String(refusal)})` + (verdict.suppressed > 0 ? `, ${String(verdict.suppressed)} more times since the last line` : "") + ". The bot is retrying on its own; check https://discordstatus.com if this keeps repeating."
    );
    return;
  }
  logger.error(
    { err: error, scope, ...repeated },
    verdict.suppressed > 0 ? `[${scope}] Still failing \u2014 ${String(verdict.suppressed)} more since the last line. The bot is still running.` : `[${scope}] Something failed and was contained. The bot is still running.`
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ErrorThrottle,
  SUMMARY_INTERVAL_MS,
  gatewayRefusal,
  reportSurvivable
});
//# sourceMappingURL=resilience.js.map