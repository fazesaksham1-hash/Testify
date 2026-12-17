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
var appealSettings_exports = {};
__export(appealSettings_exports, {
  default: () => appealSettings_default
});
module.exports = __toCommonJS(appealSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_appeals = require("../lib/appeals/index.js");
var import_discord2 = require("../lib/discord/index.js");
var import_shared = require("@testify/shared");
var appealSettings_default = (0, import_button.defineButton)({
  id: import_appeals.APPEAL_SETTINGS_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null || !interaction.isMessageComponent()) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change ban appeals.");
    }
    const { client } = context;
    const ownerId = interaction.user.id;
    if (context.action === "channel") {
      const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
      if (channelId === null) return;
      const settings = await (0, import_appeals.applyAppealSettings)(client, guild, { channelId }, ownerId);
      await interaction.update((0, import_appeals.appealSettingsPanel)(settings, ownerId, `Appeals will be shown in <#${channelId}>.`));
      return;
    }
    if (context.action === "cooldown" && interaction.isStringSelectMenu()) {
      const days = import_shared.APPEAL_LIMITS.cooldownChoices.find((choice) => String(choice) === interaction.values[0]);
      if (days === void 0) return;
      const settings = await (0, import_appeals.applyAppealSettings)(client, guild, { cooldownDays: days }, ownerId);
      await interaction.update(
        (0, import_appeals.appealSettingsPanel)(settings, ownerId, `After a refusal, somebody waits ${String(days)} days.`)
      );
      return;
    }
    if (context.action === "toggle") {
      const current = await (0, import_appeals.readAppealSettings)(client, guild);
      const settings = await (0, import_appeals.applyAppealSettings)(client, guild, { enabled: !current.enabled }, ownerId);
      await interaction.update(
        (0, import_appeals.appealSettingsPanel)(settings, ownerId, settings.enabled ? "Ban appeals are on." : "Ban appeals are off.")
      );
    }
  }
});
//# sourceMappingURL=appealSettings.js.map