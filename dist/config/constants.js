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
var constants_exports = {};
__export(constants_exports, {
  AFK: () => AFK,
  ANALYTICS: () => ANALYTICS,
  AUDIT: () => AUDIT,
  CACHE: () => CACHE,
  COUNTING_DEFAULT_MAX: () => COUNTING_DEFAULT_MAX,
  DAY_MS: () => DAY_MS,
  ECONOMY: () => ECONOMY,
  ECONOMY_COOLDOWNS: () => ECONOMY_COOLDOWNS,
  HOUR_MS: () => HOUR_MS,
  INTERVALS: () => INTERVALS,
  LEVELLING: () => LEVELLING,
  LIMITS: () => LIMITS,
  MINUTE_MS: () => MINUTE_MS,
  SECOND_MS: () => SECOND_MS,
  TICKET: () => TICKET,
  TREASURE_DEFAULTS: () => import_shared.TREASURE_DEFAULTS,
  WEEK_MS: () => WEEK_MS
});
module.exports = __toCommonJS(constants_exports);
var import_shared = require("@testify/shared");
const SECOND_MS = 1e3;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;
const ECONOMY_COOLDOWNS = {
  daily: DAY_MS,
  work: 3 * HOUR_MS,
  rob: HOUR_MS,
  heist: 3 * HOUR_MS,
  beg: 5 * MINUTE_MS
};
const ECONOMY = {
  startingWallet: 500,
  startingBank: 0,
  maxInventorySize: 50,
  dailyBase: 250,
  dailyStreakBonus: 50,
  dailyStreakCap: 30,
  workMinPay: 150,
  workMaxPay: 600,
  begMin: 0,
  begMax: 120,
  robMinTargetWallet: 100,
  robSuccessChance: 0.4,
  robFinePercent: 0.15,
  heistMinPlayers: 2,
  heistMaxPlayers: 5,
  heistJoinWindowMs: 60 * SECOND_MS,
  transferMin: 1
};
const LEVELLING = {
  xpPerMessageMin: 5,
  xpPerMessageMax: 15,
  messageCooldownMs: 60 * SECOND_MS,
  /** XP required to reach `level` from zero. */
  xpForLevel: (level) => level * level * 100
};
const INTERVALS = {
  presenceRotationMs: 30 * SECOND_MS,
  lotteryCheckMs: MINUTE_MS,
  insightsFlushMs: MINUTE_MS,
  commandLogFlushMs: 5 * SECOND_MS,
  softbanCheckMs: MINUTE_MS,
  reminderCheckMs: 30 * SECOND_MS,
  scheduledMessageCheckMs: 30 * SECOND_MS,
  birthdayCheckMs: HOUR_MS,
  tempVoiceSweepMs: 10 * MINUTE_MS,
  fixedStatsRefreshMs: 5 * MINUTE_MS,
  passiveIncomeMs: HOUR_MS
};
const CACHE = {
  guildSettingsTtlMs: 5 * MINUTE_MS,
  guildSettingsMaxEntries: 5e3,
  blacklistTtlMs: MINUTE_MS
};
const LIMITS = {
  /** Discord hard limits. */
  customIdLength: 100,
  messageContent: 2e3,
  embedDescription: 4096,
  embedFieldValue: 1024,
  embedTitle: 256,
  bulkDeleteMax: 100,
  bulkDeleteMin: 1,
  externalApiTimeoutMs: 10 * SECOND_MS
};
const TICKET = {
  namePrefix: "ticket-",
  closeDelayMs: 5 * SECOND_MS
};
const COUNTING_DEFAULT_MAX = 1e6;
const ANALYTICS = {
  /** What the owner's list of servers counts commands and dashboard use over. */
  defaultWindowDays: 30
};
const AUDIT = { retentionDays: 90 };
const AFK = {
  maxNote: 100,
  /** A note its member never came back to clear is deleted after this many days. */
  keepDays: 30,
  /** How often one channel is told that the same member is away. */
  noticeEveryMs: MINUTE_MS,
  /** How long the notice stays up before it tidies itself away. */
  noticeShowsMs: 30 * SECOND_MS
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AFK,
  ANALYTICS,
  AUDIT,
  CACHE,
  COUNTING_DEFAULT_MAX,
  DAY_MS,
  ECONOMY,
  ECONOMY_COOLDOWNS,
  HOUR_MS,
  INTERVALS,
  LEVELLING,
  LIMITS,
  MINUTE_MS,
  SECOND_MS,
  TICKET,
  TREASURE_DEFAULTS,
  WEEK_MS
});
//# sourceMappingURL=constants.js.map