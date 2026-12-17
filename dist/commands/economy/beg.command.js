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
var beg_command_exports = {};
__export(beg_command_exports, {
  default: () => beg_command_default
});
module.exports = __toCommonJS(beg_command_exports);
var import_node_crypto = require("node:crypto");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
var import_shared = require("@testify/shared");
var beg_command_default = (0, import_command.defineCommand)({
  name: "beg",
  description: "Asks strangers for spare change.",
  category: "economy",
  private: true,
  guildOnly: true,
  async run(interaction) {
    const guild = (0, import_command.inGuild)(interaction);
    const account = await (0, import_economyRepository.getOrCreateAccount)(guild.id, interaction.user.id);
    const now = Date.now();
    if (account.lastBegged !== null) {
      const readyAt = account.lastBegged.getTime() + import_constants.ECONOMY_COOLDOWNS.beg;
      if (now < readyAt) {
        throw new import_errors.UserFacingError(`Give it a rest. Try again in **${(0, import_format.formatDuration)(readyAt - now)}**.`);
      }
    }
    if (!await (0, import_economyRepository.claimCooldown)(guild.id, interaction.user.id, "beg", account.lastBegged, new Date(now))) {
      throw new import_errors.UserFacingError("You only just asked. Give it a few minutes.");
    }
    const amount = (0, import_shared.atRate)((0, import_node_crypto.randomInt)(import_constants.ECONOMY.begMin, import_constants.ECONOMY.begMax + 1), (await (0, import_tuningRepository.getTuning)(guild.id)).payRate);
    if (amount > 0) await (0, import_economyRepository.adjustWallet)(guild.id, interaction.user.id, amount);
    await (0, import_economyRepository.incrementCounters)(guild.id, interaction.user.id, { begged: 1 });
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "economy",
          title: "\u{1F64F} Begging",
          description: amount > 0 ? `Someone took pity on you and handed over **${(0, import_format.formatNumber)(amount)}**.` : "Nobody gave you anything. Better luck next time.",
          footer: `You can beg again in ${(0, import_format.formatDuration)(import_constants.ECONOMY_COOLDOWNS.beg)}.`
        })
      ]
    });
  }
});
//# sourceMappingURL=beg.command.js.map