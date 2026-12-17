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
var userInfo_command_exports = {};
__export(userInfo_command_exports, {
  default: () => userInfo_command_default
});
module.exports = __toCommonJS(userInfo_command_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_info = require("../../lib/info/index.js");
var userInfo_command_default = (0, import_command.defineCommand)({
  name: "user-info",
  description: "Shows information about a user.",
  category: "info",
  private: true,
  aliases: ["whois", "ui"],
  options: [{ name: "user", description: "The user to look up. Defaults to you.", type: "user" }],
  async run(interaction) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const member = interaction.guild ? await interaction.guild.members.fetch(target.id).catch(() => null) : null;
    await (0, import_discord2.reply)(interaction, {
      embeds: [(0, import_info.userInfoEmbed)(target, member)],
      components: [
        (0, import_discord2.row)(
          (0, import_discord2.button)({
            id: (0, import_button.customId)("userinfo", "info", target.id, interaction.user.id),
            label: "User info",
            style: import_discord.ButtonStyle.Primary,
            disabled: true
          }),
          (0, import_discord2.button)({
            id: (0, import_button.customId)("userinfo", "avatar", target.id, interaction.user.id),
            label: "Avatar",
            style: import_discord.ButtonStyle.Secondary
          }),
          (0, import_discord2.button)({
            id: (0, import_button.customId)("userinfo", "banner", target.id, interaction.user.id),
            label: "Banner",
            style: import_discord.ButtonStyle.Secondary
          })
        )
      ]
    });
  }
});
//# sourceMappingURL=userInfo.command.js.map