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
var performance_util_exports = {};
__export(performance_util_exports, {
  commandTimes: () => commandTimes,
  eventLoopDelay: () => eventLoopDelay,
  percentile: () => percentile,
  recordCommandTime: () => recordCommandTime,
  resetCommandTimes: () => resetCommandTimes,
  resetEventLoopDelay: () => resetEventLoopDelay,
  startEventLoopMonitor: () => startEventLoopMonitor,
  stopEventLoopMonitor: () => stopEventLoopMonitor
});
module.exports = __toCommonJS(performance_util_exports);
var import_node_perf_hooks = require("node:perf_hooks");
var import_shared = require("@testify/shared");
const NS_PER_MS = 1e6;
let histogram = null;
function startEventLoopMonitor() {
  if (histogram !== null) return;
  histogram = (0, import_node_perf_hooks.monitorEventLoopDelay)({ resolution: 20 });
  histogram.enable();
}
function stopEventLoopMonitor() {
  histogram?.disable();
  histogram = null;
}
const toMs = (ns) => Math.round(ns / NS_PER_MS * 10) / 10;
function eventLoopDelay() {
  if (histogram === null || histogram.count === 0) return { p50Ms: null, p99Ms: null, maxMs: null };
  return {
    p50Ms: toMs(histogram.percentile(50)),
    p99Ms: toMs(histogram.percentile(99)),
    maxMs: toMs(histogram.max)
  };
}
function resetEventLoopDelay() {
  histogram?.reset();
}
const KEPT_TIMINGS = 500;
const timings = [];
function recordCommandTime(ms, ok, at = Date.now()) {
  timings.push({ at, ms, ok });
  if (timings.length > KEPT_TIMINGS) timings.shift();
}
function percentile(sorted, share) {
  if (sorted.length === 0) return null;
  const rank = Math.max(1, Math.ceil(share * sorted.length));
  return sorted[rank - 1] ?? null;
}
function commandTimes(now = Date.now()) {
  const recent = timings.filter((timing) => now - timing.at <= import_shared.STATUS_LIMITS.windowMs);
  const sorted = recent.map((timing) => timing.ms).sort((a, b) => a - b);
  return {
    runs: recent.length,
    failures: recent.filter((timing) => !timing.ok).length,
    p50Ms: percentile(sorted, 0.5),
    p95Ms: percentile(sorted, 0.95)
  };
}
function resetCommandTimes() {
  timings.length = 0;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commandTimes,
  eventLoopDelay,
  percentile,
  recordCommandTime,
  resetCommandTimes,
  resetEventLoopDelay,
  startEventLoopMonitor,
  stopEventLoopMonitor
});
//# sourceMappingURL=performance.util.js.map