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
var privacy_command_exports = {};
__export(privacy_command_exports, {
  default: () => privacy_command_default,
  privacyEmbed: () => privacyEmbed
});
module.exports = __toCommonJS(privacy_command_exports);
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_bot = require("../../lib/bot/index.js");
var import_discord = require("../../lib/discord/index.js");
const SENT = {
  off: "The bot isn't sending usage analytics anywhere right now. If it starts, it will keep to the choice below.",
  identified: "When you use a command, button, menu or form, the bot sends which one, when, in which server and whether it worked to an analytics service its owners run. Your Discord user ID, username and picture go with it, kept encrypted for at most 90 days, so the owners can look into problems and abuse.",
  hashed: "When you use a command, button, menu or form, the bot sends which one, when, in which server and whether it worked to an analytics service its owners run. In place of your user ID it sends a code that changes regularly and can't be traced back to you."
};
function privacyEmbed(choice, policyUrl) {
  const lines = [
    SENT[choice.sending],
    "It never sends your messages or anything you type into a command.",
    "",
    choice.optedOut ? "**You're opted out**, so nothing you do is sent. `/privacy opt-in` turns it back on." : "Opt out any time with `/privacy opt-out`. `/privacy erase` also deletes what was already sent.",
    "",
    "This covers the usage analytics only. What servers keep through the bot's features, like levels or warnings, is covered by `/delete-my-data`."
  ];
  if (policyUrl !== null) lines.push("", `The privacy notice: ${policyUrl}`);
  return (0, import_discord.embed)({ category: "info", title: "Usage analytics", description: lines.join("\n") });
}
const ERASED = {
  erased: "Deleted what the usage analytics held about you, and you're opted out from now on. Anything they can no longer link to you expires on its own.",
  failed: "You're opted out from now on, but the analytics service couldn't be reached to delete what it already holds. Run `/privacy erase` again later.",
  off: "You're opted out. The bot isn't sending usage analytics anywhere right now, so there was nothing to delete."
};
var privacy_command_default = (0, import_command.defineCommand)({
  name: "privacy",
  description: "Shows what the bot's usage analytics record about you, and lets you opt out.",
  category: "info",
  private: true,
  cooldown: 5 * import_constants.SECOND_MS,
  subcommands: [
    {
      name: "info",
      description: "Shows what the usage analytics record about you, and whether you're opted out.",
      async run(interaction, client) {
        const site = (0, import_bot.siteUrl)(client.env);
        const policy = site === null ? null : `${site.replace(/\/$/, "")}/privacy`;
        await (0, import_discord.reply)(interaction, {
          embeds: [privacyEmbed(await (0, import_bot.analyticsChoice)(client, interaction.user.id), policy)]
        });
      }
    },
    {
      name: "opt-out",
      description: "Stops sending anything you do with the bot to its usage analytics.",
      async run(interaction, client) {
        await (0, import_bot.chooseAnalytics)(client, interaction.user.id, true);
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.successEmbed)(
              "Done. Nothing you do with the bot is sent to its usage analytics any more. `/privacy opt-in` turns it back on."
            )
          ]
        });
      }
    },
    {
      name: "opt-in",
      description: "Counts your use of the bot in its usage analytics again.",
      async run(interaction, client) {
        await (0, import_bot.chooseAnalytics)(client, interaction.user.id, false);
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_discord.successEmbed)("Thanks. Your use of the bot is counted in its usage analytics again.")]
        });
      }
    },
    {
      name: "erase",
      description: "Deletes what the usage analytics hold about you, and opts you out.",
      async run(interaction, client) {
        await interaction.deferReply();
        const outcome = await (0, import_bot.eraseAnalytics)(client, interaction.user.id);
        await (0, import_discord.reply)(interaction, { embeds: [(0, import_discord.successEmbed)(ERASED[outcome])] });
      }
    }
  ]
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  privacyEmbed
});
//# sourceMappingURL=privacy.command.js.map