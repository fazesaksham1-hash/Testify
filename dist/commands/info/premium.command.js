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
var premium_command_exports = {};
__export(premium_command_exports, {
  default: () => premium_command_default
});
module.exports = __toCommonJS(premium_command_exports);
var import_command = require("../../core/command.js");
var import_Premium = require("../../database/models/Premium.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var premium_command_default = (0, import_command.defineCommand)({
  name: "premium",
  description: "View Velox Premium plans and check your server's subscription status.",
  category: "info",
  async run(interaction) {
    const guildId = interaction.guildId;
    const active = await (0, import_Premium.isPremiumActive)(guildId);
    const record = guildId ? await import_Premium.PremiumModel.findOne({ targetId: guildId }) : null;
    const statusText = active && record ? `\u2705 **Active** \u2014 Expires ${(0, import_format.discordTime)(record.expiresAt, "R")}` : "\u274C **Not Active** (Free Plan)";
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "info",
          title: "\u{1F451} Velox Premium Subscription",
          description: [
            `**Server Status:** ${statusText}`,
            "",
            "### \u{1F512} Premium Features Included:",
            "\u2022 **Audit Logs** \u2014 Complete server activity & moderation logs",
            "\u2022 **Leveling & Rank Cards** \u2014 XP system, leaderboards & role rewards",
            "\u2022 **Anti-Raid & AutoMod** \u2014 Advanced spam & raid protection",
            "\u2022 **Temp Voice Channels** \u2014 Join-to-Create private voice rooms",
            "",
            "### \u{1F4B3} Plans & Pricing:",
            "\u2022 **Monthly Plan:** \u20B949 / month",
            "\u2022 **Yearly Plan:** \u20B9199 / year *(Save 65%)*",
            "",
            "\u{1F449} **How to Buy:** Join our [Support Server](https://discord.gg) or visit our [Web Dashboard](https://bot-hosting.cloud) to activate instantly via UPI!"
          ].join("\n")
        })
      ]
    });
  }
});
//# sourceMappingURL=premium.command.js.map