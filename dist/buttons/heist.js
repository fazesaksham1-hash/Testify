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
var heist_exports = {};
__export(heist_exports, {
  default: () => heist_default
});
module.exports = __toCommonJS(heist_exports);
var import_constants = require("../config/constants.js");
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_economy = require("../lib/economy/index.js");
var import_format = require("../lib/format/index.js");
var heist_default = (0, import_button.defineButton)({
  id: import_economy.HEIST_ID,
  async run(interaction, context) {
    if (!interaction.isButton()) return;
    const [guildId] = context.args;
    const state = guildId === void 0 ? void 0 : (0, import_economy.activeHeists)().get(guildId);
    if (guildId === void 0 || state === void 0) throw new import_errors.UserFacingError("That heist has already finished.");
    const refused = await (0, import_checks.checkOpenControl)(context.client, { userId: interaction.user.id, guildId }, "heist");
    if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
    if (context.action === "start") {
      const [, leaderId] = context.args;
      if (leaderId !== interaction.user.id) {
        throw new import_errors.UserFacingError("Only the person who started the heist can begin it early.");
      }
      context.client.timers.stop(`heist:${guildId}`);
      await interaction.update({ components: [] });
      await (0, import_economy.finishHeist)(guildId, (message) => interaction.followUp({ ...message, allowedMentions: { parse: [] } }));
      return;
    }
    if (context.action !== "join") return;
    if (state.participants.has(interaction.user.id)) throw new import_errors.UserFacingError("You are already part of this crew.");
    if (state.participants.size >= import_constants.ECONOMY.heistMaxPlayers) throw new import_errors.UserFacingError("This crew is already full.");
    const account = await (0, import_economyRepository.findAccount)(guildId, interaction.user.id);
    if (!account || account.wallet < state.stake) {
      throw new import_errors.UserFacingError(`You need **${(0, import_format.formatNumber)(state.stake)}** in your wallet to join.`);
    }
    const readyAt = (account.lastHeist?.getTime() ?? 0) + import_constants.ECONOMY_COOLDOWNS.heist;
    if (Date.now() < readyAt) {
      throw new import_errors.UserFacingError(
        `The heat has not died down for you. Try again in **${(0, import_format.formatDuration)(readyAt - Date.now())}**.`
      );
    }
    if ((0, import_economy.activeHeists)().get(guildId) !== state) throw new import_errors.UserFacingError("That heist has already finished.");
    if (state.participants.size >= import_constants.ECONOMY.heistMaxPlayers) throw new import_errors.UserFacingError("This crew is already full.");
    state.participants.add(interaction.user.id);
    await interaction.update({ ...(0, import_economy.heistForming)(state), allowedMentions: { parse: [] } });
  }
});
//# sourceMappingURL=heist.js.map