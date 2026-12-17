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
var accountInfo_command_exports = {};
__export(accountInfo_command_exports, {
  default: () => accountInfo_command_default
});
module.exports = __toCommonJS(accountInfo_command_exports);
var import_command = require("../../core/command.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
var accountInfo_command_default = (0, import_command.defineCommand)({
  name: "economy-info",
  description: "Detailed economy information.",
  category: "economy",
  private: true,
  guildOnly: true,
  subcommands: [
    {
      name: "account",
      description: "Everything about one account.",
      options: [{ name: "user", description: "Whose account. Defaults to you.", type: "user" }],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user") ?? interaction.user;
        const account = await (0, import_economyRepository.requireAccount)(guild.id, target.id);
        const pet = account.pet;
        const petLine = pet && pet.petId !== null ? (() => {
          const happiness = (0, import_economy.decayValue)(pet.happiness, pet.lastWalked);
          const hunger = (0, import_economy.decayValue)(pet.hunger, pet.lastFed);
          const status = (0, import_economy.petStatus)(happiness, hunger);
          return `${pet.emoji ?? ""} **${pet.name ?? "Unnamed"}** \u2014 ${status.emoji} ${status.mood}`;
        })() : "No pet";
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.embed)({
              category: "economy",
              title: `\u{1F45B} ${target.username}'s account`,
              fields: [
                { name: "Wallet", value: `**${(0, import_format.formatNumber)(account.wallet)}**`, inline: true },
                { name: "Bank", value: `**${(0, import_format.formatNumber)(account.bank)}**`, inline: true },
                { name: "Net worth", value: `**${(0, import_format.formatNumber)(account.wallet + account.bank)}**`, inline: true },
                { name: "Job", value: `${account.job} \xB7 level ${String(account.jobLevel)}`, inline: true },
                {
                  name: "Daily streak",
                  value: `${(0, import_format.formatNumber)(account.dailyStreak)} ${account.dailyStreak === 1 ? "day" : "days"}`,
                  inline: true
                },
                { name: "Shifts worked", value: (0, import_format.formatNumber)(account.worked), inline: true },
                {
                  name: "Robberies",
                  value: `\u2705 ${account.robberySuccess} \xB7 \u274C ${account.robberyFailed}`,
                  inline: true
                },
                {
                  name: "Heists",
                  value: `\u2705 ${account.heistSuccess} \xB7 \u274C ${account.heistFailed}`,
                  inline: true
                },
                { name: "Times gambled", value: (0, import_format.formatNumber)(account.gambled), inline: true },
                {
                  name: "House",
                  value: account.house ? `${account.house.emoji} ${account.house.name}` : "None",
                  inline: true
                },
                {
                  name: `Businesses (${account.businesses.length})`,
                  value: account.businesses.map((entry) => `${entry.emoji} ${entry.name}`).join(", ") || "None",
                  inline: true
                },
                { name: "Pet", value: petLine, inline: true },
                {
                  name: "Inventory",
                  value: account.inventory.length === 0 ? "Empty" : `${String(account.inventory.length)} kinds of item`,
                  inline: true
                },
                { name: "Account opened", value: (0, import_format.discordTime)(account.createdAt, "D"), inline: true }
              ],
              thumbnail: target.displayAvatarURL()
            })
          ]
        });
      }
    },
    {
      name: "server",
      description: "Economy totals across this server.",
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const totals = await (0, import_economyRepository.getGuildTotals)(guild.id);
        const icon = guild.iconURL();
        await (0, import_discord.reply)(interaction, {
          embeds: [
            (0, import_discord.embed)({
              category: "economy",
              title: `\u{1F3E6} ${guild.name}'s economy`,
              fields: [
                { name: "Accounts", value: (0, import_format.formatNumber)(totals.accounts), inline: true },
                { name: "In wallets", value: (0, import_format.formatNumber)(totals.wallet), inline: true },
                { name: "In banks", value: (0, import_format.formatNumber)(totals.bank), inline: true },
                { name: "Total in circulation", value: (0, import_format.formatNumber)(totals.wallet + totals.bank), inline: true },
                {
                  name: "Average net worth",
                  value: (0, import_format.formatNumber)(
                    totals.accounts > 0 ? Math.round((totals.wallet + totals.bank) / totals.accounts) : 0
                  ),
                  inline: true
                },
                {
                  name: "Richest",
                  value: totals.richest ? (0, import_format.mentionOf)(totals.richest.userId) : "Nobody yet",
                  inline: true
                }
              ],
              ...icon === null ? {} : { thumbnail: icon }
            })
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=accountInfo.command.js.map