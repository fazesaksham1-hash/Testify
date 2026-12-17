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
var heist_command_exports = {};
__export(heist_command_exports, {
  default: () => heist_command_default
});
module.exports = __toCommonJS(heist_command_exports);
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_discord = require("../../lib/discord/index.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
const MIN_STAKE = 100;
const DEFAULT_STAKE = 500;
var heist_command_default = (0, import_command.defineCommand)({
  name: "heist",
  description: "Starts a group heist that other members can join.",
  category: "economy",
  guildOnly: true,
  options: [
    {
      name: "stake",
      description: `How much each member puts in, from ${(0, import_format.formatNumber)(MIN_STAKE)}. ${(0, import_format.formatNumber)(DEFAULT_STAKE)} unless you say.`,
      type: "integer",
      min: MIN_STAKE,
      max: 1e5
    }
  ],
  async run(interaction, client) {
    const guild = (0, import_command.inGuild)(interaction);
    const account = await (0, import_economyRepository.getOrCreateAccount)(guild.id, interaction.user.id);
    const now = Date.now();
    if (account.lastHeist !== null) {
      const readyAt = account.lastHeist.getTime() + import_constants.ECONOMY_COOLDOWNS.heist;
      if (now < readyAt) {
        throw new import_errors.UserFacingError(`The heat has not died down. Try again in **${(0, import_format.formatDuration)(readyAt - now)}**.`);
      }
    }
    const heists = (0, import_economy.activeHeists)();
    if (heists.has(guild.id)) throw new import_errors.UserFacingError("A heist is already being organised in this server.");
    const stake = interaction.options.getInteger("stake") ?? DEFAULT_STAKE;
    if (account.wallet < stake) {
      throw new import_errors.UserFacingError(`You need **${(0, import_format.formatNumber)(stake)}** in your wallet to start this.`);
    }
    const state = {
      guildId: guild.id,
      leaderId: interaction.user.id,
      stake,
      participants: /* @__PURE__ */ new Set([interaction.user.id]),
      startedAt: now,
      messageId: null
    };
    heists.set(guild.id, state);
    await (0, import_discord.reply)(interaction, { ...(0, import_economy.heistForming)(state), allowedMentions: { parse: [] } });
    state.messageId = (await interaction.fetchReply()).id;
    client.timers.after(
      `heist:${guild.id}`,
      import_constants.ECONOMY.heistJoinWindowMs,
      () => (0, import_economy.finishHeist)(guild.id, async (message) => {
        await interaction.editReply({ components: [] }).catch(() => void 0);
        return interaction.followUp({ ...message, allowedMentions: { parse: [] } });
      })
    );
  }
});
//# sourceMappingURL=heist.command.js.map