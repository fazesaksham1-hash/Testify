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
var bugReport_command_exports = {};
__export(bugReport_command_exports, {
  default: () => bugReport_command_default
});
module.exports = __toCommonJS(bugReport_command_exports);
var import_theme = require("../../config/theme.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
var bugReport_command_default = (0, import_command.defineCommand)({
  name: "bug-report",
  description: "Reports a bug to the developers.",
  category: "developer",
  private: true,
  cooldown: 6e4,
  options: [
    { name: "summary", description: "What went wrong.", type: "string", required: true, maxLength: 200 },
    { name: "details", description: "Steps to reproduce it.", type: "string", required: true, maxLength: 1500 }
  ],
  async run(interaction, client) {
    const channelId = client.env.CHANNEL_BUG_REPORT_LOG;
    if (channelId === void 0) throw new import_errors.SetupError("Bug reporting is not configured on this instance.");
    const user = (0, import_bot.loggedUser)(interaction.user);
    const landed = await (0, import_bot.postToLogChannel)(client, channelId, {
      embeds: [
        (0, import_discord.embed)({
          colour: import_theme.theme.colours.notice,
          author: (0, import_bot.logAuthor)(user),
          title: "\u{1F41B} Bug report",
          description: `### ${interaction.options.getString("summary", true)}
${interaction.options.getString("details", true)}`,
          fields: [{ name: "Reported by", value: (0, import_bot.loggedUserText)(user), inline: true }, ...(0, import_bot.placeFields)(interaction)],
          thumbnail: user.avatarUrl
        })
      ],
      allowedMentions: { parse: [] }
    });
    if (!landed) throw new import_errors.SetupError("Bug reporting is set up with a channel the bot cannot post in.");
    await (0, import_discord.reply)(interaction, {
      embeds: [(0, import_discord.successEmbed)("Thanks. Your report has been sent.")]
    });
  }
});
//# sourceMappingURL=bugReport.command.js.map