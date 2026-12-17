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
var give_command_exports = {};
__export(give_command_exports, {
  default: () => give_command_default
});
module.exports = __toCommonJS(give_command_exports);
var import_discord = require("discord.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var give_command_default = (0, import_command.defineCommand)({
  name: "give",
  description: "Grants currency or XP to a member.",
  category: "economy",
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.Administrator],
  subcommands: [
    {
      name: "currency",
      description: "Add money to a member's balance.",
      options: [
        { name: "user", description: "Who to give money to.", type: "user", required: true },
        { name: "amount", description: "How much to give.", type: "integer", required: true, min: 1 },
        {
          name: "destination",
          description: "Wallet or bank.",
          type: "string",
          choices: [
            { name: "wallet", value: "wallet" },
            { name: "bank", value: "bank" }
          ]
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const amount = interaction.options.getInteger("amount", true);
        if (target.bot) throw new import_errors.UserFacingError(import_strings.strings.economy.botTarget);
        if (amount <= 0) throw new import_errors.UserFacingError(import_strings.strings.economy.amountPositive);
        const destination = interaction.options.getString("destination") ?? "wallet";
        const updated = destination === "bank" ? await (0, import_economyRepository.adjustBank)(guild.id, target.id, amount) : await (0, import_economyRepository.adjustWallet)(guild.id, target.id, amount);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.successEmbed)(
              `Gave **${(0, import_format.formatNumber)(amount)}** to ${target}'s ${destination}.
New balance: **${(0, import_format.formatNumber)(updated.wallet + updated.bank)}**.`
            )
          ]
        });
      }
    },
    {
      name: "xp",
      description: "Add XP to a member.",
      options: [
        { name: "user", description: "Who to give XP to.", type: "user", required: true },
        { name: "amount", description: "How much XP to give.", type: "integer", required: true, min: 1 }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const target = interaction.options.getUser("user", true);
        const amount = interaction.options.getInteger("amount", true);
        if (target.bot) throw new import_errors.UserFacingError(import_strings.strings.economy.botTarget);
        const updated = await (0, import_levelRepository.addXp)(guild.id, target.id, amount);
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.successEmbed)(`Gave **${(0, import_format.formatNumber)(amount)}** XP to ${target}. They are now level **${updated.level}**.`)
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=give.command.js.map