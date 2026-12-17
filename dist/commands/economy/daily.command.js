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
var daily_command_exports = {};
__export(daily_command_exports, {
  default: () => daily_command_default
});
module.exports = __toCommonJS(daily_command_exports);
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var daily_command_default = (0, import_command.defineCommand)({
  name: "daily",
  description: "Claims your daily reward.",
  category: "economy",
  private: true,
  guildOnly: true,
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const result = await (0, import_economy.claimDaily)(guild.id, interaction.user.id);
    if (!result.claimed) throw new import_errors.UserFacingError(result.message);
    const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
    await (0, import_discord.reply)(
      interaction,
      (0, import_economy.balancePanel)(
        {
          wallet: account.wallet,
          bank: account.bank,
          username: interaction.user.username,
          avatarUrl: interaction.user.displayAvatarURL(),
          own: true,
          dailyReady: (0, import_economy.dailyReady)(account.lastDaily),
          note: result.message
        },
        interaction.user.id
      )
    );
  }
});
//# sourceMappingURL=daily.command.js.map