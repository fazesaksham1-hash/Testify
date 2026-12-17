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
var reset_exports = {};
__export(reset_exports, {
  default: () => reset_default
});
module.exports = __toCommonJS(reset_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_levelRepository = require("../database/repositories/levelRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_format = require("../lib/format/index.js");
const counted = (count, one, many) => `**${(0, import_format.formatNumber)(count)}** ${count === 1 ? one : many}`;
var reset_default = (0, import_button.defineButton)({
  id: "reset",
  ownerOnly: true,
  async run(interaction, context) {
    if (!interaction.isButton()) return;
    const guildId = interaction.guildId;
    if (guildId === null) throw new import_errors.UserFacingError("This only works inside a server.");
    if (context.action.endsWith("-no")) {
      await interaction.update({ embeds: [(0, import_discord2.successEmbed)("Cancelled. Nothing was deleted.")], components: [] });
      return;
    }
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.Administrator) !== true) {
      throw new import_errors.UserFacingError("You need the Administrator permission to reset this server.");
    }
    if (context.action === "economy-yes") {
      const removed = await (0, import_economyRepository.resetGuild)(guildId);
      await interaction.update({
        embeds: [(0, import_discord2.successEmbed)(`Deleted ${counted(removed, "economy account", "economy accounts")}.`)],
        components: []
      });
      return;
    }
    if (context.action === "levels-yes") {
      const removed = await (0, import_levelRepository.resetGuildLevels)(guildId);
      await interaction.update({
        embeds: [(0, import_discord2.successEmbed)(`Reset ${counted(removed, "member's level", "members' levels")} to zero.`)],
        components: []
      });
    }
  }
});
//# sourceMappingURL=reset.js.map