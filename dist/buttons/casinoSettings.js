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
var casinoSettings_exports = {};
__export(casinoSettings_exports, {
  default: () => casinoSettings_default
});
module.exports = __toCommonJS(casinoSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_casino = require("../lib/casino/index.js");
var import_discord2 = require("../lib/discord/index.js");
var import_shared = require("@testify/shared");
var casinoSettings_default = (0, import_button.defineButton)({
  id: import_casino.CASINO_SETTINGS_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guildId = interaction.guildId;
    if (guildId === null) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change the casino.");
    }
    const current = await (0, import_casino.readCasinoSettings)(guildId);
    let patch;
    let note;
    if (interaction.isButton()) {
      switch (context.action) {
        case "open":
        case "close":
          patch = { enabled: context.action === "open" };
          note = context.action === "open" ? "The casino is open." : "The casino is closed.";
          break;
        case "game": {
          const game = context.args[0];
          if (game === void 0 || !(0, import_shared.isCasinoGame)(game)) return;
          patch = { games: { [game]: !current.games[game] } };
          note = `${import_casino.CASINO_GAME_LABELS[game]} is ${current.games[game] ? "off" : "on"}.`;
          break;
        }
        case "limits":
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_casino.CASINO_SETTINGS_ID,
              action: "save-limits",
              args: [interaction.user.id],
              title: "Bet limits",
              fields: [
                { id: "min", label: "Smallest bet", value: String(current.minBet) },
                {
                  id: "max",
                  label: "Largest bet",
                  value: current.maxBet === null ? "" : String(current.maxBet),
                  placeholder: "Leave blank for no limit",
                  required: false
                }
              ]
            })
          );
          return;
        default:
          return;
      }
    } else if (interaction.isModalSubmit() && context.action === "save-limits") {
      const limits = (0, import_casino.parseLimits)(
        interaction.fields.getTextInputValue("min"),
        interaction.fields.getTextInputValue("max")
      );
      if (!limits.ok) {
        await interaction.reply({ embeds: [(0, import_discord2.errorEmbed)(limits.reason)], flags: import_discord.MessageFlags.Ephemeral });
        return;
      }
      patch = { minBet: limits.minBet, maxBet: limits.maxBet };
      note = "The bet limits are saved.";
    } else {
      return;
    }
    const result = await (0, import_casino.applyCasinoSettings)(guildId, patch, interaction.user.id);
    if ("problem" in result) {
      await interaction.reply({ embeds: [(0, import_discord2.errorEmbed)(result.problem)], flags: import_discord.MessageFlags.Ephemeral });
      return;
    }
    await (0, import_discord2.redrawPanel)(interaction, (0, import_casino.casinoSettingsPanel)(result.settings, interaction.user.id, note));
  }
});
//# sourceMappingURL=casinoSettings.js.map