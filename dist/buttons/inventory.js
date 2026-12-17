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
var inventory_exports = {};
__export(inventory_exports, {
  BALANCE_PANEL_ID: () => import_economy.BALANCE_PANEL_ID,
  default: () => inventory_default
});
module.exports = __toCommonJS(inventory_exports);
var import_node_crypto = require("node:crypto");
var import_button = require("../core/button.js");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_economy = require("../lib/economy/index.js");
var inventory_default = (0, import_button.defineButton)({
  id: import_economy.INVENTORY_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (interaction.guild === null) return;
    if (!interaction.isButton()) return;
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const username = interaction.user.username;
    switch (context.action) {
      case "use": {
        const [itemId = "", rawPage = "0"] = context.args;
        const result = await (0, import_economy.useItem)(guildId, userId, itemId, (min, max) => (0, import_node_crypto.randomInt)(min, max + 1));
        const updated = await (0, import_economyRepository.requireAccount)(guildId, userId);
        await interaction.update(
          (0, import_economy.inventoryScreen)(updated, username, userId, Number.parseInt(rawPage, 10) || 0, result.message)
        );
        return;
      }
      case "page": {
        const [rawPage = "0"] = context.args;
        const account = await (0, import_economyRepository.requireAccount)(guildId, userId);
        await interaction.update((0, import_economy.inventoryScreen)(account, username, userId, Number.parseInt(rawPage, 10) || 0));
        return;
      }
      case "shop": {
        const account = await (0, import_economyRepository.requireAccount)(guildId, userId);
        await interaction.update((0, import_economy.shopScreen)({ section: "items" }, (0, import_economy.balancesOf)(account), userId));
        return;
      }
      case "bal": {
        const account = await (0, import_economyRepository.requireAccount)(guildId, userId);
        await interaction.update(
          (0, import_economy.balancePanel)(
            {
              wallet: account.wallet,
              bank: account.bank,
              username,
              avatarUrl: interaction.user.displayAvatarURL(),
              own: true,
              dailyReady: (0, import_economy.dailyReady)(account.lastDaily)
            },
            userId
          )
        );
        return;
      }
      default:
        return;
    }
  }
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BALANCE_PANEL_ID
});
//# sourceMappingURL=inventory.js.map