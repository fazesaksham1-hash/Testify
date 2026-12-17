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
var ideaSettings_exports = {};
__export(ideaSettings_exports, {
  default: () => ideaSettings_default
});
module.exports = __toCommonJS(ideaSettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_ideas = require("../lib/ideas/index.js");
var import_settings = require("../lib/settings/index.js");
var ideaSettings_default = (0, import_settings.recordsSettings)(
  ["ideas.update"],
  (0, import_button.defineButton)({
    id: import_ideas.IDEA_SETTINGS_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null || !interaction.isMessageComponent()) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the idea board.");
      }
      const ownerId = interaction.user.id;
      if (context.action === "channel") {
        const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
        if (channelId === null) return;
        const settings = await (0, import_ideas.applyIdeaSettings)(guild, { channelId }, ownerId);
        await interaction.update((0, import_ideas.ideaSettingsPanel)(settings, ownerId, `Ideas will be posted in <#${channelId}>.`));
        return;
      }
      if (context.action === "toggle") {
        const current = await (0, import_ideas.readIdeaSettings)(guild);
        const settings = await (0, import_ideas.applyIdeaSettings)(guild, { enabled: !current.enabled }, ownerId);
        await interaction.update(
          (0, import_ideas.ideaSettingsPanel)(settings, ownerId, settings.enabled ? "The idea board is on." : "The idea board is off.")
        );
      }
    }
  })
);
//# sourceMappingURL=ideaSettings.js.map