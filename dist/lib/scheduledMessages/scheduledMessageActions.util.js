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
var scheduledMessageActions_util_exports = {};
__export(scheduledMessageActions_util_exports, {
  addSchedule: () => addSchedule,
  changeSchedule: () => changeSchedule,
  deliverSchedule: () => deliverSchedule,
  postIn: () => postIn,
  readSchedule: () => readSchedule,
  readSchedules: () => readSchedules,
  removeSchedule: () => removeSchedule
});
module.exports = __toCommonJS(scheduledMessageActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_scheduledMessageRepository = require("../../database/repositories/scheduledMessageRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_duration = require("../format/duration.util.js");
var import_problemText = require("../format/problemText.util.js");
var import_shared = require("@testify/shared");
const GONE = "That scheduled message has been deleted, or has already been posted.";
function publicSchedule(guild, stored) {
  return {
    id: stored.id,
    channelId: stored.channelId,
    message: stored.message,
    repeat: stored.repeat,
    nextAt: stored.nextAt.toISOString(),
    canSend: (0, import_channels.canPostIn)(guild, stored.channelId)
  };
}
async function readSchedules(guild) {
  const stored = await (0, import_scheduledMessageRepository.listSchedules)(guild.id);
  return { messages: stored.map((entry) => publicSchedule(guild, entry)), limit: import_shared.SCHEDULE_LIMITS.maxPerGuild };
}
async function readSchedule(guild, id) {
  const stored = await (0, import_scheduledMessageRepository.findSchedule)(guild.id, id);
  if (stored === null) throw new import_errors.UserFacingError(GONE);
  return publicSchedule(guild, stored);
}
function postIn(input, now = /* @__PURE__ */ new Date()) {
  const delay = (0, import_duration.parseDuration)(input);
  if (delay === null) throw new import_errors.UserFacingError((0, import_problemText.problemText)((0, import_shared.problem)("schedule.time")));
  return new Date(now.getTime() + delay);
}
function checkedContent(guild, fields) {
  const clean = { ...fields, message: (0, import_shared.sanitiseText)(fields.message) };
  const blocked = (0, import_shared.scheduleContentBlocked)(clean);
  if (blocked !== null) throw new import_errors.UserFacingError((0, import_problemText.problemText)(blocked));
  if (clean.message.length > import_shared.SCHEDULE_LIMITS.maxMessage) {
    throw new import_errors.UserFacingError(`Keep the message to ${String(import_shared.SCHEDULE_LIMITS.maxMessage)} characters.`);
  }
  if (!(0, import_channels.canPostIn)(guild, clean.channelId)) {
    throw new import_errors.UserFacingError(`I cannot post in <#${clean.channelId}>. Give me Send Messages there, or pick another.`);
  }
  return clean;
}
function checkedTime(nextAt, now) {
  const blocked = (0, import_shared.scheduleTimeBlocked)(nextAt, now);
  if (blocked !== null) throw new import_errors.UserFacingError((0, import_problemText.problemText)(blocked));
  return nextAt;
}
async function addSchedule(guild, fields, updatedBy, now = /* @__PURE__ */ new Date()) {
  if (await (0, import_scheduledMessageRepository.countSchedules)(guild.id) >= import_shared.SCHEDULE_LIMITS.maxPerGuild) {
    throw new import_errors.UserFacingError(
      `A server can keep ${String(import_shared.SCHEDULE_LIMITS.maxPerGuild)} scheduled messages. Delete one to add another.`
    );
  }
  const clean = { ...checkedContent(guild, fields), nextAt: checkedTime(fields.nextAt, now) };
  return publicSchedule(guild, await (0, import_scheduledMessageRepository.createSchedule)(guild.id, clean, updatedBy));
}
async function changeSchedule(guild, id, changes, updatedBy, now = /* @__PURE__ */ new Date()) {
  const current = await (0, import_scheduledMessageRepository.findSchedule)(guild.id, id);
  if (current === null) throw new import_errors.UserFacingError(GONE);
  const content = checkedContent(guild, {
    channelId: changes.channelId ?? current.channelId,
    message: changes.message ?? current.message
  });
  const saved = await (0, import_scheduledMessageRepository.updateSchedule)(
    guild.id,
    id,
    {
      ...content,
      repeat: changes.repeat ?? current.repeat,
      ...changes.nextAt === void 0 || changes.nextAt.getTime() === current.nextAt.getTime() ? {} : { nextAt: checkedTime(changes.nextAt, now) }
    },
    updatedBy
  );
  if (saved === null) throw new import_errors.UserFacingError(GONE);
  return publicSchedule(guild, saved);
}
async function removeSchedule(guild, id) {
  if (!await (0, import_scheduledMessageRepository.deleteSchedule)(guild.id, id)) throw new import_errors.UserFacingError(GONE);
}
const NEVER = /* @__PURE__ */ new Set([
  import_discord.RESTJSONErrorCodes.UnknownChannel,
  import_discord.RESTJSONErrorCodes.MissingAccess,
  import_discord.RESTJSONErrorCodes.MissingPermissions
]);
async function deliverSchedule(client, schedule) {
  const guild = client.guilds.cache.get(schedule.guildId);
  const channel = await guild?.channels.fetch(schedule.channelId).catch((error) => {
    if (willNeverWork(error)) return null;
    throw error;
  });
  if (channel?.isSendable() !== true) return "unreachable";
  try {
    await channel.send({ content: schedule.message, allowedMentions: { parse: [] } });
    return "sent";
  } catch (error) {
    if (willNeverWork(error)) return "unreachable";
    throw error;
  }
}
function willNeverWork(error) {
  return error instanceof import_discord.DiscordAPIError && typeof error.code === "number" && NEVER.has(error.code);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addSchedule,
  changeSchedule,
  deliverSchedule,
  postIn,
  readSchedule,
  readSchedules,
  removeSchedule
});
//# sourceMappingURL=scheduledMessageActions.util.js.map