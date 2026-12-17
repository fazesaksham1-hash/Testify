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
var withdraw_command_exports = {};
__export(withdraw_command_exports, {
  default: () => withdraw_command_default
});
module.exports = __toCommonJS(withdraw_command_exports);
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
var withdraw_command_default = (0, import_command.defineCommand)({
  name: "withdraw",
  description: "Moves money from the bank into your wallet.",
  category: "economy",
  private: true,
  aliases: ["with"],
  guildOnly: true,
  options: [{ name: "amount", description: "An amount, or `all`. Leave blank to pick from buttons.", type: "string" }],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
    const typed = interaction.options.getString("amount");
    if (typed === null) {
      await (0, import_discord.reply)(interaction, (0, import_economy.amountPanel)("wit", account, interaction.user.id));
      return;
    }
    const amount = (0, import_format.resolveAmount)(typed, account.bank);
    const updated = await (0, import_economyRepository.withdraw)(guild.id, interaction.user.id, amount);
    if (!updated) throw new import_errors.UserFacingError(import_strings.strings.economy.insufficientBank(amount - account.bank));
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.successEmbed)(
          `Withdrew **${(0, import_format.formatNumber)(amount)}**.
Wallet: **${(0, import_format.formatNumber)(updated.wallet)}** \u2022 Bank: **${(0, import_format.formatNumber)(updated.bank)}**`
        )
      ]
    });
  }
});
//# sourceMappingURL=withdraw.command.js.map