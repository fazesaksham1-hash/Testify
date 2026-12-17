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
var reminderActions_util_exports = {};
__export(reminderActions_util_exports, {
  deliverReminder: () => deliverReminder,
  reminderDelay: () => reminderDelay,
  reminderText: () => reminderText,
  setReminder: () => setReminder
});
module.exports = __toCommonJS(reminderActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_reminderRepository = require("../../database/repositories/reminderRepository.js");
var import_duration = require("../format/duration.util.js");
var import_format = require("../format/format.util.js");
var import_reminderPanel = require("./reminderPanel.util.js");
var import_reminders = require("./reminders.constants.js");
var import_shared = require("@testify/shared");
function reminderDelay(input) {
  const delay = (0, import_duration.parseDuration)(input);
  if (delay === null) throw new import_errors.UserFacingError("Say when as a length of time, such as `10m`, `2h` or `3d`.");
  if (delay < import_reminders.REMINDER_LIMITS.minMs) {
    throw new import_errors.UserFacingError(`A reminder has to be at least ${(0, import_format.formatDurationLong)(import_reminders.REMINDER_LIMITS.minMs)} away.`);
  }
  if (delay > import_reminders.REMINDER_LIMITS.maxMs) {
    throw new import_errors.UserFacingError(`A reminder can be at most ${(0, import_format.formatDurationLong)(import_reminders.REMINDER_LIMITS.maxMs)} away.`);
  }
  return delay;
}
function reminderText(input) {
  const value = (0, import_shared.sanitiseText)(input);
  if (value === "") throw new import_errors.UserFacingError("Say what to remind you of.");
  if (value.length > import_reminders.REMINDER_LIMITS.maxText) {
    throw new import_errors.UserFacingError(`Keep a reminder under ${String(import_reminders.REMINDER_LIMITS.maxText)} characters.`);
  }
  return value;
}
async function setReminder(request) {
  const delay = reminderDelay(request.when);
  const text = reminderText(request.about);
  if (await (0, import_reminderRepository.countReminders)(request.userId) >= import_reminders.REMINDER_LIMITS.maxActive) {
    throw new import_errors.UserFacingError(
      `You already have ${String(import_reminders.REMINDER_LIMITS.maxActive)} reminders. Cancel one with \`/remind list\` first.`
    );
  }
  const inServer = request.guildId !== null && request.channelId !== null;
  return (0, import_reminderRepository.createReminder)({
    userId: request.userId,
    guildId: request.guildId,
    channelId: inServer ? request.channelId : null,
    text,
    dueAt: new Date((request.now ?? /* @__PURE__ */ new Date()).getTime() + delay),
    deliver: inServer ? "channel" : "dm"
  });
}
const NEVER = /* @__PURE__ */ new Set([
  import_discord.RESTJSONErrorCodes.CannotSendMessagesToThisUser,
  import_discord.RESTJSONErrorCodes.UnknownUser,
  import_discord.RESTJSONErrorCodes.UnknownChannel,
  import_discord.RESTJSONErrorCodes.MissingAccess,
  import_discord.RESTJSONErrorCodes.MissingPermissions
]);
function isFinal(error) {
  return error instanceof import_discord.DiscordAPIError && typeof error.code === "number" && NEVER.has(error.code);
}
async function deliverReminder(client, reminder) {
  if (reminder.deliver === "channel" && reminder.guildId !== null && reminder.channelId !== null) {
    const guild = client.guilds.cache.get(reminder.guildId);
    const stillHere = await guild?.members.fetch(reminder.userId).catch(() => null);
    const channel = stillHere ? await guild?.channels.fetch(reminder.channelId).catch(() => null) : null;
    if (channel?.isSendable() === true) {
      try {
        await channel.send({
          content: (0, import_reminderPanel.deliveredText)(reminder, "channel"),
          allowedMentions: { users: [reminder.userId] }
        });
        return "channel";
      } catch (error) {
        if (!isFinal(error)) throw error;
      }
    }
  }
  try {
    const user = await client.users.fetch(reminder.userId);
    await user.send({ content: (0, import_reminderPanel.deliveredText)(reminder, "dm"), allowedMentions: { parse: [] } });
    return "dm";
  } catch (error) {
    if (isFinal(error)) return null;
    throw error;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  deliverReminder,
  reminderDelay,
  reminderText,
  setReminder
});
//# sourceMappingURL=reminderActions.util.js.map