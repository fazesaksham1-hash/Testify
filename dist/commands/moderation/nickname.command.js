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
var nickname_command_exports = {};
__export(nickname_command_exports, {
  default: () => nickname_command_default
});
module.exports = __toCommonJS(nickname_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var nickname_command_default = (0, import_command.defineCommand)({
  name: "nickname",
  description: "Changes or clears a member's nickname.",
  category: "moderation",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageNicknames],
  botPermissions: [import_discord.PermissionFlagsBits.ManageNicknames],
  options: [
    { name: "user", description: "The member to rename.", type: "user", required: true },
    {
      name: "nickname",
      description: "The new nickname. Leave empty to clear it.",
      type: "string",
      maxLength: 32
    }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user", true);
    const nickname = interaction.options.getString("nickname");
    if (nickname !== null && (0, import_moderation.containsProfanity)(nickname)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    const member = await guild.members.fetch(target.id).catch(() => null);
    if (!member) throw new import_errors.UserFacingError(import_strings.strings.moderation.memberNotFound);
    if (member.id !== interaction.user.id) (0, import_moderation.assertModeratable)(interaction, member);
    if (!member.manageable) throw new import_errors.UserFacingError(import_strings.strings.moderation.notModeratable);
    await member.setNickname(nickname, `Changed by ${interaction.user.username}`);
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_discord2.successEmbed)(
          nickname === null ? `Cleared ${target}'s nickname.` : `${target}'s nickname is now **${nickname}**.`
        )
      ]
    });
  }
});
//# sourceMappingURL=nickname.command.js.map