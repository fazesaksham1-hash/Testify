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
var reminder_exports = {};
__export(reminder_exports, {
  default: () => reminder_default
});
module.exports = __toCommonJS(reminder_exports);
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_reminderRepository = require("../database/repositories/reminderRepository.js");
var import_reminders = require("../lib/reminders/index.js");
var reminder_default = (0, import_button.defineButton)({
  id: import_reminders.REMINDER_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (!interaction.isButton()) return;
    const ownerId = interaction.user.id;
    const [reminderId = "", page = "0"] = context.args;
    switch (context.action) {
      case "deliver": {
        const reminder = await (0, import_reminderRepository.findReminder)(ownerId, reminderId);
        if (reminder === null) throw new import_errors.UserFacingError("That reminder has already gone off or been cancelled.");
        if (!(0, import_reminders.canPingHere)(reminder)) return;
        const changed = await (0, import_reminderRepository.setReminderDelivery)(ownerId, reminderId, reminder.deliver === "dm" ? "channel" : "dm");
        if (changed === null) throw new import_errors.UserFacingError("That reminder has already gone off or been cancelled.");
        await interaction.update((0, import_reminders.reminderConfirm)(changed, ownerId));
        return;
      }
      case "cancel": {
        const reminder = await (0, import_reminderRepository.findReminder)(ownerId, reminderId);
        if (reminder === null || !await (0, import_reminderRepository.cancelReminder)(ownerId, reminderId)) {
          throw new import_errors.UserFacingError("That reminder has already gone off or been cancelled.");
        }
        await interaction.update((0, import_reminders.reminderCancelled)(reminder));
        return;
      }
      case "drop": {
        const cancelled = await (0, import_reminderRepository.cancelReminder)(ownerId, reminderId);
        const note = cancelled ? "Cancelled." : "That one had already gone off.";
        await interaction.update((0, import_reminders.reminderList)(await (0, import_reminderRepository.listReminders)(ownerId), Number(page), ownerId, note));
        return;
      }
      case "goto": {
        const [, target = "0"] = context.args;
        await interaction.update((0, import_reminders.reminderList)(await (0, import_reminderRepository.listReminders)(ownerId), Number(target), ownerId));
        return;
      }
      default:
        return;
    }
  }
});
//# sourceMappingURL=reminder.js.map