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
var shop_command_exports = {};
__export(shop_command_exports, {
  default: () => shop_command_default
});
module.exports = __toCommonJS(shop_command_exports);
var import_command = require("../../core/command.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var shop_command_default = (0, import_command.defineCommand)({
  name: "shop",
  description: "Browses and buys from the shop.",
  category: "economy",
  private: true,
  aliases: ["store", "buy"],
  guildOnly: true,
  options: [
    {
      name: "section",
      description: "Jump straight to a part of the shop.",
      type: "string",
      choices: import_economy.SHOP_SECTIONS.map((section) => ({ name: section, value: section }))
    }
  ],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const section = interaction.options.getString("section") ?? "items";
    const account = await (0, import_economyRepository.requireAccount)(guild.id, interaction.user.id);
    const member = await guild.members.fetch(interaction.user.id).catch(() => null);
    const balances = (0, import_economy.balancesOf)(account, await (0, import_economy.rolesForSale)(guild, member));
    await (0, import_discord.reply)(
      interaction,
      (0, import_economy.shopScreen)({ section: (0, import_economy.isShopSection)(section) ? section : "items" }, balances, interaction.user.id)
    );
  }
});
//# sourceMappingURL=shop.command.js.map