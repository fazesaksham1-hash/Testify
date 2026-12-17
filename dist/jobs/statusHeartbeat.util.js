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
var statusHeartbeat_util_exports = {};
__export(statusHeartbeat_util_exports, {
  recordHeartbeat: () => recordHeartbeat
});
module.exports = __toCommonJS(statusHeartbeat_util_exports);
var import_statusRepository = require("../database/repositories/statusRepository.js");
var import_bot = require("../lib/bot/index.js");
async function recordHeartbeat(client) {
  const status = await (0, import_bot.liveStatus)(client);
  (0, import_bot.resetEventLoopDelay)();
  if (status.database.level === "down") return;
  await (0, import_statusRepository.recordStatusSample)({
    at: new Date(status.checkedAt),
    level: status.level,
    gatewayPingMs: status.gateway.pingMs,
    databasePingMs: status.database.pingMs,
    eventLoopP99Ms: status.eventLoop.p99Ms
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  recordHeartbeat
});
//# sourceMappingURL=statusHeartbeat.util.js.map