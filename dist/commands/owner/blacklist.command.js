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
var blacklist_command_exports = {};
__export(blacklist_command_exports, {
  default: () => blacklist_command_default
});
module.exports = __toCommonJS(blacklist_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_blacklistRepository = require("../../database/repositories/blacklistRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var blacklist_command_default = (0, import_command.defineCommand)({
  name: "blacklist",
  description: "Blocks users from using the bot.",
  category: "owner",
  private: true,
  ownerOnly: true,
  subcommands: [
    {
      name: "add",
      description: "Blacklist a user.",
      options: [
        { name: "user", description: "Who to blacklist.", type: "user", required: true },
        { name: "reason", description: "Why.", type: "string" }
      ],
      async run(interaction, client) {
        const target = interaction.options.getUser("user", true);
        (0, import_moderation.assertBlacklistable)(client, target.id);
        await (0, import_blacklistRepository.addToBlacklist)(target.id, interaction.options.getString("reason") ?? "No reason provided");
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_discord.successEmbed)(`${target} has been blacklisted.`)]
        });
      }
    },
    {
      name: "remove",
      description: "Remove a user from the blacklist.",
      options: [{ name: "user", description: "Who to unblock.", type: "user", required: true }],
      async run(interaction) {
        const target = interaction.options.getUser("user", true);
        const removed = await (0, import_blacklistRepository.removeFromBlacklist)(target.id);
        if (!removed) throw new import_errors.UserFacingError("That user is not blacklisted.");
        await (0, import_discord.reply)(interaction, {
          embeds: [(0, import_discord.successEmbed)(`${target} has been removed from the blacklist.`)]
        });
      }
    },
    {
      name: "list",
      description: "Show everyone on the blacklist.",
      async run(interaction) {
        const entries = await (0, import_blacklistRepository.listBlacklist)(25);
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.embed)({
              category: "owner",
              title: `Blacklist (${entries.length})`,
              description: entries.map((entry) => `<@${entry.userId}> \u2014 ${entry.reason} (${(0, import_format.discordTime)(entry.createdAt, "R")})`).join("\n") || "Nobody is blacklisted."
            })
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=blacklist.command.js.map