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
var schedule_exports = {};
__export(schedule_exports, {
  default: () => schedule_default
});
module.exports = __toCommonJS(schedule_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_discord2 = require("../lib/discord/index.js");
var import_scheduledMessages = require("../lib/scheduledMessages/index.js");
var import_shared = require("@testify/shared");
function typed(interaction, field) {
  if (!interaction.isModalSubmit()) throw new import_errors.UserFacingError("Open the form again and fill it in.");
  return interaction.fields.getTextInputValue(field);
}
var schedule_default = (0, import_button.defineButton)({
  id: import_scheduledMessages.SCHEDULE_PANEL_ID,
  ownerOnly: true,
  async run(interaction, context) {
    const guild = interaction.guild;
    if (guild === null) return;
    if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
      throw new import_errors.UserFacingError("You need the Manage Server permission to change scheduled messages.");
    }
    const ownerId = interaction.user.id;
    const [id = ""] = context.args;
    const editor = async (note, confirmingDelete = false) => (0, import_discord2.redrawPanel)(
      interaction,
      (0, import_scheduledMessages.scheduleEditor)(
        {
          schedule: await (0, import_scheduledMessages.readSchedule)(guild, id),
          ...note === void 0 ? {} : { note },
          confirmingDelete
        },
        ownerId
      )
    );
    switch (context.action) {
      case "open": {
        if (!interaction.isStringSelectMenu()) return;
        const schedule = await (0, import_scheduledMessages.readSchedule)(guild, interaction.values[0] ?? "");
        await (0, import_discord2.redrawPanel)(interaction, (0, import_scheduledMessages.scheduleEditor)({ schedule }, ownerId));
        return;
      }
      case "time":
        if (interaction.isButton()) {
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_scheduledMessages.SCHEDULE_PANEL_ID,
              action: "save-time",
              args: [id, ownerId],
              title: "When to post it",
              fields: [{ id: "in", label: "How long from now", placeholder: "30m, 2h or 3d" }]
            })
          );
        }
        return;
      case "save-time":
        await (0, import_scheduledMessages.changeSchedule)(guild, id, { nextAt: (0, import_scheduledMessages.postIn)(typed(interaction, "in")) }, ownerId);
        await editor("Moved.");
        return;
      case "edit":
        if (interaction.isButton()) {
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_scheduledMessages.SCHEDULE_PANEL_ID,
              action: "save-message",
              args: [id, ownerId],
              title: "Scheduled message",
              fields: [
                {
                  id: "message",
                  label: "What to post",
                  paragraph: true,
                  maxLength: import_shared.SCHEDULE_LIMITS.maxMessage,
                  value: (await (0, import_scheduledMessages.readSchedule)(guild, id)).message
                }
              ]
            })
          );
        }
        return;
      case "save-message":
        await (0, import_scheduledMessages.changeSchedule)(guild, id, { message: typed(interaction, "message") }, ownerId);
        await editor("Saved.");
        return;
      case "repeat": {
        const current = await (0, import_scheduledMessages.readSchedule)(guild, id);
        await (0, import_scheduledMessages.changeSchedule)(guild, id, { repeat: (0, import_scheduledMessages.nextRepeat)(current.repeat) }, ownerId);
        await editor();
        return;
      }
      case "channel": {
        const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
        if (channelId === null) return;
        await (0, import_scheduledMessages.changeSchedule)(guild, id, { channelId }, ownerId);
        await editor(`It will post in <#${channelId}>.`);
        return;
      }
      case "delete":
      case "delete-no":
        await editor(void 0, context.action === "delete");
        return;
      case "delete-yes":
        await (0, import_scheduledMessages.removeSchedule)(guild, id);
        await (0, import_discord2.redrawPanel)(
          interaction,
          (0, import_scheduledMessages.scheduleHub)((await (0, import_scheduledMessages.readSchedules)(guild)).messages, ownerId, "Deleted. It will not be posted.")
        );
        return;
      case "hub":
        await (0, import_discord2.redrawPanel)(interaction, (0, import_scheduledMessages.scheduleHub)((await (0, import_scheduledMessages.readSchedules)(guild)).messages, ownerId));
        return;
    }
  }
});
//# sourceMappingURL=schedule.js.map