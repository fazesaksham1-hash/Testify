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
var treasure_exports = {};
__export(treasure_exports, {
  default: () => treasure_default,
  settingsOf: () => settingsOf,
  treasurePanel: () => treasurePanel
});
module.exports = __toCommonJS(treasure_exports);
var import_discord = require("discord.js");
var import_constants = require("../config/constants.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_treasureRepository = require("../database/repositories/treasureRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_economy = require("../lib/economy/index.js");
var import_format = require("../lib/format/index.js");
var import_settings = require("../lib/settings/index.js");
var import_shared = require("@testify/shared");
const TREASURE_PANEL_ID = "treasure";
const settingsOf = import_economy.normaliseTreasure;
function toStored(settings) {
  const { configured: _configured, enabled, ...rest } = settings;
  return { ...rest, isEnabled: enabled };
}
function treasurePanel(settings, configured) {
  return (0, import_settings.settingsPanel)({
    id: TREASURE_PANEL_ID,
    category: "economy",
    title: "\u2699\uFE0F Treasure drops \u2014 settings",
    description: configured ? "Random money drops in chat. Press a setting to change it." : "Not set up yet. These are the defaults \u2014 press **Toggle** to switch drops on.",
    fields: [
      { name: "Status", value: (0, import_settings.statusValue)(settings.enabled) },
      { name: "Messages between drops", value: `${settings.minMessages}\u2013${settings.maxMessages}` },
      { name: "Drop size", value: `${(0, import_format.formatNumber)(settings.minAmount)}\u2013${(0, import_format.formatNumber)(settings.maxAmount)}` },
      { name: "Cooldown", value: (0, import_format.formatDuration)(settings.cooldownMs) }
    ].map((field) => ({ label: field.name, value: field.value })),
    actions: [
      {
        action: "toggle",
        label: settings.enabled ? "Turn off" : "Turn on",
        style: settings.enabled ? import_discord.ButtonStyle.Danger : import_discord.ButtonStyle.Success
      },
      { action: "edit-messages", label: "Message range" },
      { action: "edit-amount", label: "Drop size" },
      { action: "edit-cooldown", label: "Cooldown" },
      { action: "reset", label: "Reset to defaults" }
    ]
  });
}
async function render(guildId) {
  const config = await (0, import_treasureRepository.getTreasureConfig)(guildId);
  return treasurePanel(settingsOf(config), config !== null);
}
var treasure_default = (0, import_settings.recordsSettings)(
  ["treasure.update"],
  (0, import_button.defineButton)({
    id: TREASURE_PANEL_ID,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      const guildId = interaction.guild.id;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change these settings.");
      }
      const current = settingsOf(await (0, import_treasureRepository.getTreasureConfig)(guildId));
      if (interaction.isButton()) {
        switch (context.action) {
          case "toggle":
            await (0, import_treasureRepository.saveTreasureConfig)(guildId, {
              ...toStored(current),
              isEnabled: !current.enabled,
              lastModifiedBy: interaction.user.id
            });
            await interaction.update(await render(guildId));
            return;
          case "edit-messages":
            await interaction.showModal(
              (0, import_discord2.modalForm)({
                id: TREASURE_PANEL_ID,
                action: "save-messages",
                title: "Messages between drops",
                fields: [
                  { id: "min", label: "Fewest messages", value: String(current.minMessages) },
                  { id: "max", label: "Most messages", value: String(current.maxMessages) }
                ]
              })
            );
            return;
          case "edit-amount":
            await interaction.showModal(
              (0, import_discord2.modalForm)({
                id: TREASURE_PANEL_ID,
                action: "save-amount",
                title: "Drop size",
                fields: [
                  { id: "min", label: "Smallest drop", value: String(current.minAmount) },
                  { id: "max", label: "Largest drop", value: String(current.maxAmount) }
                ]
              })
            );
            return;
          case "edit-cooldown":
            await interaction.showModal(
              (0, import_discord2.modalForm)({
                id: TREASURE_PANEL_ID,
                action: "save-cooldown",
                title: "Cooldown",
                fields: [
                  {
                    id: "minutes",
                    label: "Minutes between drops",
                    value: String(Math.round(current.cooldownMs / import_constants.MINUTE_MS))
                  }
                ]
              })
            );
            return;
          case "reset":
            await interaction.update({
              embeds: [
                (0, import_discord2.warningEmbed)("Put every treasure setting back to its default? Whether drops are on stays as it is.")
              ],
              components: [(0, import_discord2.confirmRow)(TREASURE_PANEL_ID, "reset", interaction.user.id)]
            });
            return;
          case "reset-yes":
            await (0, import_treasureRepository.saveTreasureConfig)(guildId, {
              ...import_shared.TREASURE_DEFAULTS,
              isEnabled: current.enabled,
              lastModifiedBy: interaction.user.id
            });
            await interaction.update(await render(guildId));
            return;
          case "reset-no":
            await interaction.update(await render(guildId));
            return;
          default:
            return;
        }
      }
      if (!interaction.isModalSubmit()) return;
      const fields = interaction.fields;
      const problems = [];
      const next = { ...current };
      if (context.action === "save-messages" || context.action === "save-amount") {
        const messages = context.action === "save-messages";
        const range = (0, import_settings.parseRange)(
          { min: fields.getTextInputValue("min"), max: fields.getTextInputValue("max") },
          messages ? { min: "Fewest messages", max: "Most messages", order: "The fewest cannot be more than the most." } : { min: "Smallest drop", max: "Largest drop", order: "The smallest cannot be more than the largest." },
          messages ? { min: import_shared.TREASURE_LIMITS.minMessages, max: import_shared.TREASURE_LIMITS.maxMessages } : { min: import_shared.TREASURE_LIMITS.minAmount, max: import_shared.TREASURE_LIMITS.maxAmount }
        );
        if (!range.ok) problems.push(...range.problems);
        else if (messages) Object.assign(next, { minMessages: range.min, maxMessages: range.max });
        else Object.assign(next, { minAmount: range.min, maxAmount: range.max });
      } else if (context.action === "save-cooldown") {
        const minutes = (0, import_settings.parseWholeNumber)(fields.getTextInputValue("minutes"), "Minutes", {
          min: import_shared.TREASURE_LIMITS.minCooldownMinutes,
          max: import_shared.TREASURE_LIMITS.maxCooldownMinutes
        });
        if (!minutes.ok) problems.push(minutes.reason);
        else next.cooldownMs = minutes.value * import_constants.MINUTE_MS;
      } else {
        return;
      }
      if (problems.length > 0) {
        await interaction.reply({ embeds: [(0, import_discord2.errorEmbed)(problems.join("\n"))], flags: import_discord.MessageFlags.Ephemeral });
        return;
      }
      await (0, import_treasureRepository.saveTreasureConfig)(guildId, { ...toStored(next), lastModifiedBy: interaction.user.id });
      if (interaction.isFromMessage()) await interaction.update(await render(guildId));
      else await interaction.reply({ ...await render(guildId), flags: import_discord.MessageFlags.Ephemeral });
    }
  })
);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  settingsOf,
  treasurePanel
});
//# sourceMappingURL=treasure.js.map