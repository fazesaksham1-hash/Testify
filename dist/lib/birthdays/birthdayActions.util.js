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
var birthdayActions_util_exports = {};
__export(birthdayActions_util_exports, {
  applyBirthdaySettings: () => applyBirthdaySettings,
  birthdayPost: () => birthdayPost,
  forgetLeaver: () => forgetLeaver,
  postBirthday: () => postBirthday,
  readBirthdayOverview: () => readBirthdayOverview,
  readBirthdaySettings: () => readBirthdaySettings,
  removeOwnBirthday: () => removeOwnBirthday,
  setOwnBirthday: () => setOwnBirthday
});
module.exports = __toCommonJS(birthdayActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_birthdayRepository = require("../../database/repositories/birthdayRepository.js");
var import_birthdays = require("./birthdays.util.js");
var import_channels = require("../discord/channels.util.js");
var import_shared = require("@testify/shared");
async function readBirthdaySettings(guild) {
  const stored = await (0, import_birthdayRepository.getBirthdaySettings)(guild.id);
  const channelId = stored?.channelId ?? null;
  return {
    enabled: stored?.enabled ?? false,
    channelId,
    message: stored?.message ?? import_shared.DEFAULT_BIRTHDAY_MESSAGE,
    canSend: channelId !== null && (0, import_channels.canPostIn)(guild, channelId)
  };
}
async function applyBirthdaySettings(guild, patch, updatedBy) {
  const current = await readBirthdaySettings(guild);
  const channelId = patch.channelId === void 0 ? current.channelId : patch.channelId;
  if (patch.enabled === true && channelId === null) {
    throw new import_errors.UserFacingError("Pick a channel for birthdays before turning them on.");
  }
  if (patch.channelId !== void 0 && patch.channelId !== null && !(0, import_channels.canPostIn)(guild, patch.channelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  await (0, import_birthdayRepository.saveBirthdaySettings)(
    guild.id,
    {
      enabled: channelId === null ? false : patch.enabled ?? current.enabled,
      channelId,
      message: patch.message ?? current.message
    },
    updatedBy
  );
  return readBirthdaySettings(guild);
}
async function setOwnBirthday(guildId, user, day, month) {
  if (!(0, import_shared.isBirthday)(day, month)) throw new import_errors.UserFacingError("That is not a day in that month.");
  return (0, import_birthdayRepository.shareBirthday)(guildId, user.id, user.username, day, month);
}
async function removeOwnBirthday(guildId, userId) {
  if (!await (0, import_birthdayRepository.forgetBirthday)(guildId, userId)) {
    throw new import_errors.UserFacingError("You have not shared your birthday with this server.");
  }
}
async function forgetLeaver(guildId, userId) {
  await (0, import_birthdayRepository.forgetBirthday)(guildId, userId);
}
async function upcomingBirthdays(guild, now = /* @__PURE__ */ new Date(), limit = import_shared.BIRTHDAY_LIMITS.upcoming) {
  const shared = await (0, import_birthdayRepository.listBirthdays)(guild.id);
  return shared.map((entry) => ({ entry, wait: (0, import_birthdays.daysUntil)(entry.day, entry.month, now) })).sort((a, b) => a.wait - b.wait || a.entry.username.localeCompare(b.entry.username)).slice(0, limit).map(({ entry }) => ({
    userId: entry.userId,
    name: guild.members.cache.get(entry.userId)?.displayName ?? entry.username,
    day: entry.day,
    month: entry.month
  }));
}
async function readBirthdayOverview(guild, now = /* @__PURE__ */ new Date()) {
  const [settings, shared, upcoming] = await Promise.all([
    readBirthdaySettings(guild),
    (0, import_birthdayRepository.countBirthdays)(guild.id),
    upcomingBirthdays(guild, now)
  ]);
  return { ...settings, shared, upcoming };
}
function birthdayPost(member, guild, settings) {
  return {
    content: (0, import_shared.fillTemplate)(settings.message, {
      mention: `<@${member.id}>`,
      username: member.username,
      serverName: guild.name,
      memberCount: guild.memberCount
    }),
    allowedMentions: { users: [member.id] }
  };
}
const NOT_HERE = /* @__PURE__ */ new Set([import_discord.RESTJSONErrorCodes.UnknownMember, import_discord.RESTJSONErrorCodes.UnknownUser]);
async function postBirthday(client, birthday, settings) {
  const guild = client.guilds.cache.get(birthday.guildId);
  if (guild === void 0 || settings.channelId === null) return "unreachable";
  const member = await guild.members.fetch(birthday.userId).catch((error) => {
    if (error instanceof import_discord.DiscordAPIError && NOT_HERE.has(Number(error.code))) return null;
    throw error;
  });
  if (member === null) return "gone";
  const channel = await guild.channels.fetch(settings.channelId).catch(() => null);
  if (channel?.isSendable() !== true) return "unreachable";
  await channel.send(birthdayPost({ id: member.id, username: member.user.username }, guild, settings));
  return "sent";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyBirthdaySettings,
  birthdayPost,
  forgetLeaver,
  postBirthday,
  readBirthdayOverview,
  readBirthdaySettings,
  removeOwnBirthday,
  setOwnBirthday
});
//# sourceMappingURL=birthdayActions.util.js.map