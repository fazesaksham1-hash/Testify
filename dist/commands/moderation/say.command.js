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
var say_command_exports = {};
__export(say_command_exports, {
  default: () => say_command_default
});
module.exports = __toCommonJS(say_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var say_command_default = (0, import_command.defineCommand)({
  name: "say",
  description: "Sends a message through the bot.",
  category: "moderation",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuild],
  botPermissions: [import_discord.PermissionFlagsBits.SendMessages],
  options: [
    { name: "message", description: "What to say.", type: "string", required: true, maxLength: 2e3 },
    { name: "channel", description: "Where to say it. Defaults to this channel.", type: "channel" },
    { name: "as-embed", description: "Send it inside an embed.", type: "boolean" }
  ],
  async run(interaction) {
    const message = interaction.options.getString("message", true);
    if ((0, import_moderation.containsProfanity)(message)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    const target = (0, import_command.textChannelOption)(interaction, "channel") ?? (0, import_command.inTextChannel)(interaction);
    if (!target.isTextBased() || !target.isSendable()) {
      throw new import_errors.UserFacingError("I cannot send messages in that channel.");
    }
    const asEmbed = interaction.options.getBoolean("as-embed") ?? false;
    (0, import_discord2.requirePostable)(target, (0, import_language.readerLanguage)(interaction), asEmbed ? [import_discord.PermissionFlagsBits.EmbedLinks] : []);
    await target.send(
      asEmbed ? { embeds: [(0, import_discord2.embed)({ category: "moderation", description: message })] } : { content: message, allowedMentions: { parse: [] } }
    );
    await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Message sent in ${target}.`)] });
  }
});
//# sourceMappingURL=say.command.js.map