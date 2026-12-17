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
var auditLog_exports = {};
__export(auditLog_exports, {
  auditLog: () => auditLog
});
module.exports = __toCommonJS(auditLog_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_auditLogRepository = require("../../database/repositories/auditLogRepository.js");
var import_shared = require("@testify/shared");
const auditLog = new import_hono.Hono();
auditLog.use("*", import_session.requireGuild);
async function configOf(guildId) {
  const stored = await (0, import_auditLogRepository.getAuditLogConfig)(guildId);
  if (stored === null) return { enabled: false, channelId: null, events: [...import_shared.AUDIT_EVENTS], all: true };
  return {
    enabled: true,
    channelId: stored.channelId,
    events: (0, import_shared.resolveEnabled)(stored.enabledLogs),
    all: stored.enabledLogs.includes("all")
  };
}
auditLog.get("/", async (context) => context.json(await configOf((0, import_context.guildIdOf)(context))));
auditLog.put("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const next = await (0, import_validate.parseBody)(context, import_shared.auditLogPutSchema);
  const before = await configOf(guildId);
  if (next.enabled) {
    if (next.channelId === null) throw (0, import_errors.badRequest)("Choose a channel for the log before turning it on.");
    await (0, import_auditLogRepository.setAuditLogConfig)(guildId, next.channelId, (0, import_shared.collapseEnabled)(next.events));
  } else {
    await (0, import_auditLogRepository.disableAuditLog)(guildId);
  }
  const after = await configOf(guildId);
  await (0, import_audit.auditChange)(context, {
    action: "audit-log.update",
    summary: summarise(before, next),
    before: { enabled: before.enabled, channelId: before.channelId, events: before.events.length },
    after: { enabled: after.enabled, channelId: after.channelId, events: after.events.length }
  });
  return context.json(after);
});
function summarise(before, next) {
  if (!next.enabled) return "Turned audit logging off";
  if (!before.enabled) return "Turned audit logging on";
  const parts = [];
  if (before.channelId !== next.channelId) parts.push("Moved the log channel");
  if (before.events.length !== next.events.length) parts.push(`Now logging ${String(next.events.length)} events`);
  return parts.length === 0 ? "Changed the audit log settings" : parts.join(", ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  auditLog
});
//# sourceMappingURL=auditLog.js.map