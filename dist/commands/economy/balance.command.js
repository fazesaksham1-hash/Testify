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
var balance_command_exports = {};
__export(balance_command_exports, {
  default: () => balance_command_default
});
module.exports = __toCommonJS(balance_command_exports);
var import_strings = require("../../config/strings.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var balance_command_default = (0, import_command.defineCommand)({
  name: "balance",
  description: "Shows a wallet and bank balance.",
  category: "economy",
  private: true,
  aliases: ["bal", "money"],
  guildOnly: true,
  options: [{ name: "user", description: "Whose balance to check. Defaults to you.", type: "user" }],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user") ?? interaction.user;
    if (target.bot) throw new import_errors.UserFacingError(import_strings.strings.economy.botTarget);
    const account = await (0, import_economyRepository.findAccount)(guild.id, target.id);
    if (!account) {
      throw new import_errors.UserFacingError(
        target.id === interaction.user.id ? import_strings.strings.economy.noAccount : import_strings.strings.economy.targetNoAccount(target.username)
      );
    }
    await (0, import_discord.reply)(
      interaction,
      (0, import_economy.balancePanel)(
        {
          wallet: account.wallet,
          bank: account.bank,
          username: target.username,
          avatarUrl: target.displayAvatarURL(),
          own: target.id === interaction.user.id,
          dailyReady: (0, import_economy.dailyReady)(account.lastDaily)
        },
        interaction.user.id
      )
    );
  }
});
//# sourceMappingURL=balance.command.js.map