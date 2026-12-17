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
var supportFacts_util_exports = {};
__export(supportFacts_util_exports, {
  FACTS: () => FACTS,
  fillFacts: () => fillFacts,
  unknownFacts: () => unknownFacts
});
module.exports = __toCommonJS(supportFacts_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_instance = require("../../config/instance.js");
var import_autoResponders = require("../autoResponders/autoResponders.util.js");
var import_casino = require("../casino/casino.constants.js");
var import_chance = require("../casino/chance.util.js");
var import_hilo = require("../casino/hilo.util.js");
var import_slots = require("../casino/slots.util.js");
var import_format = require("../format/format.util.js");
var import_polls = require("../polls/polls.constants.js");
var import_reminders = require("../reminders/reminders.constants.js");
var import_scheduledMessages = require("../scheduledMessages/scheduledMessages.constants.js");
var import_tempVoice = require("../tempVoice/tempVoice.constants.js");
var import_shared = require("@testify/shared");
const FACTS = {
  // Read when an article is filled, because the host's config is loaded after this module is.
  get "prefix.default"() {
    return (0, import_instance.instanceConfig)().defaultPrefix;
  },
  "prefix.maxLength": (0, import_format.formatNumber)(import_shared.SETTINGS_LIMITS.maxPrefix),
  "invite.permissions": new import_discord.PermissionsBitField(BigInt(import_shared.INVITE_PERMISSIONS)).toArray().map((name) => (0, import_format.humanisePermission)(name)).join(", "),
  "economy.startingWallet": (0, import_format.formatNumber)(import_constants.ECONOMY.startingWallet),
  "economy.dailyBase": (0, import_format.formatNumber)(import_constants.ECONOMY.dailyBase),
  "economy.dailyStreakBonus": (0, import_format.formatNumber)(import_constants.ECONOMY.dailyStreakBonus),
  "economy.dailyStreakCap": (0, import_format.formatNumber)(import_constants.ECONOMY.dailyStreakCap),
  "economy.dailyMax": (0, import_format.formatNumber)(import_constants.ECONOMY.dailyBase + import_constants.ECONOMY.dailyStreakCap * import_constants.ECONOMY.dailyStreakBonus),
  "economy.workMin": (0, import_format.formatNumber)(import_constants.ECONOMY.workMinPay),
  "economy.workMax": (0, import_format.formatNumber)(import_constants.ECONOMY.workMaxPay),
  "economy.begMax": (0, import_format.formatNumber)(import_constants.ECONOMY.begMax),
  "economy.robChance": `${String(Math.round(import_constants.ECONOMY.robSuccessChance * 100))}%`,
  "economy.robFine": `${String(Math.round(import_constants.ECONOMY.robFinePercent * 100))}%`,
  "economy.robMinWallet": (0, import_format.formatNumber)(import_constants.ECONOMY.robMinTargetWallet),
  "economy.heistMin": (0, import_format.formatNumber)(import_constants.ECONOMY.heistMinPlayers),
  "economy.heistMax": (0, import_format.formatNumber)(import_constants.ECONOMY.heistMaxPlayers),
  "economy.heistJoin": (0, import_format.formatDurationLong)(import_constants.ECONOMY.heistJoinWindowMs),
  "economy.inventoryMax": (0, import_format.formatNumber)(import_constants.ECONOMY.maxInventorySize),
  "economy.shopRolesMax": (0, import_format.formatNumber)(import_shared.SHOP_ROLE_LIMITS.max),
  "cooldown.daily": (0, import_format.formatDurationLong)(import_constants.ECONOMY_COOLDOWNS.daily),
  "cooldown.work": (0, import_format.formatDurationLong)(import_constants.ECONOMY_COOLDOWNS.work),
  "cooldown.rob": (0, import_format.formatDurationLong)(import_constants.ECONOMY_COOLDOWNS.rob),
  "cooldown.heist": (0, import_format.formatDurationLong)(import_constants.ECONOMY_COOLDOWNS.heist),
  "cooldown.beg": (0, import_format.formatDurationLong)(import_constants.ECONOMY_COOLDOWNS.beg),
  "casino.slotsReturn": `${((0, import_slots.slotsReturnToPlayer)() * 100).toFixed(1)}%`,
  "casino.slotsTop": `${(0, import_format.formatNumber)(import_slots.SLOT_PAYTABLE.diamond)}\xD7`,
  "casino.coinflipReturn": `${String(import_chance.COINFLIP_RETURN)}\xD7`,
  "casino.diceSeven": `${String(import_chance.DICE_RETURNS.seven)}\xD7`,
  "casino.hiloCut": `${String(Math.round((1 - import_hilo.HILO_EDGE) * 100))}%`,
  "casino.hiloCap": `${(0, import_format.formatNumber)(import_hilo.HILO_MAX_MULTIPLIER)}\xD7`,
  "casino.handIdle": (0, import_format.formatDurationLong)(import_casino.CASINO_TIMING.handIdleMs),
  "levelling.xpMin": (0, import_format.formatNumber)(import_constants.LEVELLING.xpPerMessageMin),
  "levelling.xpMax": (0, import_format.formatNumber)(import_constants.LEVELLING.xpPerMessageMax),
  "levelling.xpCooldown": (0, import_format.formatDurationLong)(import_constants.LEVELLING.messageCooldownMs),
  "levelling.xpForLevel1": (0, import_format.formatNumber)(import_constants.LEVELLING.xpForLevel(1)),
  "levelling.xpForLevel5": (0, import_format.formatNumber)(import_constants.LEVELLING.xpForLevel(5)),
  "levelling.xpForLevel10": (0, import_format.formatNumber)(import_constants.LEVELLING.xpForLevel(10)),
  "levelling.maxBoosts": (0, import_format.formatNumber)(import_shared.LEVEL_LIMITS.maxBoosts),
  "levelling.maxMultiplier": (0, import_format.formatNumber)(import_shared.LEVEL_LIMITS.maxMultiplier),
  "levelling.maxRewards": (0, import_format.formatNumber)(import_shared.LEVEL_LIMITS.maxRewards),
  "levelling.maxRewardLevel": (0, import_format.formatNumber)(import_shared.LEVEL_LIMITS.maxRewardLevel),
  "levelling.maxIgnoredChannels": (0, import_format.formatNumber)(import_shared.LEVEL_LIMITS.maxIgnoredChannels),
  "levelling.maxIgnoredRoles": (0, import_format.formatNumber)(import_shared.LEVEL_LIMITS.maxIgnoredRoles),
  "welcome.maxMessage": (0, import_format.formatNumber)(import_shared.WELCOME_LIMITS.maxMessage),
  "welcome.maxBackgroundMb": `${String(import_shared.WELCOME_LIMITS.maxBackgroundBytes / (1024 * 1024))} MB`,
  "sticky.minCap": (0, import_format.formatNumber)(import_shared.STICKY_LIMITS.minCap),
  "sticky.maxCap": (0, import_format.formatNumber)(import_shared.STICKY_LIMITS.maxCap),
  "sticky.maxPerServer": (0, import_format.formatNumber)(import_shared.STICKY_LIMITS.maxPerGuild),
  "giveaway.maxWinners": (0, import_format.formatNumber)(import_shared.GIVEAWAY_LIMITS.maxWinners),
  "giveaway.minDuration": (0, import_format.formatDurationLong)(import_shared.GIVEAWAY_LIMITS.minDurationMs),
  "giveaway.maxDuration": (0, import_format.formatDurationLong)(import_shared.GIVEAWAY_LIMITS.maxDurationMs),
  "lottery.maxWinners": (0, import_format.formatNumber)(import_shared.LOTTERY_LIMITS.maxWinners),
  "reminder.min": (0, import_format.formatDurationLong)(import_reminders.REMINDER_LIMITS.minMs),
  "reminder.max": (0, import_format.formatDurationLong)(import_reminders.REMINDER_LIMITS.maxMs),
  "reminder.maxActive": (0, import_format.formatNumber)(import_reminders.REMINDER_LIMITS.maxActive),
  "roleMenu.maxPerServer": (0, import_format.formatNumber)(import_shared.ROLE_MENU_LIMITS.maxPerGuild),
  "roleMenu.maxRoles": (0, import_format.formatNumber)(import_shared.ROLE_MENU_LIMITS.maxRoles),
  "starboard.minStars": (0, import_format.formatNumber)(import_shared.STARBOARD_LIMITS.minThreshold),
  "starboard.maxStars": (0, import_format.formatNumber)(import_shared.STARBOARD_LIMITS.maxThreshold),
  "starboard.defaultStars": (0, import_format.formatNumber)(import_shared.STARBOARD_LIMITS.defaultThreshold),
  "tempVoice.maxPeople": (0, import_format.formatNumber)(import_shared.TEMP_VOICE_LIMITS.maxUserLimit),
  "tempVoice.makePause": (0, import_format.formatDurationLong)(import_tempVoice.MAKE_PAUSE_MS),
  "treasure.minMessages": (0, import_format.formatNumber)(import_shared.TREASURE_DEFAULTS.minMessages),
  "treasure.maxMessages": (0, import_format.formatNumber)(import_shared.TREASURE_DEFAULTS.maxMessages),
  "treasure.minAmount": (0, import_format.formatNumber)(import_shared.TREASURE_DEFAULTS.minAmount),
  "treasure.maxAmount": (0, import_format.formatNumber)(import_shared.TREASURE_DEFAULTS.maxAmount),
  "treasure.cooldown": (0, import_format.formatDurationLong)(import_shared.TREASURE_DEFAULTS.cooldownMs),
  "treasure.maxAmountLimit": (0, import_format.formatNumber)(import_shared.TREASURE_LIMITS.maxAmount),
  "ticket.closeDelay": (0, import_format.formatDurationLong)(import_constants.TICKET.closeDelayMs),
  "poll.minAnswers": (0, import_format.formatNumber)(import_polls.POLL_LIMITS.minAnswers),
  "poll.maxAnswers": (0, import_format.formatNumber)(import_polls.POLL_LIMITS.maxAnswers),
  "poll.defaultDuration": (0, import_format.formatDurationLong)(import_polls.POLL_LIMITS.defaultHours * import_constants.HOUR_MS),
  "poll.maxDuration": (0, import_format.formatDurationLong)(import_polls.POLL_LIMITS.maxHours * import_constants.HOUR_MS),
  "afk.maxNote": (0, import_format.formatNumber)(import_constants.AFK.maxNote),
  "afk.keep": (0, import_format.formatDurationLong)(import_constants.AFK.keepDays * import_constants.DAY_MS),
  "afk.noticeEvery": (0, import_format.formatDurationLong)(import_constants.AFK.noticeEveryMs),
  "autoResponder.maxPerServer": (0, import_format.formatNumber)(import_shared.AUTO_RESPONDER_LIMITS.maxPerGuild),
  "autoResponder.pause": (0, import_format.formatDurationLong)(import_autoResponders.ANSWER_EVERY_MS),
  "schedule.maxPerServer": (0, import_format.formatNumber)(import_shared.SCHEDULE_LIMITS.maxPerGuild),
  "schedule.lateBy": (0, import_format.formatDurationLong)(import_scheduledMessages.SCHEDULE_TIMING.lateByMs),
  "schedule.maxAhead": (0, import_format.formatDurationLong)(import_shared.SCHEDULE_LIMITS.maxAheadDays * import_constants.DAY_MS),
  "birthday.maxMessage": (0, import_format.formatNumber)(import_shared.BIRTHDAY_LIMITS.maxMessage),
  "raid.maxAccountAge": (0, import_format.formatDurationLong)(import_shared.RAID_LIMITS.maxAccountAgeMinutes * import_constants.MINUTE_MS),
  "raid.alertEvery": (0, import_format.formatDurationLong)(import_shared.RAID_LIMITS.alertEveryMinutes * import_constants.MINUTE_MS),
  "directory.maxBatch": (0, import_format.formatNumber)(import_shared.DIRECTORY_LIMITS.maxBatch)
};
const FACT = /\{fact:([a-zA-Z0-9.]+)\}/g;
function unknownFacts(text) {
  return [...text.matchAll(FACT)].map((match) => match[1] ?? "").filter((key) => FACTS[key] === void 0);
}
function fillFacts(text) {
  return text.replace(FACT, (whole, key) => FACTS[key] ?? whole);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FACTS,
  fillFacts,
  unknownFacts
});
//# sourceMappingURL=supportFacts.util.js.map