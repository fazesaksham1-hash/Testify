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
var birthdaySettings_exports = {};
__export(birthdaySettings_exports, {
  default: () => birthdaySettings_default
});
module.exports = __toCommonJS(birthdaySettings_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_birthdays = require("../lib/birthdays/index.js");
var import_discord2 = require("../lib/discord/index.js");
var import_settings = require("../lib/settings/index.js");
var import_shared = require("@testify/shared");
var birthdaySettings_default = (0, import_settings.recordsSettings)(
  ["birthdays.update"],
  (0, import_button.defineButton)({
    id: import_birthdays.BIRTHDAY_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change birthday posts.");
      }
      const ownerId = interaction.user.id;
      const current = await (0, import_birthdays.readBirthdayOverview)(guild);
      if (interaction.isButton() && context.action === "edit") {
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_birthdays.BIRTHDAY_PANEL_ID,
            action: "save-message",
            args: [ownerId],
            title: "Birthday message",
            fields: [
              {
                id: "message",
                label: "The message",
                value: current.message,
                paragraph: true,
                maxLength: import_shared.BIRTHDAY_LIMITS.maxMessage
              }
            ]
          })
        );
        return;
      }
      let note;
      if (interaction.isModalSubmit() && context.action === "save-message") {
        const message = (0, import_shared.sanitiseText)(interaction.fields.getTextInputValue("message"));
        if (message === "") throw new import_errors.UserFacingError("Write something for the birthday post to say.");
        await (0, import_birthdays.applyBirthdaySettings)(guild, { message }, ownerId);
        note = "The birthday message is saved.";
      } else if (interaction.isChannelSelectMenu() && context.action === "channel") {
        const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
        if (channelId === null) return;
        await (0, import_birthdays.applyBirthdaySettings)(guild, { channelId }, ownerId);
        note = `Birthdays will be posted in <#${channelId}>.`;
      } else if (interaction.isButton() && context.action === "toggle") {
        const saved = await (0, import_birthdays.applyBirthdaySettings)(guild, { enabled: !current.enabled }, ownerId);
        note = saved.enabled ? "Birthday posts are on." : "Birthday posts are off.";
      } else {
        return;
      }
      const overview = await (0, import_birthdays.readBirthdayOverview)(guild);
      await (0, import_discord2.redrawPanel)(interaction, (0, import_birthdays.birthdaySettingsPanel)(overview, overview.shared, ownerId, note));
    }
  })
);
//# sourceMappingURL=birthdaySettings.js.map