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
var auditLogging_command_exports = {};
__export(auditLogging_command_exports, {
  default: () => auditLogging_command_default
});
module.exports = __toCommonJS(auditLogging_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_Premium = require("../../database/models/Premium.js");
var import_auditLogRepository = require("../../database/repositories/auditLogRepository.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var auditLogging_command_default = (0, import_command.defineCommand)({
  name: "audit-logging",
  description: "Chooses which server events get logged, and where.",
  category: "settings",
  private: true,
  aliases: ["auditlog", "logging"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages, import_discord.PermissionFlagsBits.EmbedLinks],
  async run(interaction, client) {
    const guild = (0, import_command.inGuild)(interaction);
    const active = await (0, import_Premium.isPremiumActive)(guild.id);
    if (!active) {
      throw new import_errors.UserFacingError(
        "\u{1F451} **Velox Premium Required!**\n**Audit Logs** are only available for Premium servers. Run `/premium` to upgrade!"
      );
    }
    const config = await (0, import_auditLogRepository.getAuditLogConfig)(guild.id);
    await (0, import_discord2.reply)(
      interaction,
      (0, import_moderation.auditPanel)(
        {
          channelId: config?.channelId ?? null,
          enabled: config?.enabledLogs ?? [],
          hint: (0, import_bot.dashboardHint)(client.env, `/guilds/${guild.id}/audit-log`)
        },
        interaction.user.id
      )
    );
  }
});
//# sourceMappingURL=auditLogging.command.js.map