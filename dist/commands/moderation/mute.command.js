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
var mute_command_exports = {};
__export(mute_command_exports, {
  default: () => mute_command_default
});
module.exports = __toCommonJS(mute_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var mute_command_default = (0, import_command.defineCommand)({
  name: "mute",
  description: "Times a member out.",
  category: "moderation",
  aliases: ["timeout"],
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ModerateMembers],
  botPermissions: [import_discord.PermissionFlagsBits.ModerateMembers],
  options: [
    { name: "user", description: "The member to time out.", type: "user", required: true },
    { name: "duration", description: "How long, for example 10m, 2h or 3d.", type: "string", required: true },
    { name: "reason", description: "Why they are being timed out.", type: "string" }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? import_moderation.DEFAULT_REASON;
    const durationMs = (0, import_format.parseDuration)(interaction.options.getString("duration", true));
    if (durationMs === null) {
      throw new import_errors.UserFacingError("That duration is not valid. Try something like `10m`, `2h` or `3d`.");
    }
    const member = await guild.members.fetch(target.id).catch(() => null);
    if (!member) throw new import_errors.UserFacingError(import_strings.strings.moderation.memberNotFound);
    (0, import_moderation.assertModeratable)(interaction, member);
    const { notified: delivered } = await (0, import_moderation.timeoutMember)(
      guild,
      member,
      (0, import_moderation.moderatorOf)(interaction.user),
      durationMs,
      reason
    );
    await (0, import_discord2.reply)(interaction, {
      embeds: [(0, import_moderation.timedOutEmbed)({ guild, target, moderator: interaction.user, reason, durationMs, notified: delivered })]
    });
  }
});
//# sourceMappingURL=mute.command.js.map