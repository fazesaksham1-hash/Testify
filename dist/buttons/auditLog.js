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
  default: () => auditLog_default
});
module.exports = __toCommonJS(auditLog_exports);
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_language = require("../core/language.js");
var import_auditLogRepository = require("../database/repositories/auditLogRepository.js");
var import_discord = require("../lib/discord/index.js");
var import_moderation = require("../lib/moderation/index.js");
async function currentState(guildId) {
  const config = await (0, import_auditLogRepository.getAuditLogConfig)(guildId);
  return { channelId: config?.channelId ?? null, enabled: config?.enabledLogs ?? [] };
}
var auditLog_default = (0, import_button.defineButton)({
  id: import_moderation.AUDIT_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (interaction.guild === null) return;
    if (!interaction.isMessageComponent()) return;
    const guild = interaction.guild;
    const userId = interaction.user.id;
    const saved = await currentState(guild.id);
    const draft = (0, import_moderation.decodeDraft)(context.args);
    const showEditor = async (next) => {
      await interaction.update(
        (0, import_moderation.auditPanel)(
          {
            channelId: next.channelId,
            enabled: (0, import_moderation.collapseEnabled)(next.events),
            dirty: (0, import_moderation.hasUnsavedChanges)(saved, next)
          },
          userId
        )
      );
    };
    switch (context.action) {
      case "channel": {
        if (!interaction.isChannelSelectMenu()) return;
        const [channelId] = interaction.values;
        if (channelId === void 0) return;
        await (0, import_discord.requireSendable)(guild, channelId, (0, import_language.readerLanguage)(interaction));
        const fresh = saved.channelId === null && saved.enabled.length === 0 && draft.events.length === 0;
        await showEditor({ channelId, events: fresh ? [...import_moderation.AUDIT_EVENTS] : draft.events });
        return;
      }
      case "events": {
        if (!interaction.isStringSelectMenu()) return;
        if (draft.channelId === null) throw new import_errors.UserFacingError("Choose a log channel first.");
        await showEditor({ channelId: draft.channelId, events: interaction.values.filter(import_moderation.isAuditEvent) });
        return;
      }
      case "all": {
        if (draft.channelId === null) throw new import_errors.UserFacingError("Choose a log channel first.");
        await showEditor({ channelId: draft.channelId, events: [...import_moderation.AUDIT_EVENTS] });
        return;
      }
      case "none": {
        if (draft.channelId === null) throw new import_errors.UserFacingError("Choose a log channel first.");
        await showEditor({ channelId: draft.channelId, events: [] });
        return;
      }
      case "save": {
        if (draft.channelId === null) throw new import_errors.UserFacingError("Choose a log channel first.");
        await (0, import_discord.requireSendable)(guild, draft.channelId, (0, import_language.readerLanguage)(interaction));
        const enabled = (0, import_moderation.collapseEnabled)(draft.events);
        await (0, import_auditLogRepository.setAuditLogConfig)(guild.id, draft.channelId, enabled);
        await interaction.update((0, import_moderation.auditSavedPanel)({ channelId: draft.channelId, enabled }, userId));
        return;
      }
      case "edit": {
        await showEditor({ channelId: saved.channelId, events: (0, import_moderation.resolveEnabled)(saved.enabled) });
        return;
      }
      case "off": {
        await (0, import_auditLogRepository.disableAuditLog)(guild.id);
        await interaction.update((0, import_moderation.auditPanel)({ channelId: null, enabled: [], dirty: false }, userId));
        return;
      }
      default:
        return;
    }
  }
});
//# sourceMappingURL=auditLog.js.map