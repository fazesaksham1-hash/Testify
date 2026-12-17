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
var status_util_exports = {};
__export(status_util_exports, {
  DISCORD_API: () => DISCORD_API,
  HEARTBEAT_GRACE_MS: () => HEARTBEAT_GRACE_MS,
  commandCheck: () => commandCheck,
  coverage: () => coverage,
  eventLoopCheck: () => eventLoopCheck,
  gatewayCheck: () => gatewayCheck,
  liveStatus: () => liveStatus,
  memoryCheck: () => memoryCheck,
  overallLevel: () => overallLevel,
  recentBuckets: () => recentBuckets,
  statusReport: () => statusReport,
  uptimeDays: () => uptimeDays,
  watchDiscordApi: () => watchDiscordApi,
  worst: () => worst
});
module.exports = __toCommonJS(status_util_exports);
var import_node_v8 = require("node:v8");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_connection = require("../../database/connection.js");
var import_statusRepository = require("../../database/repositories/statusRepository.js");
var import_performance = require("./performance.util.js");
var import_runtime = require("./runtime.util.js");
var import_serviceHealth = require("../infra/serviceHealth.util.js");
var import_shared = require("@testify/shared");
const DISCORD_API = "Discord API";
const MB = 1024 * 1024;
const HEARTBEAT_GRACE_MS = import_shared.STATUS_LIMITS.sampleEveryMs * 1.5;
const SEVERITY = { unknown: 0, operational: 0, degraded: 1, down: 2 };
function worst(levels) {
  return levels.reduce(
    (current, level) => SEVERITY[level] > SEVERITY[current] ? level : current,
    "operational"
  );
}
function byLatency(ms, slowMs) {
  if (ms === null) return "unknown";
  return ms > slowMs ? "degraded" : "operational";
}
function gatewayCheck(ready, pingMs, shards) {
  const ping = pingMs < 0 ? null : Math.round(pingMs);
  return { level: ready ? byLatency(ping, import_shared.STATUS_LIMITS.gatewaySlowMs) : "down", pingMs: ping, shards };
}
function databaseCheck(pingMs) {
  return { level: pingMs === null ? "down" : byLatency(pingMs, import_shared.STATUS_LIMITS.databaseSlowMs), pingMs };
}
function eventLoopCheck(delay) {
  const { p99Ms } = delay;
  const level = p99Ms === null ? "unknown" : p99Ms > import_shared.STATUS_LIMITS.eventLoopStalledMs ? "down" : p99Ms > import_shared.STATUS_LIMITS.eventLoopSlowMs ? "degraded" : "operational";
  return { level, ...delay };
}
function memoryCheck(heapUsed, heapLimit, rss) {
  const share = heapLimit > 0 ? heapUsed / heapLimit : 0;
  const level = share > import_shared.STATUS_LIMITS.memoryFullShare ? "down" : share > import_shared.STATUS_LIMITS.memoryTightShare ? "degraded" : "operational";
  return {
    level,
    heapUsedMb: Math.round(heapUsed / MB),
    heapLimitMb: Math.round(heapLimit / MB),
    rssMb: Math.round(rss / MB)
  };
}
function commandCheck(times) {
  if (times.runs === 0) return { level: "unknown", ...times };
  const failing = times.runs >= import_shared.STATUS_LIMITS.commandMinimumRuns && times.failures / times.runs > import_shared.STATUS_LIMITS.commandFailingShare;
  const slow = (times.p95Ms ?? 0) > import_shared.STATUS_LIMITS.commandSlowMs;
  return { level: failing || slow ? "degraded" : "operational", ...times };
}
function overallLevel({ core, peripheral, paused }) {
  const coreLevel = worst(core);
  if (coreLevel === "down") return "down";
  const capped = peripheral.map((level) => level === "down" ? "degraded" : level);
  return worst([coreLevel, ...capped, paused ? "degraded" : "operational"]);
}
function coverage(points, from, to, now) {
  const result = { upMs: 0, downMs: 0, levels: [], pings: [] };
  points.forEach((point, index) => {
    const next = points[index + 1]?.at ?? Number.POSITIVE_INFINITY;
    const start = Math.max(point.at, from);
    const end = Math.min(point.at + HEARTBEAT_GRACE_MS, next, now, to);
    if (end <= start) return;
    if (point.level === "down") result.downMs += end - start;
    else result.upMs += end - start;
    result.levels.push(point.level);
    if (point.at >= from && point.at < to && point.gatewayPingMs !== null) result.pings.push(point.gatewayPingMs);
  });
  return result;
}
function toPoints(samples) {
  return samples.map((sample) => ({
    at: sample.at.getTime(),
    level: sample.level,
    gatewayPingMs: sample.gatewayPingMs
  }));
}
function dayStart(at) {
  return Math.floor(at / import_constants.DAY_MS) * import_constants.DAY_MS;
}
function uptimeDays(samples, firstAt, now) {
  const points = toPoints(samples);
  const today = dayStart(now);
  return Array.from({ length: import_shared.STATUS_LIMITS.historyDays }, (_, index) => {
    const start = today - (import_shared.STATUS_LIMITS.historyDays - 1 - index) * import_constants.DAY_MS;
    const day = new Date(start).toISOString().slice(0, 10);
    if (firstAt === null) return { day, uptime: null };
    const from = Math.max(start, firstAt);
    const to = Math.min(start + import_constants.DAY_MS, now);
    if (to <= from) return { day, uptime: null };
    const { upMs } = coverage(points, from, to, now);
    return { day, uptime: Math.min(1, upMs / (to - from)) };
  });
}
function recentBuckets(samples, firstAt, now) {
  const points = toPoints(samples);
  const size = import_shared.STATUS_LIMITS.recentBucketMs;
  const last = Math.floor((now - 1) / size) * size;
  return Array.from({ length: import_shared.STATUS_LIMITS.recentBuckets }, (_, index) => {
    const start = last - (import_shared.STATUS_LIMITS.recentBuckets - 1 - index) * size;
    const from = firstAt === null ? Number.POSITIVE_INFINITY : Math.max(start, firstAt);
    const to = Math.min(start + size, now);
    const bucket = { start: new Date(start).toISOString() };
    if (to <= from) return { ...bucket, level: "none", gatewayPingMs: null };
    const covered = coverage(points, from, to, now);
    const offlineMs = to - from - covered.upMs - covered.downMs;
    const pingMs = covered.pings.length === 0 ? null : Math.round(covered.pings.reduce((sum, ping) => sum + ping, 0) / covered.pings.length);
    let level;
    if (covered.levels.length === 0) level = "offline";
    else level = worst([...covered.levels, offlineMs > import_shared.STATUS_LIMITS.sampleEveryMs ? "degraded" : "operational"]);
    return { ...bucket, level, gatewayPingMs: pingMs };
  });
}
async function liveStatus(client, sources = {}) {
  const now = sources.now ?? Date.now();
  const memory = process.memoryUsage();
  const gateway = gatewayCheck(client.isReady(), client.ws.ping, client.ws.shards.size);
  const database = databaseCheck(await (sources.pingDatabase ?? import_connection.pingDatabase)());
  const eventLoop = eventLoopCheck((0, import_performance.eventLoopDelay)());
  const heap = memoryCheck(memory.heapUsed, (0, import_node_v8.getHeapStatistics)().heap_size_limit, memory.rss);
  const commands = commandCheck((0, import_performance.commandTimes)(now));
  const services = (0, import_serviceHealth.serviceChecks)(now);
  const discord = services.filter((service) => service.name === DISCORD_API).map((service) => service.level);
  const others = services.filter((service) => service.name !== DISCORD_API).map((service) => service.level);
  return {
    level: overallLevel({
      core: [gateway.level, database.level, eventLoop.level, heap.level, ...discord],
      peripheral: [commands.level, ...others],
      paused: client.paused
    }),
    version: (0, import_runtime.botVersion)(),
    checkedAt: new Date(now).toISOString(),
    startedAt: new Date(client.startedAt).toISOString(),
    uptimeMs: now - client.startedAt,
    paused: client.paused,
    gateway,
    database,
    eventLoop,
    memory: heap,
    commands,
    services
  };
}
async function statusReport(client, sources = {}) {
  const now = sources.now ?? Date.now();
  const live = await liveStatus(client, { ...sources, now });
  let samples = [];
  let firstAt = null;
  if (live.database.level !== "down") {
    try {
      [samples, firstAt] = await Promise.all([
        (0, import_statusRepository.statusSamplesSince)(new Date(dayStart(now) - (import_shared.STATUS_LIMITS.historyDays - 1) * import_constants.DAY_MS)),
        (0, import_statusRepository.firstStatusSampleAt)().then((first) => first?.getTime() ?? null)
      ]);
    } catch (error) {
      client.logger.debug({ err: (0, import_errors.toError)(error) }, "[STATUS] Could not read the heartbeat history.");
    }
  }
  return { ...live, days: uptimeDays(samples, firstAt, now), recent: recentBuckets(samples, firstAt, now) };
}
function watchDiscordApi(client) {
  client.rest.on("response", (_request, response) => {
    (0, import_serviceHealth.recordOutcome)(DISCORD_API, { ok: response.status < 500, at: Date.now(), latencyMs: null });
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DISCORD_API,
  HEARTBEAT_GRACE_MS,
  commandCheck,
  coverage,
  eventLoopCheck,
  gatewayCheck,
  liveStatus,
  memoryCheck,
  overallLevel,
  recentBuckets,
  statusReport,
  uptimeDays,
  watchDiscordApi,
  worst
});
//# sourceMappingURL=status.util.js.map