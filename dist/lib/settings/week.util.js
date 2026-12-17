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
var week_util_exports = {};
__export(week_util_exports, {
  birthdayAt: () => birthdayAt,
  readWeek: () => readWeek,
  scheduleTimes: () => scheduleTimes
});
module.exports = __toCommonJS(week_util_exports);
var import_constants = require("../../config/constants.js");
var import_birthdayRepository = require("../../database/repositories/birthdayRepository.js");
var import_scheduledMessageRepository = require("../../database/repositories/scheduledMessageRepository.js");
var import_birthdayActions = require("../birthdays/birthdayActions.util.js");
var import_birthdays = require("../birthdays/birthdays.util.js");
var import_lotteryActions = require("../economy/lotteryActions.util.js");
var import_giveawayActions = require("../giveaways/giveawayActions.util.js");
var import_scheduledMessages = require("../scheduledMessages/scheduledMessages.util.js");
var import_shared = require("@testify/shared");
function scheduleTimes(schedule, now, to) {
  const times = [];
  let at = schedule.nextAt < now ? (0, import_scheduledMessages.nextAfter)(schedule.nextAt, schedule.repeat, now) : schedule.nextAt;
  while (at !== null && at < to && times.length < import_shared.WEEK_LIMITS.perSchedule) {
    times.push(at);
    at = (0, import_scheduledMessages.nextAfter)(at, schedule.repeat, at);
  }
  return times;
}
function birthdayAt(day, month, now) {
  const wait = (0, import_birthdays.daysUntil)(day, month, now);
  if (wait >= import_shared.WEEK_LIMITS.days) return null;
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) + wait * import_constants.DAY_MS);
}
async function readWeek(client, guild, now = /* @__PURE__ */ new Date(), off = import_shared.NONE_OFF) {
  const to = new Date(now.getTime() + import_shared.WEEK_LIMITS.days * import_constants.DAY_MS);
  const within = (at) => at >= now && at < to;
  const [schedules, lottery, giveaways, birthdaySettings, birthdays] = await Promise.all([
    (0, import_scheduledMessageRepository.listSchedules)(guild.id),
    off.has("lottery") ? null : (0, import_lotteryActions.readLottery)(guild.id),
    off.has("giveaways") ? [] : (0, import_giveawayActions.listGiveaways)(client, guild.id),
    off.has("birthdays") ? null : (0, import_birthdayActions.readBirthdaySettings)(guild),
    off.has("birthdays") ? [] : (0, import_birthdayRepository.listBirthdays)(guild.id)
  ]);
  const events = [
    ...schedules.flatMap(
      (schedule) => scheduleTimes(schedule, now, to).map((at) => ({
        kind: "scheduled",
        at: at.toISOString(),
        id: schedule.id,
        channelId: schedule.channelId,
        message: schedule.message,
        repeat: schedule.repeat
      }))
    ),
    ...giveaways.filter((row) => !row.ended && within(new Date(row.endAt))).map((row) => ({
      kind: "giveaway",
      at: row.endAt,
      messageId: row.messageId,
      channelId: row.channelId,
      prize: row.prize
    }))
  ];
  if (lottery?.enabled === true && !lottery.frozen && lottery.nextDrawAt !== null && within(new Date(lottery.nextDrawAt))) {
    events.push({ kind: "lottery", at: lottery.nextDrawAt, prizePool: lottery.prizePool });
  }
  if (birthdaySettings?.enabled === true) {
    for (const entry of birthdays) {
      const at = birthdayAt(entry.day, entry.month, now);
      if (at === null) continue;
      events.push({
        kind: "birthday",
        at: at.toISOString(),
        userId: entry.userId,
        name: guild.members.cache.get(entry.userId)?.displayName ?? entry.username
      });
    }
  }
  events.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return { from: now.toISOString(), to: to.toISOString(), events };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  birthdayAt,
  readWeek,
  scheduleTimes
});
//# sourceMappingURL=week.util.js.map