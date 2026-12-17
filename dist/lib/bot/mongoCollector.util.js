"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var mongoCollector_util_exports = {};
__export(mongoCollector_util_exports, {
  COLLECTOR_PORT: () => COLLECTOR_PORT,
  collectorPort: () => collectorPort,
  isAuditKey: () => isAuditKey,
  startAdvice: () => startAdvice,
  startInBotCollector: () => startInBotCollector
});
module.exports = __toCommonJS(mongoCollector_util_exports);
var import_errors = require("../../core/errors.js");
const COLLECTOR_PORT = 8080;
const LOOPBACK = "127.0.0.1";
const AUDIT_KEY_BYTES = 32;
const MAX_PORT = 65535;
const UNAUTHORIZED = 13;
function collectorPort(value) {
  if (value === void 0) return COLLECTOR_PORT;
  const port = /^\d{1,5}$/.test(value) ? Number(value) : 0;
  return port >= 1 && port <= MAX_PORT ? port : null;
}
function isAuditKey(value) {
  return Buffer.from(value, "base64").length === AUDIT_KEY_BYTES;
}
function startAdvice(error) {
  const code = error?.code;
  if (code === UNAUTHORIZED) {
    return "The database user in MONGODB_URI may not create collections: give it readWrite on the bot's database.";
  }
  return null;
}
async function startInBotCollector(client) {
  const { env, logger } = client;
  let port = collectorPort(env.SHARDLENS_PORT);
  if (port === null) {
    logger.warn(`[SHARDLENS] SHARDLENS_PORT is not a port, so the collector uses ${String(COLLECTOR_PORT)}.`);
    port = COLLECTOR_PORT;
  }
  if ((env.DASHBOARD_ENABLED || env.SITE_ENABLED) && port === env.DASHBOARD_PORT) {
    const moved = port === MAX_PORT ? port - 1 : port + 1;
    logger.warn(
      `[SHARDLENS] Port ${String(port)} is the website's, so the collector uses ${String(moved)}. Set SHARDLENS_PORT to choose another.`
    );
    port = moved;
  }
  let auditKey = env.SHARDLENS_AUDIT_KEY;
  if (auditKey !== void 0 && !isAuditKey(auditKey)) {
    logger.warn(
      "[SHARDLENS] SHARDLENS_AUDIT_KEY is not 32 random bytes in base64 (openssl rand -base64 32), so who ran what stays off."
    );
    auditKey = void 0;
  }
  try {
    const { startMongoCollector } = await import("@shardlens/collector/mongodb");
    const collector = await startMongoCollector({
      uri: env.MONGODB_URI,
      appId: env.DISCORD_CLIENT_ID,
      dashboard: { port, host: LOOPBACK },
      ...auditKey === void 0 ? {} : { mode: "audit", auditKey }
    });
    const listening = collector.dashboardUrl !== void 0;
    if (!listening) {
      logger.warn(
        `[SHARDLENS] Port ${String(port)} is in use, so analytics are kept but the owner console cannot read them until the next start. Set SHARDLENS_PORT to a free one.`
      );
    }
    return {
      url: listening ? `http://${LOOPBACK}:${String(port)}` : void 0,
      ingestKey: void 0,
      readKey: collector.readKey,
      activityKey: collector.activityKey,
      inBot: { send: collector.fetch, close: () => collector.close() }
    };
  } catch (error) {
    const advice = startAdvice(error);
    logger.warn(
      { err: (0, import_errors.toError)(error) },
      `[SHARDLENS] The collector inside the bot could not start, so analytics are off until the next start.${advice === null ? "" : ` ${advice}`}`
    );
    return null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COLLECTOR_PORT,
  collectorPort,
  isAuditKey,
  startAdvice,
  startInBotCollector
});
//# sourceMappingURL=mongoCollector.util.js.map