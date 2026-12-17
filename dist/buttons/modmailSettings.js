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
var modmailSettings_exports = {};
__export(modmailSettings_exports, {
  default: () => modmailSettings_default
});
module.exports = __toCommonJS(modmailSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_modmail = require("../lib/modmail/index.js");
var modmailSettings_default = (0, import_button.defineButton)({
  id: import_modmail.MODMAIL_SETTINGS_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null || !interaction.isMessageComponent()) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change mod mail.");
    }
    const ownerId = interaction.user.id;
    const mentionsEveryRole = interaction.memberPermissions.has(import_discord.PermissionFlagsBits.MentionEveryone);
    if (context.action === "channel") {
      const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
      if (channelId === null) return;
      const settings = await (0, import_modmail.applyModmailSettings)(guild, { channelId }, ownerId, mentionsEveryRole);
      await interaction.update((0, import_modmail.modmailSettingsPanel)(settings, ownerId, `Threads will be made in <#${channelId}>.`));
      return;
    }
    if (context.action === "ping" && interaction.isRoleSelectMenu()) {
      const pingRoleId = interaction.values[0] ?? null;
      const settings = await (0, import_modmail.applyModmailSettings)(guild, { pingRoleId }, ownerId, mentionsEveryRole);
      const note = pingRoleId === null ? "Nobody is pinged when one opens." : `<@&${pingRoleId}> is pinged when one opens.`;
      await interaction.update((0, import_modmail.modmailSettingsPanel)(settings, ownerId, note));
      return;
    }
    if (context.action === "signed" && interaction.isStringSelectMenu()) {
      const anonymous = interaction.values[0] === "anonymous";
      const settings = await (0, import_modmail.applyModmailSettings)(guild, { anonymous }, ownerId, mentionsEveryRole);
      const note = anonymous ? "Replies are signed as the server's staff." : "Replies are signed with each name.";
      await interaction.update((0, import_modmail.modmailSettingsPanel)(settings, ownerId, note));
      return;
    }
    if (context.action === "toggle") {
      const current = await (0, import_modmail.readModmailSettings)(guild);
      const settings = await (0, import_modmail.applyModmailSettings)(guild, { enabled: !current.enabled }, ownerId, mentionsEveryRole);
      await interaction.update(
        (0, import_modmail.modmailSettingsPanel)(settings, ownerId, settings.enabled ? "Mod mail is on." : "Mod mail is off.")
      );
    }
  }
});
//# sourceMappingURL=modmailSettings.js.map