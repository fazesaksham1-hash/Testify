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
var impersonate_command_exports = {};
__export(impersonate_command_exports, {
  default: () => impersonate_command_default
});
module.exports = __toCommonJS(impersonate_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var impersonate_command_default = (0, import_command.defineCommand)({
  name: "impersonate",
  description: "Sends a message through a webhook that looks like another member.",
  category: "community",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageWebhooks],
  botPermissions: [import_discord.PermissionFlagsBits.ManageWebhooks],
  cooldown: 1e4,
  options: [
    { name: "user", description: "Who to impersonate.", type: "user", required: true },
    { name: "message", description: "What they should say.", type: "string", required: true, maxLength: 1500 }
  ],
  async run(interaction) {
    const channel = (0, import_command.inTextChannel)(interaction);
    if (!("createWebhook" in channel)) throw new import_errors.UserFacingError("I cannot create a webhook in this channel.");
    const content = interaction.options.getString("message", true);
    if ((0, import_moderation.containsProfanity)(content)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    const target = interaction.options.getUser("user", true);
    const member = interaction.guild ? await interaction.guild.members.fetch(target.id).catch(() => null) : null;
    const webhook = await channel.createWebhook({
      name: member?.displayName ?? target.username,
      avatar: target.displayAvatarURL(),
      reason: `Impersonation requested by ${interaction.user.username}`
    });
    try {
      await webhook.send({ content, allowedMentions: { parse: [] } });
    } finally {
      await webhook.delete(`Impersonation cleanup`).catch(() => null);
    }
    await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("Message sent.")] });
  }
});
//# sourceMappingURL=impersonate.command.js.map