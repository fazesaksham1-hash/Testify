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
var goodbye_exports = {};
__export(goodbye_exports, {
  default: () => goodbye_default
});
module.exports = __toCommonJS(goodbye_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_settings = require("../lib/settings/index.js");
var import_welcome = require("../lib/welcome/index.js");
var import_shared = require("@testify/shared");
const isStyle = (value) => import_shared.GOODBYE_STYLES.includes(value ?? "");
var goodbye_default = (0, import_settings.recordsSettings)(
  ["goodbye.update"],
  (0, import_button.defineButton)({
    id: import_welcome.GOODBYE_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      const guild = interaction.guild;
      if (guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the goodbye message.");
      }
      const ownerId = interaction.user.id;
      const current = await (0, import_welcome.readGoodbye)(guild);
      if (interaction.isButton() && context.action === "edit") {
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_welcome.GOODBYE_PANEL_ID,
            action: "save-message",
            args: [ownerId],
            title: "Goodbye message",
            fields: [
              {
                id: "message",
                label: "The message",
                value: current.message,
                paragraph: true,
                maxLength: import_shared.WELCOME_LIMITS.maxMessage
              }
            ]
          })
        );
        return;
      }
      if (interaction.isButton() && context.action === "preview") {
        const member = await guild.members.fetch(interaction.user.id).catch(() => null);
        if (member === null) throw new import_errors.UserFacingError("I could not read your member profile.");
        await interaction.reply({ ...(0, import_welcome.farewellFor)(member, current), flags: import_discord.MessageFlags.Ephemeral });
        return;
      }
      let settings;
      let note;
      if (interaction.isModalSubmit() && context.action === "save-message") {
        const message = (0, import_shared.sanitiseText)(interaction.fields.getTextInputValue("message"));
        if (message === "") throw new import_errors.UserFacingError("Write something for the goodbye to say.");
        settings = await (0, import_welcome.applyGoodbye)(guild, { message }, ownerId);
        note = "The goodbye message is saved.";
      } else if (interaction.isChannelSelectMenu() && context.action === "channel") {
        const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
        if (channelId === null) return;
        settings = await (0, import_welcome.applyGoodbye)(guild, { channelId }, ownerId);
        note = `Goodbyes will be posted in <#${channelId}>.`;
      } else if (interaction.isButton() && context.action === "style") {
        const style = context.args[0];
        if (!isStyle(style)) return;
        settings = await (0, import_welcome.applyGoodbye)(guild, { style }, ownerId);
        note = style === "embed" ? "The goodbye is sent as an embed." : "The goodbye is sent as a plain message.";
      } else if (interaction.isButton() && context.action === "toggle") {
        settings = await (0, import_welcome.applyGoodbye)(guild, { enabled: !current.enabled }, ownerId);
        note = settings.enabled ? "Goodbye messages are on." : "Goodbye messages are off.";
      } else {
        return;
      }
      await (0, import_discord2.redrawPanel)(interaction, (0, import_welcome.goodbyePanel)(settings, ownerId, note));
    }
  })
);
//# sourceMappingURL=goodbye.js.map