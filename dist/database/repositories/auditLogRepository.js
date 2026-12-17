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
var auditLogRepository_exports = {};
__export(auditLogRepository_exports, {
  disableAuditLog: () => disableAuditLog,
  getAuditLogConfig: () => getAuditLogConfig,
  purgeAuditLog: () => purgeAuditLog,
  setAuditLogConfig: () => setAuditLogConfig
});
module.exports = __toCommonJS(auditLogRepository_exports);
var import_auditLog = require("../models/auditLog.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getAuditLogConfig(guildId) {
  return import_auditLog.AuditLogConfig.findOne({ guildId }).lean().exec();
}
async function setAuditLogConfig(guildId, channelId, enabledLogs) {
  return import_auditLog.AuditLogConfig.findOneAndUpdate(
    { guildId },
    { $set: { channelId, enabledLogs } },
    UPSERT
  ).exec();
}
async function disableAuditLog(guildId) {
  return (await import_auditLog.AuditLogConfig.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function purgeAuditLog(guildId) {
  await import_auditLog.AuditLogConfig.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  disableAuditLog,
  getAuditLogConfig,
  purgeAuditLog,
  setAuditLogConfig
});
//# sourceMappingURL=auditLogRepository.js.map