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
var reminders_util_exports = {};
__export(reminders_util_exports, {
  deliverDueReminders: () => deliverDueReminders
});
module.exports = __toCommonJS(reminders_util_exports);
var import_errors = require("../core/errors.js");
var import_reminderRepository = require("../database/repositories/reminderRepository.js");
var import_bot = require("../lib/bot/index.js");
var import_reminders = require("../lib/reminders/index.js");
async function deliverDueReminders(client, now = /* @__PURE__ */ new Date()) {
  for (let processed = 0; processed < import_reminders.REMINDER_LIMITS.perRun; processed += 1) {
    const reminder = await (0, import_reminderRepository.claimDueReminder)(now, import_reminders.REMINDER_LIMITS.leaseMs);
    if (reminder === null) return;
    try {
      const where = await (0, import_reminders.deliverReminder)(client, reminder);
      if (where === null) {
        client.logger.debug(
          { userId: reminder.userId },
          "[REMINDERS] A reminder could not reach its owner by channel or DM, so it was dropped."
        );
      } else {
        (0, import_bot.recordAction)(client, "reminder_sent", reminder.guildId);
      }
      await (0, import_reminderRepository.finishReminder)(reminder.id);
    } catch (error) {
      const stale = now.getTime() - reminder.dueAt.getTime() > import_reminders.REMINDER_LIMITS.giveUpAfterMs;
      client.logger.warn(
        { err: (0, import_errors.toError)(error), userId: reminder.userId },
        stale ? "[REMINDERS] A reminder a day overdue still could not be sent, so it was dropped." : "[REMINDERS] A reminder could not be sent. It will be tried again in a couple of minutes."
      );
      if (stale) await (0, import_reminderRepository.finishReminder)(reminder.id);
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  deliverDueReminders
});
//# sourceMappingURL=reminders.util.js.map