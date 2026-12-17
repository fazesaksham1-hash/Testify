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
var givePremium_command_exports = {};
__export(givePremium_command_exports, {
  default: () => givePremium_command_default
});
module.exports = __toCommonJS(givePremium_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_Premium = require("../../database/models/Premium.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var givePremium_command_default = (0, import_command.defineCommand)({
  name: "give-premium",
  description: "Manage Velox Premium subscriptions for servers.",
  category: "owner",
  private: true,
  ownerOnly: true,
  subcommands: [
    {
      name: "add",
      description: "Grant Velox Premium to a server.",
      options: [
        { name: "server_id", description: "Server (Guild) ID to activate.", type: "string", required: true },
        { name: "days", description: "Duration in days (e.g. 30 or 365).", type: "integer", required: true }
      ],
      async run(interaction) {
        const targetId = interaction.options.getString("server_id", true).trim();
        const days = interaction.options.getInteger("days", true);
        if (days <= 0) throw new import_errors.UserFacingError("Days must be greater than 0.");
        const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1e3);
        await import_Premium.PremiumModel.findOneAndUpdate(
          { targetId },
          { targetId, expiresAt, planName: "Velox Premium" },
          { upsert: true, new: true }
        );
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.successEmbed)(
              `\u{1F451} **Velox Premium** activated for \`${targetId}\` for **${days} days** (Expires ${(0, import_format.discordTime)(expiresAt, "R")}).`
            )
          ]
        });
      }
    },
    {
      name: "remove",
      description: "Revoke Velox Premium from a server.",
      options: [{ name: "server_id", description: "Server (Guild) ID to revoke.", type: "string", required: true }],
      async run(interaction) {
        const targetId = interaction.options.getString("server_id", true).trim();
        const deleted = await import_Premium.PremiumModel.findOneAndDelete({ targetId });
        if (!deleted) throw new import_errors.UserFacingError("That server does not have an active subscription.");
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_discord.successEmbed)(`Removed Velox Premium from \`${targetId}\`.`)]
        });
      }
    },
    {
      name: "list",
      description: "List all active premium servers.",
      async run(interaction) {
        const list = await import_Premium.PremiumModel.find({ expiresAt: { $gt: /* @__PURE__ */ new Date() } }).limit(25);
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.embed)({
              category: "owner",
              title: `Active Premium Subscriptions (${list.length})`,
              description: list.map((item) => `\u2022 \`${item.targetId}\` \u2014 expires ${(0, import_format.discordTime)(item.expiresAt, "R")}`).join("\n") || "No active subscriptions."
            })
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=givePremium.command.js.map