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
var balance_exports = {};
__export(balance_exports, {
  default: () => balance_default
});
module.exports = __toCommonJS(balance_exports);
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_economy = require("../lib/economy/index.js");
var balance_default = (0, import_button.defineButton)({
  id: import_economy.BALANCE_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (interaction.guild === null) return;
    if (!interaction.isButton()) return;
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const account = await (0, import_economyRepository.requireAccount)(guildId, userId);
    const view = (note) => ({
      wallet: account.wallet,
      bank: account.bank,
      username: interaction.user.username,
      avatarUrl: interaction.user.displayAvatarURL(),
      own: true,
      dailyReady: (0, import_economy.dailyReady)(account.lastDaily),
      ...note !== void 0 ? { note } : {}
    });
    switch (context.action) {
      case "daily": {
        const result = await (0, import_economy.claimDaily)(guildId, userId);
        if (!result.claimed) throw new import_errors.UserFacingError(result.message);
        const updated = await (0, import_economyRepository.requireAccount)(guildId, userId);
        await interaction.update(
          (0, import_economy.balancePanel)(
            {
              wallet: updated.wallet,
              bank: updated.bank,
              username: interaction.user.username,
              avatarUrl: interaction.user.displayAvatarURL(),
              own: true,
              dailyReady: (0, import_economy.dailyReady)(updated.lastDaily),
              note: result.message
            },
            userId
          )
        );
        return;
      }
      case "shop":
        await interaction.update((0, import_economy.shopScreen)({ section: "items", from: "balance" }, (0, import_economy.balancesOf)(account), userId));
        return;
      case "inv":
        await interaction.update((0, import_economy.inventoryScreen)(account, interaction.user.username, userId));
        return;
      case "refresh":
        await interaction.update((0, import_economy.balancePanel)(view(), userId));
        return;
      case "dep":
      case "wit":
        await interaction.update((0, import_economy.amountPanel)(context.action, account, userId, "balance"));
        return;
      default:
        return;
    }
  }
});
//# sourceMappingURL=balance.js.map