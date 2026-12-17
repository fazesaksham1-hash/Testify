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
var scheduleJobs_event_exports = {};
__export(scheduleJobs_event_exports, {
  default: () => scheduleJobs_event_default
});
module.exports = __toCommonJS(scheduleJobs_event_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_event = require("../../core/event.js");
var import_birthdays = require("../../jobs/birthdays.util.js");
var import_casinoSweep = require("../../jobs/casinoSweep.util.js");
var import_lotteryDraw = require("../../jobs/lotteryDraw.util.js");
var import_musicScratchSweep = require("../../jobs/musicScratchSweep.util.js");
var import_passiveIncome = require("../../jobs/passiveIncome.util.js");
var import_refreshBotStats = require("../../jobs/refreshBotStats.util.js");
var import_reminders = require("../../jobs/reminders.util.js");
var import_scheduledMessages = require("../../jobs/scheduledMessages.util.js");
var import_softbanExpiry = require("../../jobs/softbanExpiry.util.js");
var import_statusHeartbeat = require("../../jobs/statusHeartbeat.util.js");
var import_tempVoiceSweep = require("../../jobs/tempVoiceSweep.util.js");
var import_bot = require("../../lib/bot/index.js");
var import_casino = require("../../lib/casino/index.js");
var import_giveaways = require("../../lib/giveaways/index.js");
var import_info = require("../../lib/info/index.js");
var import_shared = require("@testify/shared");
var scheduleJobs_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.ClientReady,
  once: true,
  run(client) {
    const on = (name) => !(0, import_shared.partIsOff)(client.featuresOff, "jobs", name);
    const every = (name, ms, task) => {
      if (on(name)) client.timers.every(name, ms, task);
    };
    const after = (name, ms, task) => {
      if (on(name)) client.timers.after(name, ms, task);
    };
    every("lottery", import_constants.INTERVALS.lotteryCheckMs, () => (0, import_lotteryDraw.runLotteryDraws)(client));
    every("softbans", import_constants.INTERVALS.softbanCheckMs, () => (0, import_softbanExpiry.processExpiredSoftbans)(client));
    every("reminders", import_constants.INTERVALS.reminderCheckMs, () => (0, import_reminders.deliverDueReminders)(client));
    every("scheduled-messages", import_constants.INTERVALS.scheduledMessageCheckMs, () => (0, import_scheduledMessages.postDueSchedules)(client));
    after("birthdays-first", 2 * import_constants.MINUTE_MS, () => (0, import_birthdays.announceBirthdays)(client));
    every("birthdays", import_constants.INTERVALS.birthdayCheckMs, () => (0, import_birthdays.announceBirthdays)(client));
    every("passive-income", import_constants.INTERVALS.passiveIncomeMs, () => (0, import_passiveIncome.payPassiveIncome)(client));
    every("bot-stats", import_constants.INTERVALS.fixedStatsRefreshMs, () => (0, import_refreshBotStats.refreshBotStats)(client));
    every("insights", import_constants.INTERVALS.insightsFlushMs, () => (0, import_info.flushActivity)(client.logger));
    every("casino-hands", import_casino.CASINO_TIMING.sweepEveryMs, () => (0, import_casinoSweep.settleIdleHands)(client));
    every("roulette-rounds", import_casino.CASINO_TIMING.sweepEveryMs, () => (0, import_casino.spinOverdueRounds)(client));
    every("command-log", import_constants.INTERVALS.commandLogFlushMs, () => (0, import_bot.flushCommandLog)(client));
    after("temp-voice-first", 30 * import_constants.SECOND_MS, () => (0, import_tempVoiceSweep.sweepTempVoice)(client));
    every("temp-voice", import_constants.INTERVALS.tempVoiceSweepMs, () => (0, import_tempVoiceSweep.sweepTempVoice)(client));
    after("music-scratch", 30 * import_constants.SECOND_MS, () => (0, import_musicScratchSweep.sweepMusicScratch)(client));
    after("giveaways", 5 * import_constants.SECOND_MS, () => {
      (0, import_giveaways.giveaways)(client);
    });
    (0, import_bot.startEventLoopMonitor)();
    (0, import_bot.watchDiscordApi)(client);
    after("status-first", import_constants.MINUTE_MS, () => (0, import_statusHeartbeat.recordHeartbeat)(client));
    every("status", import_shared.STATUS_LIMITS.sampleEveryMs, () => (0, import_statusHeartbeat.recordHeartbeat)(client));
    client.logger.debug({ jobs: client.timers.names() }, "[JOBS] Scheduled the background jobs.");
  }
});
//# sourceMappingURL=scheduleJobs.event.js.map