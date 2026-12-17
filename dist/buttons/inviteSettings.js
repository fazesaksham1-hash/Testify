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
var inviteSettings_exports = {};
__export(inviteSettings_exports, {
  default: () => inviteSettings_default
});
module.exports = __toCommonJS(inviteSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_invites = require("../lib/invites/index.js");
var inviteSettings_default = (0, import_button.defineButton)({
  id: import_invites.INVITE_SETTINGS_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null || !interaction.isMessageComponent()) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change invite tracking.");
    }
    const ownerId = interaction.user.id;
    if (context.action === "channel" && interaction.isChannelSelectMenu()) {
      const logChannelId = interaction.values[0] ?? null;
      const settings = await (0, import_invites.applyInviteSettings)(guild, { logChannelId }, ownerId);
      const note = logChannelId === null ? "Joins are not announced." : `Joins will be announced in <#${logChannelId}>.`;
      await interaction.update((0, import_invites.inviteSettingsPanel)(settings, ownerId, note));
      return;
    }
    if (context.action === "toggle") {
      const current = await (0, import_invites.readInviteSettings)(guild);
      const settings = await (0, import_invites.applyInviteSettings)(guild, { enabled: !current.enabled }, ownerId);
      await interaction.update(
        (0, import_invites.inviteSettingsPanel)(settings, ownerId, settings.enabled ? "Invite tracking is on." : "Invite tracking is off.")
      );
    }
  }
});
//# sourceMappingURL=inviteSettings.js.map