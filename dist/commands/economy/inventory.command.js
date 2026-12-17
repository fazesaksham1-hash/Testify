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
var inventory_command_exports = {};
__export(inventory_command_exports, {
  default: () => inventory_command_default
});
module.exports = __toCommonJS(inventory_command_exports);
var import_command = require("../../core/command.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var inventory_command_default = (0, import_command.defineCommand)({
  name: "inventory",
  description: "Shows what you own, and uses it.",
  category: "economy",
  private: true,
  aliases: ["inv", "use", "items"],
  guildOnly: true,
  options: [{ name: "user", description: "Whose inventory to view. Defaults to you.", type: "user" }],
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const target = interaction.options.getUser("user") ?? interaction.user;
    const account = await (0, import_economyRepository.requireAccount)(guild.id, target.id);
    const own = target.id === interaction.user.id;
    await (0, import_discord.reply)(interaction, (0, import_economy.inventoryScreen)(account, target.username, interaction.user.id, 0, void 0, own));
  }
});
//# sourceMappingURL=inventory.command.js.map