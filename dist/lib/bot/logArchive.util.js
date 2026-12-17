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
var logArchive_util_exports = {};
__export(logArchive_util_exports, {
  LogArchive: () => LogArchive,
  logArchive: () => logArchive
});
module.exports = __toCommonJS(logArchive_util_exports);
var import_errors = require("../../core/errors.js");
var import_logRing = require("../../core/logRing.js");
var import_logRepository = require("../../database/repositories/logRepository.js");
var import_runtime = require("./runtime.util.js");
const FLUSH_MS = 5e3;
class LogArchive {
  constructor(ring = import_logRing.logRing) {
    this.ring = ring;
  }
  ring;
  started = false;
  failing = false;
  /** Records this run, which deletes the oldest past the six kept; a failure costs the history, never the bot. */
  async start(client) {
    try {
      await (0, import_logRepository.beginLogRun)({
        run: this.ring.run.id,
        startedAt: new Date(this.ring.run.startedAt),
        version: (0, import_runtime.botVersion)()
      });
    } catch (error) {
      client.logger.warn(
        { err: (0, import_errors.toError)(error) },
        "[LOGS] This run could not be added to the log history, so its lines are kept in memory only."
      );
      return;
    }
    this.started = true;
    client.timers.every("log-archive", FLUSH_MS, () => this.flush(client.logger));
  }
  async flush(logger) {
    if (!this.started) return;
    const records = this.ring.takeUnsent();
    if (records.length === 0) return;
    try {
      await (0, import_logRepository.appendLogLines)(
        this.ring.run.id,
        records.map((record) => ({
          seq: record.seq,
          at: new Date(record.at),
          level: record.level,
          rank: import_logRing.LOG_RANK[record.level],
          message: record.message,
          context: JSON.stringify(record.context)
        }))
      );
      if (this.failing) logger.info("[LOGS] The database is taking log lines again.");
      this.failing = false;
    } catch (error) {
      this.ring.putBack(records);
      if (!this.failing) {
        logger.warn(
          { err: (0, import_errors.toError)(error) },
          "[LOGS] Log lines could not be saved. They are held in memory until the database answers."
        );
      }
      this.failing = true;
    }
  }
  /** The last lines and when the run ended, before the database closes. */
  async close(logger) {
    await this.flush(logger);
    if (!this.started) return;
    try {
      await (0, import_logRepository.endLogRun)(this.ring.run.id, /* @__PURE__ */ new Date());
    } catch (error) {
      logger.debug({ err: (0, import_errors.toError)(error) }, "[LOGS] The end of this run could not be recorded.");
    }
  }
}
const logArchive = new LogArchive();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LogArchive,
  logArchive
});
//# sourceMappingURL=logArchive.util.js.map