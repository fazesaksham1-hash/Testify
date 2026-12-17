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
var announce_command_exports = {};
__export(announce_command_exports, {
  default: () => announce_command_default
});
module.exports = __toCommonJS(announce_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var announce_command_default = (0, import_command.defineCommand)({
  name: "announce",
  description: "Posts an announcement embed in a channel.",
  category: "moderation",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages, import_discord.PermissionFlagsBits.EmbedLinks],
  options: [
    {
      name: "channel",
      description: "Where to post the announcement.",
      type: "channel",
      required: true
    },
    { name: "title", description: "The announcement title.", type: "string", maxLength: 256 },
    { name: "description", description: "The announcement body.", type: "string", maxLength: 2e3 },
    { name: "color", description: "The embed colour.", type: "string", choices: import_discord2.COLOUR_CHOICES },
    { name: "ping-everyone", description: "Mention @everyone with the announcement.", type: "boolean" }
  ],
  async run(interaction) {
    const channel = (0, import_command.textChannelOption)(interaction, "channel");
    if (!channel?.isTextBased() || !channel.isSendable()) {
      throw new import_errors.UserFacingError("Pick a text channel I can send messages in.");
    }
    (0, import_discord2.requirePostable)(channel, (0, import_language.readerLanguage)(interaction), [import_discord.PermissionFlagsBits.EmbedLinks]);
    const mentions = interaction.options.getBoolean("ping-everyone") ?? false ? "everyone" : "none";
    const problem = (0, import_moderation.mentionProblem)(channel, (0, import_command.inGuild)(interaction), (0, import_command.asMember)(interaction), mentions);
    if (problem !== null) throw new import_errors.UserFacingError(problem);
    await channel.send(
      (0, import_moderation.announcementMessage)({
        style: "embed",
        title: interaction.options.getString("title") ?? void 0,
        message: interaction.options.getString("description") ?? "*No description provided.*",
        colour: (0, import_discord2.resolveColour)(interaction.options.getString("color")),
        mentions,
        by: { name: interaction.user.username, avatarUrl: interaction.user.displayAvatarURL() }
      })
    );
    await (0, import_discord2.reply)(interaction, {
      embeds: [(0, import_discord2.successEmbed)(`Announcement posted in ${channel}.`)]
    });
  }
});
//# sourceMappingURL=announce.command.js.map