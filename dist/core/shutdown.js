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
var shutdown_exports = {};
__export(shutdown_exports, {
  handleProcessSignals: () => handleProcessSignals,
  isShuttingDown: () => isShuttingDown,
  shutdown: () => shutdown
});
module.exports = __toCommonJS(shutdown_exports);
var import_errors = require("./errors.js");
var import_resilience = require("./resilience.js");
var import_connection = require("../database/connection.js");
var import_banner = require("../lib/bot/banner.util.js");
var import_commandLog = require("../lib/bot/commandLog.util.js");
var import_liveFeed = require("../lib/bot/liveFeed.util.js");
var import_logArchive = require("../lib/bot/logArchive.util.js");
var import_performance = require("../lib/bot/performance.util.js");
var import_insights = require("../lib/info/insights.util.js");
var import_musicSession = require("../lib/music/musicSession.util.js");
let stopping = false;
function isShuttingDown() {
  return stopping;
}
async function shutdown(client, reason, code = 0) {
  if (stopping) return;
  stopping = true;
  client.logger.info({ reason }, "[SHUTDOWN] Shutting down.");
  const steps = [
    ["timers", () => client.timers.stopAll()],
    ["eventLoop", import_performance.stopEventLoopMonitor],
    ["music", import_musicSession.destroyAllSessions],
    ["dashboard", () => client.api?.close()],
    ["liveFeed", () => (0, import_liveFeed.closeLiveFeed)(client)],
    // Counted messages live in memory until a flush, so the last minute's are written before the database goes.
    ["insights", () => (0, import_insights.flushActivity)(client.logger)],
    ["commandLog", () => (0, import_commandLog.flushCommandLog)(client)],
    // Before the archive closes, so anything it says on the way out is kept, and before the client it listens to goes.
    ["shardlens", () => client.shardlens?.shutdown()],
    ["logArchive", () => import_logArchive.logArchive.close(client.logger)],
    ["database", import_connection.disconnectDatabase],
    ["discord", () => client.destroy()],
    // Last, so everything the SDK flushed above has reached it.
    ["collector", () => client.lensTarget.inBot?.close()]
  ];
  let failed = false;
  for (const [step, run] of steps) {
    try {
      await run();
    } catch (error) {
      failed = true;
      client.logger.error({ err: (0, import_errors.toError)(error), step }, "[SHUTDOWN_ERROR] Something went wrong while shutting down.");
    }
  }
  process.exit(failed && code === 0 ? 1 : code);
}
function handleProcessSignals(client) {
  process.once("SIGINT", () => void shutdown(client, "SIGINT"));
  process.once("SIGTERM", () => {
    if (client.env.NODE_ENV === "development") (0, import_banner.printReloading)();
    void shutdown(client, "SIGTERM");
  });
  const throttle = new import_resilience.ErrorThrottle();
  process.on("uncaughtException", (error) => {
    (0, import_resilience.reportSurvivable)(client.logger, throttle, "UNCAUGHT", error);
  });
  process.on("unhandledRejection", (reason) => {
    (0, import_resilience.reportSurvivable)(client.logger, throttle, "UNHANDLED_REJECTION", reason);
  });
  client.on("error", (error) => {
    (0, import_resilience.reportSurvivable)(client.logger, throttle, "GATEWAY", error);
  });
  client.on("shardError", (error, shardId) => {
    (0, import_resilience.reportSurvivable)(client.logger, throttle, `SHARD_${String(shardId)}`, error);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handleProcessSignals,
  isShuttingDown,
  shutdown
});
//# sourceMappingURL=shutdown.js.map