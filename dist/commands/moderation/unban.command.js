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
var unban_command_exports = {};
__export(unban_command_exports, {
  default: () => unban_command_default
});
module.exports = __toCommonJS(unban_command_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
const SNOWFLAKE = /^\d{17,20}$/;
var unban_command_default = (0, import_command.defineCommand)({
  name: "unban",
  description: "Unbans a user by ID.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.BanMembers],
  botPermissions: [import_discord.PermissionFlagsBits.BanMembers],
  options: [
    { name: "user-id", description: "The ID of the banned user.", type: "string", required: true },
    { name: "reason", description: "Why they are being unbanned.", type: "string" }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const userId = interaction.options.getString("user-id", true).replace(/\D/g, "");
    const reason = interaction.options.getString("reason") ?? import_moderation.DEFAULT_REASON;
    if (!SNOWFLAKE.test(userId)) throw new import_errors.UserFacingError("That is not a valid user ID.");
    const unbanned = await (0, import_moderation.unbanUser)(guild, userId, (0, import_moderation.moderatorOf)(interaction.user), reason);
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_moderation.actionEmbed)({
          action: "User unbanned",
          emoji: import_theme.theme.emoji.success,
          guild,
          target: unbanned,
          moderator: interaction.user,
          reason
        })
      ]
    });
  }
});
//# sourceMappingURL=unban.command.js.map