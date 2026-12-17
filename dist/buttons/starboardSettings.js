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
var starboardSettings_exports = {};
__export(starboardSettings_exports, {
  default: () => starboardSettings_default
});
module.exports = __toCommonJS(starboardSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_settings = require("../lib/settings/index.js");
var import_starboard = require("../lib/starboard/index.js");
var import_shared = require("@testify/shared");
var starboardSettings_default = (0, import_settings.recordsSettings)(
  ["starboard.update"],
  (0, import_button.defineButton)({
    id: import_starboard.STARBOARD_SETTINGS_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the starboard.");
      }
      const ownerId = interaction.user.id;
      const current = await (0, import_starboard.readStarboardSettings)(guild);
      if (interaction.isButton() && context.action === "threshold") {
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_starboard.STARBOARD_SETTINGS_ID,
            action: "save-threshold",
            args: [ownerId],
            title: "Stars needed",
            fields: [
              {
                id: "threshold",
                label: `Stars needed (${String(import_shared.STARBOARD_LIMITS.minThreshold)} to ${String(import_shared.STARBOARD_LIMITS.maxThreshold)})`,
                value: String(current.threshold),
                maxLength: 2
              }
            ]
          })
        );
        return;
      }
      let settings;
      let note;
      if (interaction.isModalSubmit() && context.action === "save-threshold") {
        const threshold = (0, import_starboard.parseThreshold)(interaction.fields.getTextInputValue("threshold"));
        settings = await (0, import_starboard.applyStarboardSettings)(guild, { threshold }, ownerId);
        note = `A message now needs ${String(threshold)} \u2B50.`;
      } else if (interaction.isChannelSelectMenu() && context.action === "channel") {
        const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
        if (channelId === null) return;
        settings = await (0, import_starboard.applyStarboardSettings)(guild, { channelId }, ownerId);
        note = `Starred messages will be reposted in <#${channelId}>.`;
      } else if (interaction.isButton() && context.action === "self") {
        settings = await (0, import_starboard.applyStarboardSettings)(guild, { selfStar: !current.selfStar }, ownerId);
        note = settings.selfStar ? "The author's own star counts." : "The author's own star no longer counts.";
      } else if (interaction.isButton() && context.action === "toggle") {
        settings = await (0, import_starboard.applyStarboardSettings)(guild, { enabled: !current.enabled }, ownerId);
        note = settings.enabled ? "The starboard is on." : "The starboard is off.";
      } else {
        return;
      }
      await (0, import_discord2.redrawPanel)(interaction, (0, import_starboard.starboardSettingsPanel)(settings, ownerId, note));
    }
  })
);
//# sourceMappingURL=starboardSettings.js.map