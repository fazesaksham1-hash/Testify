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
var suggest_command_exports = {};
__export(suggest_command_exports, {
  default: () => suggest_command_default
});
module.exports = __toCommonJS(suggest_command_exports);
var import_strings = require("../../config/strings.js");
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var suggest_command_default = (0, import_command.defineCommand)({
  name: "suggest",
  description: "Sends a suggestion to the developers.",
  category: "developer",
  private: true,
  cooldown: 6e4,
  options: [{ name: "suggestion", description: "Your idea.", type: "string", required: true, maxLength: 1500 }],
  async run(interaction, client) {
    const channelId = client.env.CHANNEL_SUGGESTION_LOG;
    if (channelId === void 0) throw new import_errors.SetupError("Suggestions are not configured on this instance.");
    const suggestion = interaction.options.getString("suggestion", true);
    if ((0, import_moderation.containsProfanity)(suggestion)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    const user = (0, import_bot.loggedUser)(interaction.user);
    const landed = await (0, import_bot.postToLogChannel)(client, channelId, {
      embeds: [
        (0, import_discord.embed)({
          colour: import_theme.theme.colours.info,
          author: (0, import_bot.logAuthor)(user),
          title: "\u{1F4A1} Suggestion",
          description: suggestion,
          fields: [{ name: "Suggested by", value: (0, import_bot.loggedUserText)(user), inline: true }, ...(0, import_bot.placeFields)(interaction)],
          thumbnail: user.avatarUrl
        })
      ],
      allowedMentions: { parse: [] }
    });
    if (!landed) throw new import_errors.SetupError("Suggestions are set up with a channel the bot cannot post in.");
    await (0, import_discord.reply)(interaction, {
      embeds: [(0, import_discord.successEmbed)("Thanks. Your suggestion has been sent.")]
    });
  }
});
//# sourceMappingURL=suggest.command.js.map