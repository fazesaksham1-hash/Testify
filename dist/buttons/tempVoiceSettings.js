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
var tempVoiceSettings_exports = {};
__export(tempVoiceSettings_exports, {
  default: () => tempVoiceSettings_default
});
module.exports = __toCommonJS(tempVoiceSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_settings = require("../lib/settings/index.js");
var import_tempVoice = require("../lib/tempVoice/index.js");
var import_shared = require("@testify/shared");
var tempVoiceSettings_default = (0, import_settings.recordsSettings)(
  ["temp-voice.update"],
  (0, import_button.defineButton)({
    id: import_tempVoice.TEMP_VOICE_SETTINGS_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change join-to-create channels.");
      }
      const ownerId = interaction.user.id;
      const current = await (0, import_tempVoice.readTempVoiceSettings)(guild);
      if (interaction.isButton() && (context.action === "name" || context.action === "limit")) {
        const naming = context.action === "name";
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_tempVoice.TEMP_VOICE_SETTINGS_ID,
            action: naming ? "save-name" : "save-limit",
            args: [ownerId],
            title: naming ? "Name for new channels" : "People per channel",
            fields: [
              naming ? {
                id: "value",
                label: "Name, with {user} for theirs",
                value: current.nameTemplate,
                maxLength: import_shared.TEMP_VOICE_LIMITS.maxTemplate
              } : {
                id: "value",
                label: `People per channel (0 for no limit)`,
                value: String(current.userLimit),
                maxLength: 2
              }
            ]
          })
        );
        return;
      }
      let settings;
      let note;
      if (interaction.isModalSubmit() && context.action === "save-name") {
        const nameTemplate = (0, import_tempVoice.parseNameTemplate)(interaction.fields.getTextInputValue("value"));
        settings = await (0, import_tempVoice.applyTempVoiceSettings)(guild, { nameTemplate }, ownerId);
        note = "New channels will use that name.";
      } else if (interaction.isModalSubmit() && context.action === "save-limit") {
        const userLimit = (0, import_tempVoice.parseUserLimit)(interaction.fields.getTextInputValue("value"));
        settings = await (0, import_tempVoice.applyTempVoiceSettings)(guild, { userLimit }, ownerId);
        note = userLimit === 0 ? "New channels have no limit." : `New channels hold ${String(userLimit)}.`;
      } else if (interaction.isChannelSelectMenu() && context.action === "lobby") {
        const [lobbyChannelId = null] = interaction.values;
        if (lobbyChannelId === null) return;
        settings = await (0, import_tempVoice.applyTempVoiceSettings)(guild, { lobbyChannelId }, ownerId);
        note = `Joining <#${lobbyChannelId}> will make a channel.`;
      } else if (interaction.isChannelSelectMenu() && context.action === "category") {
        const [categoryId = null] = interaction.values;
        settings = await (0, import_tempVoice.applyTempVoiceSettings)(guild, { categoryId }, ownerId);
        note = categoryId === null ? "New channels go beside the lobby." : `New channels go in <#${categoryId}>.`;
      } else if (interaction.isButton() && context.action === "make-lobby") {
        settings = await (0, import_tempVoice.makeLobby)(guild, ownerId);
        note = `Made <#${settings.lobbyChannelId ?? ""}>. Turn it on when you are ready.`;
      } else if (interaction.isButton() && context.action === "toggle") {
        settings = await (0, import_tempVoice.applyTempVoiceSettings)(guild, { enabled: !current.enabled }, ownerId);
        note = settings.enabled ? "Join to create is on." : "Join to create is off.";
      } else {
        return;
      }
      await (0, import_discord2.redrawPanel)(interaction, (0, import_tempVoice.tempVoiceSettingsPanel)(settings, ownerId, note));
    }
  })
);
//# sourceMappingURL=tempVoiceSettings.js.map