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
var raid_exports = {};
__export(raid_exports, {
  default: () => raid_default
});
module.exports = __toCommonJS(raid_exports);
var import_discord = require("discord.js");
var import_constants = require("../config/constants.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_format = require("../lib/format/index.js");
var import_raid = require("../lib/raid/index.js");
var import_settings = require("../lib/settings/index.js");
var import_shared = require("@testify/shared");
var raid_default = (0, import_settings.recordsSettings)(
  ["raid.update"],
  (0, import_button.defineButton)({
    id: import_raid.RAID_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null) return;
      const permissions = interaction.memberPermissions;
      if (permissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true || !permissions.has(import_discord.PermissionFlagsBits.ModerateMembers)) {
        throw new import_errors.UserFacingError("You need Manage Server and Moderate Members to change raid protection.");
      }
      const ownerId = interaction.user.id;
      const current = await (0, import_raid.readRaidOverview)(guild);
      if (interaction.isButton() && context.action === "age") {
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_raid.RAID_PANEL_ID,
            action: "save-age",
            args: [ownerId],
            title: "Minimum account age",
            fields: [
              {
                id: "age",
                label: "A length such as 30m, 12h or 7d; 0 for off",
                value: current.minAccountAgeMinutes === 0 ? "0" : (0, import_format.formatDuration)(current.minAccountAgeMinutes * import_constants.MINUTE_MS),
                maxLength: 20
              }
            ]
          })
        );
        return;
      }
      if (interaction.isButton() && context.action === "spike") {
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_raid.RAID_PANEL_ID,
            action: "save-spike",
            args: [ownerId],
            title: "Spike alert",
            fields: [
              {
                id: "joins",
                label: `Joins, from ${String(import_shared.RAID_LIMITS.minSpikeJoins)} to ${String(import_shared.RAID_LIMITS.maxSpikeJoins)}`,
                value: String(current.spikeJoins),
                maxLength: 3
              },
              {
                id: "minutes",
                label: `Within minutes, from ${String(import_shared.RAID_LIMITS.minSpikeMinutes)} to ${String(import_shared.RAID_LIMITS.maxSpikeMinutes)}`,
                value: String(current.spikeMinutes),
                maxLength: 2
              }
            ]
          })
        );
        return;
      }
      let patch;
      let note;
      if (interaction.isModalSubmit() && context.action === "save-age") {
        const minAccountAgeMinutes = (0, import_raid.ageFromText)(interaction.fields.getTextInputValue("age"));
        if (minAccountAgeMinutes === null) {
          throw new import_errors.UserFacingError(
            "Give a length in whole minutes, such as `30m`, `12h` or `7d`, up to `28d`, Discord's longest timeout. `0` holds nobody back."
          );
        }
        patch = { minAccountAgeMinutes };
        note = minAccountAgeMinutes === 0 ? "Nobody is held back now." : "The minimum account age is saved.";
      } else if (interaction.isModalSubmit() && context.action === "save-spike") {
        const spikeJoins = (0, import_raid.wholeNumber)(
          interaction.fields.getTextInputValue("joins"),
          import_shared.RAID_LIMITS.minSpikeJoins,
          import_shared.RAID_LIMITS.maxSpikeJoins
        );
        const spikeMinutes = (0, import_raid.wholeNumber)(
          interaction.fields.getTextInputValue("minutes"),
          import_shared.RAID_LIMITS.minSpikeMinutes,
          import_shared.RAID_LIMITS.maxSpikeMinutes
        );
        if (spikeJoins === null || spikeMinutes === null) {
          throw new import_errors.UserFacingError(
            `Give from ${String(import_shared.RAID_LIMITS.minSpikeJoins)} to ${String(import_shared.RAID_LIMITS.maxSpikeJoins)} joins within ${String(import_shared.RAID_LIMITS.minSpikeMinutes)} to ${String(import_shared.RAID_LIMITS.maxSpikeMinutes)} minutes.`
          );
        }
        patch = { spikeJoins, spikeMinutes };
        note = "The spike alert is saved.";
      } else if (interaction.isChannelSelectMenu() && context.action === "channel") {
        const alertChannelId = interaction.values.length === 0 ? null : await (0, import_discord2.pickedChannelId)(interaction, guild);
        patch = { alertChannelId };
        note = alertChannelId === null ? "Alerts are off." : `Alerts will be posted in <#${alertChannelId}>.`;
      } else if (interaction.isRoleSelectMenu() && context.action === "role") {
        const pingRoleId = interaction.values[0] ?? null;
        patch = { pingRoleId };
        note = pingRoleId === null ? "A spike pings nobody now." : `A spike will ping <@&${pingRoleId}>.`;
      } else if (interaction.isButton() && context.action === "toggle") {
        patch = { enabled: !current.enabled };
        note = current.enabled ? "Raid protection is off." : "Raid protection is on.";
      } else {
        return;
      }
      const mentionsEveryRole = interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.MentionEveryone) === true;
      const saved = await (0, import_raid.applyRaidSettings)(guild, patch, ownerId, mentionsEveryRole);
      await (0, import_discord2.redrawPanel)(interaction, (0, import_raid.raidPanel)(saved, ownerId, note));
    }
  })
);
//# sourceMappingURL=raid.js.map