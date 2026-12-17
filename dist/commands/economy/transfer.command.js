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
var transfer_command_exports = {};
__export(transfer_command_exports, {
  default: () => transfer_command_default
});
module.exports = __toCommonJS(transfer_command_exports);
var import_constants = require("../../config/constants.js");
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var transfer_command_default = (0, import_command.defineCommand)({
  name: "transfer",
  description: "Sends money from your wallet to someone else.",
  category: "economy",
  guildOnly: true,
  cooldown: 5e3,
  options: [
    { name: "user", description: "Who to pay.", type: "user", required: true },
    { name: "amount", description: "An amount, or `all`.", type: "string", required: true }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user", true);
    if (target.id === interaction.user.id) throw new import_errors.UserFacingError(import_strings.strings.economy.selfTarget);
    if (target.bot) throw new import_errors.UserFacingError(import_strings.strings.economy.botTarget);
    const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
    const amount = (0, import_format.resolveAmount)(interaction.options.getString("amount", true), account.wallet);
    if (amount < import_constants.ECONOMY.transferMin) throw new import_errors.UserFacingError(import_strings.strings.economy.amountPositive);
    const moved = await (0, import_economyRepository.transfer)(guild.id, interaction.user.id, target.id, amount);
    if (!moved) throw new import_errors.UserFacingError(import_strings.strings.economy.insufficientWallet(amount - account.wallet));
    await (0, import_discord.reply)(interaction, { embeds: [(0, import_discord.successEmbed)(`Sent **${(0, import_format.formatNumber)(amount)}** to ${target}.`)] });
  }
});
//# sourceMappingURL=transfer.command.js.map