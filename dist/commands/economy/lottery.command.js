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
var lottery_command_exports = {};
__export(lottery_command_exports, {
  default: () => lottery_command_default
});
module.exports = __toCommonJS(lottery_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_lotteryRepository = require("../../database/repositories/lotteryRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_settings = require("../../lib/settings/index.js");
const FREQUENCIES = ["hourly", "daily", "weekly"];
var lottery_command_default = (0, import_settings.recordsSettings)(
  ["lottery.update"],
  (0, import_command.defineCommand)({
    name: "lottery",
    description: "Runs and enters the server lottery.",
    category: "economy",
    guildOnly: true,
    subcommands: [
      {
        name: "info",
        description: "Show the current lottery.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const lottery = await (0, import_lotteryRepository.getLottery)(guild.id);
          if (!lottery) throw new import_errors.UserFacingError("No lottery is set up in this server.");
          const tickets = lottery.entries.reduce((total, entry) => total + entry.tickets, 0);
          const mine = lottery.entries.find((entry) => entry.userId === interaction.user.id)?.tickets ?? 0;
          await (0, import_discord2.reply)(interaction, {
            embeds: [
              (0, import_discord2.embed)({
                category: "economy",
                title: "\u{1F39F}\uFE0F Server lottery",
                fields: [
                  { name: "Prize pool", value: `**${(0, import_format.formatNumber)(lottery.prizePool)}**`, inline: true },
                  { name: "Entry fee", value: (0, import_format.formatNumber)(lottery.entryFee), inline: true },
                  { name: "Winners per draw", value: (0, import_format.formatNumber)(lottery.maxWinners), inline: true },
                  { name: "Tickets sold", value: (0, import_format.formatNumber)(tickets), inline: true },
                  { name: "Your tickets", value: (0, import_format.formatNumber)(mine), inline: true },
                  { name: "Draws", value: (0, import_format.capitalise)(lottery.frequency), inline: true },
                  { name: "Next draw", value: (0, import_format.discordTime)(lottery.nextDrawTime, "R"), inline: true },
                  {
                    name: "Status",
                    value: lottery.isFrozen ? "\u2744\uFE0F Frozen" : lottery.isActive ? "\u{1F7E2} Running" : "\u26AA Stopped",
                    inline: true
                  }
                ]
              })
            ]
          });
        }
      },
      {
        name: "enter",
        private: true,
        description: "Buy lottery tickets.",
        options: [{ name: "tickets", description: "How many tickets to buy.", type: "integer", min: 1, max: 100 }],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const lottery = await (0, import_lotteryRepository.getLottery)(guild.id);
          if (!lottery) throw new import_errors.UserFacingError("No lottery is set up in this server.");
          if (!lottery.isActive) throw new import_errors.UserFacingError("The lottery is not running right now.");
          if (lottery.isFrozen) throw new import_errors.UserFacingError("The lottery is frozen and not accepting entries.");
          const tickets = interaction.options.getInteger("tickets") ?? 1;
          const cost = lottery.entryFee * tickets;
          const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
          const paid = await (0, import_economyRepository.debitWallet)(guild.id, interaction.user.id, cost);
          if (!paid) throw new import_errors.UserFacingError(import_strings.strings.economy.insufficientWallet(cost - account.wallet));
          const updated = await (0, import_lotteryRepository.addEntry)(
            guild.id,
            { userId: interaction.user.id, userTag: interaction.user.username, tickets },
            cost
          );
          if (!updated) {
            await (0, import_economyRepository.adjustWallet)(guild.id, interaction.user.id, cost);
            throw new import_errors.UserFacingError("The lottery closed before your entry landed. You have been refunded.");
          }
          await (0, import_discord2.reply)(interaction, {
            embeds: [
              (0, import_discord2.successEmbed)(
                `You bought **${(0, import_format.formatNumber)(tickets)}** ${tickets === 1 ? "ticket" : "tickets"} for **${(0, import_format.formatNumber)(cost)}**. The prize pool is now **${(0, import_format.formatNumber)(updated.prizePool)}**.`
              )
            ]
          });
        }
      },
      {
        name: "setup",
        private: true,
        permissions: [import_discord.PermissionFlagsBits.ManageGuild],
        description: "Create or reconfigure the lottery.",
        options: [
          { name: "entry-fee", description: "Cost of one ticket.", type: "integer", required: true, min: 1 },
          { name: "channel", description: "Where draws are announced.", type: "channel", required: true },
          {
            name: "frequency",
            description: "How often the draw runs.",
            type: "string",
            choices: FREQUENCIES.map((frequency) => ({ name: frequency, value: frequency }))
          },
          { name: "winners", description: "How many winners per draw.", type: "integer", min: 1, max: 10 },
          { name: "base-pool", description: "Prize money seeded into every round.", type: "integer", min: 0 }
        ],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const channel = (0, import_command.textChannelOption)(interaction, "channel");
          if (!channel?.isTextBased() || !channel.isSendable()) {
            throw new import_errors.UserFacingError("Pick a text channel I can post the results in.");
          }
          (0, import_discord2.requirePostable)(channel, (0, import_language.readerLanguage)(interaction), [import_discord.PermissionFlagsBits.EmbedLinks]);
          const typed = interaction.options.getString("frequency");
          const frequency = FREQUENCIES.find((one) => one === typed) ?? "weekly";
          const basePrizePool = interaction.options.getInteger("base-pool") ?? 0;
          await (0, import_lotteryRepository.saveLottery)(guild.id, {
            isActive: true,
            isFrozen: false,
            entryFee: interaction.options.getInteger("entry-fee", true),
            maxWinners: interaction.options.getInteger("winners") ?? 1,
            frequency,
            basePrizePool,
            nextDrawTime: new Date(Date.now() + (0, import_lotteryRepository.intervalFor)(frequency)),
            announcementChannelId: channel.id,
            lastModifiedBy: interaction.user.id
          });
          await (0, import_discord2.reply)(interaction, {
            embeds: [
              (0, import_discord2.successEmbed)(
                `The lottery is running. It draws ${frequency} in ${channel.toString()}, and the first draw is ${(0, import_format.discordTime)(Date.now() + (0, import_lotteryRepository.intervalFor)(frequency), "R")}. Members join with \`/lottery enter\`.`
              )
            ]
          });
        }
      },
      {
        name: "freeze",
        private: true,
        permissions: [import_discord.PermissionFlagsBits.ManageGuild],
        description: "Pause or resume the lottery.",
        options: [{ name: "frozen", description: "Whether the lottery is frozen.", type: "boolean", required: true }],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const lottery = await (0, import_lotteryRepository.getLottery)(guild.id);
          if (!lottery) throw new import_errors.UserFacingError("No lottery is set up in this server.");
          const frozen = interaction.options.getBoolean("frozen", true);
          await (0, import_lotteryRepository.saveLottery)(guild.id, { isFrozen: frozen, lastModifiedBy: interaction.user.id });
          await (0, import_discord2.reply)(interaction, {
            embeds: [(0, import_discord2.successEmbed)(frozen ? "The lottery is frozen." : "The lottery is running again.")]
          });
        }
      },
      {
        name: "delete",
        private: true,
        permissions: [import_discord.PermissionFlagsBits.ManageGuild],
        description: "Remove the lottery entirely.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const removed = await (0, import_lotteryRepository.deleteLottery)(guild.id);
          if (!removed) throw new import_errors.UserFacingError("No lottery is set up in this server.");
          await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)("The lottery has been deleted.")] });
        }
      }
    ]
  })
);
//# sourceMappingURL=lottery.command.js.map