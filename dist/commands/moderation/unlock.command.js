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
var unlock_command_exports = {};
__export(unlock_command_exports, {
  default: () => unlock_command_default
});
module.exports = __toCommonJS(unlock_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var unlock_command_default = (0, import_command.defineCommand)({
  name: "unlock",
  description: "Lets everyone send messages in a channel again.",
  category: "moderation",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageChannels],
  botPermissions: [import_discord.PermissionFlagsBits.ManageRoles],
  options: [
    {
      name: "channel",
      description: "The channel to unlock. Defaults to this one.",
      type: "channel"
    },
    { name: "reason", description: "Why the channel is being unlocked.", type: "string" }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const channel = (0, import_command.channelOption)(interaction, "channel") ?? (0, import_command.inTextChannel)(interaction);
    const reason = interaction.options.getString("reason") ?? import_moderation.DEFAULT_REASON;
    await (0, import_moderation.setLocked)(channel, guild, false, `${interaction.user.username}: ${reason}`);
    await (0, import_discord2.reply)(interaction, {
      embeds: [
        (0, import_discord2.embed)({
          category: "moderation",
          title: "\u{1F513} Channel unlocked",
          description: `${channel} has been unlocked.`,
          fields: [{ name: "Reason", value: reason }]
        })
      ]
    });
  }
});
//# sourceMappingURL=unlock.command.js.map