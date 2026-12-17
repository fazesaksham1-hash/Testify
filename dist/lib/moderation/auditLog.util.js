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
var auditLog_util_exports = {};
__export(auditLog_util_exports, {
  AUDIT_EVENTS: () => import_shared.AUDIT_EVENTS,
  writeAuditLog: () => writeAuditLog
});
module.exports = __toCommonJS(auditLog_util_exports);
var import_theme = require("../../config/theme.js");
var import_errors = require("../../core/errors.js");
var import_auditLogRepository = require("../../database/repositories/auditLogRepository.js");
var import_embeds = require("../discord/embeds.util.js");
var import_shared = require("@testify/shared");
const TONES = {
  created: import_theme.theme.colours.success,
  restored: import_theme.theme.colours.success,
  updated: import_theme.theme.colours.warning,
  deleted: import_theme.theme.colours.error,
  left: import_theme.theme.colours.notice,
  moderated: import_theme.theme.colours.severe
};
function isEnabled(enabled, event) {
  return enabled.includes("all") || enabled.includes(event);
}
async function writeAuditLog(client, guild, entry) {
  try {
    const config = await (0, import_auditLogRepository.getAuditLogConfig)(guild.id);
    if (!config || !isEnabled(config.enabledLogs, entry.event)) return;
    const channel = await client.channels.fetch(config.channelId).catch(() => null);
    if (!channel?.isTextBased() || !channel.isSendable()) return;
    await channel.send({
      embeds: [
        (0, import_embeds.embed)({
          colour: entry.tone === void 0 ? import_theme.theme.colours.audit : TONES[entry.tone],
          title: `${import_theme.theme.emoji.auditLog} ${entry.title}`,
          ...entry.description !== void 0 ? { description: entry.description } : {},
          ...entry.fields !== void 0 ? { fields: entry.fields } : {},
          ...entry.thumbnail !== void 0 ? { thumbnail: entry.thumbnail } : {},
          footer: entry.event
        })
      ]
    });
  } catch (error) {
    client.logger.warn(
      { err: (0, import_errors.toError)(error), guildId: guild.id },
      "[AUDIT_LOG] Could not write the audit log entry. Check the bot can post in the log channel."
    );
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AUDIT_EVENTS,
  writeAuditLog
});
//# sourceMappingURL=auditLog.util.js.map