"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var database_exports = {};
module.exports = __toCommonJS(database_exports);
__reExport(database_exports, require("./connection"), module.exports);
__reExport(database_exports, require("./duplicateKey.util"), module.exports);
__reExport(database_exports, require("./readCache.util"), module.exports);
__reExport(database_exports, require("./recordFilter.util"), module.exports);
__reExport(database_exports, require("./models/afk.schema"), module.exports);
__reExport(database_exports, require("./models/analyticsOptOut.schema"), module.exports);
__reExport(database_exports, require("./models/antiLink.schema"), module.exports);
__reExport(database_exports, require("./models/appeal.schema"), module.exports);
__reExport(database_exports, require("./models/auditLog.schema"), module.exports);
__reExport(database_exports, require("./models/autoResponder.schema"), module.exports);
__reExport(database_exports, require("./models/autoRole.schema"), module.exports);
__reExport(database_exports, require("./models/birthday.schema"), module.exports);
__reExport(database_exports, require("./models/botSettings.schema"), module.exports);
__reExport(database_exports, require("./models/botStats.schema"), module.exports);
__reExport(database_exports, require("./models/casinoHand.schema"), module.exports);
__reExport(database_exports, require("./models/casinoSettings.schema"), module.exports);
__reExport(database_exports, require("./models/casinoStats.schema"), module.exports);
__reExport(database_exports, require("./models/commandToggles.schema"), module.exports);
__reExport(database_exports, require("./models/counting.schema"), module.exports);
__reExport(database_exports, require("./models/dashboardAccess.schema"), module.exports);
__reExport(database_exports, require("./models/dashboardAudit.schema"), module.exports);
__reExport(database_exports, require("./models/dashboardSession.schema"), module.exports);
__reExport(database_exports, require("./models/economy.schema"), module.exports);
__reExport(database_exports, require("./models/githubTraffic.schema"), module.exports);
__reExport(database_exports, require("./models/giveaway.schema"), module.exports);
__reExport(database_exports, require("./models/goodbye.schema"), module.exports);
__reExport(database_exports, require("./models/idea.schema"), module.exports);
__reExport(database_exports, require("./models/insights.schema"), module.exports);
__reExport(database_exports, require("./models/invite.schema"), module.exports);
__reExport(database_exports, require("./models/levelling.schema"), module.exports);
__reExport(database_exports, require("./models/logHistory.schema"), module.exports);
__reExport(database_exports, require("./models/lottery.schema"), module.exports);
__reExport(database_exports, require("./models/modCase.schema"), module.exports);
__reExport(database_exports, require("./models/moderation.schema"), module.exports);
__reExport(database_exports, require("./models/modmail.schema"), module.exports);
__reExport(database_exports, require("./models/musicSettings.schema"), module.exports);
__reExport(database_exports, require("./models/notice.schema"), module.exports);
__reExport(database_exports, require("./models/prefix.schema"), module.exports);
__reExport(database_exports, require("./models/profile.schema"), module.exports);
__reExport(database_exports, require("./models/raid.schema"), module.exports);
__reExport(database_exports, require("./models/reminder.schema"), module.exports);
__reExport(database_exports, require("./models/roleMenu.schema"), module.exports);
__reExport(database_exports, require("./models/rouletteRound.schema"), module.exports);
__reExport(database_exports, require("./models/scheduledMessage.schema"), module.exports);
__reExport(database_exports, require("./models/shopRole.schema"), module.exports);
__reExport(database_exports, require("./models/starboard.schema"), module.exports);
__reExport(database_exports, require("./models/statusSample.schema"), module.exports);
__reExport(database_exports, require("./models/sticky.schema"), module.exports);
__reExport(database_exports, require("./models/tempVoice.schema"), module.exports);
__reExport(database_exports, require("./models/tickets.schema"), module.exports);
__reExport(database_exports, require("./models/treasure.schema"), module.exports);
__reExport(database_exports, require("./models/tuning.schema"), module.exports);
__reExport(database_exports, require("./models/verification.schema"), module.exports);
__reExport(database_exports, require("./models/voiceCounter.schema"), module.exports);
__reExport(database_exports, require("./models/welcome.schema"), module.exports);
__reExport(database_exports, require("./repositories/accountRepository"), module.exports);
__reExport(database_exports, require("./repositories/afkRepository"), module.exports);
__reExport(database_exports, require("./repositories/analyticsOptOutRepository"), module.exports);
__reExport(database_exports, require("./repositories/antiLinkRepository"), module.exports);
__reExport(database_exports, require("./repositories/appealRepository"), module.exports);
__reExport(database_exports, require("./repositories/auditLogRepository"), module.exports);
__reExport(database_exports, require("./repositories/autoResponderRepository"), module.exports);
__reExport(database_exports, require("./repositories/autoRoleRepository"), module.exports);
__reExport(database_exports, require("./repositories/birthdayRepository"), module.exports);
__reExport(database_exports, require("./repositories/blacklistRepository"), module.exports);
__reExport(database_exports, require("./repositories/botSettingsRepository"), module.exports);
__reExport(database_exports, require("./repositories/botStatsRepository"), module.exports);
__reExport(database_exports, require("./repositories/caseRepository"), module.exports);
__reExport(database_exports, require("./repositories/casinoRepository"), module.exports);
__reExport(database_exports, require("./repositories/casinoStatsRepository"), module.exports);
__reExport(database_exports, require("./repositories/commandToggleRepository"), module.exports);
__reExport(database_exports, require("./repositories/countingRepository"), module.exports);
__reExport(database_exports, require("./repositories/dashboardAccessRepository"), module.exports);
__reExport(database_exports, require("./repositories/dashboardAuditRepository"), module.exports);
__reExport(database_exports, require("./repositories/dashboardSessionRepository"), module.exports);
__reExport(database_exports, require("./repositories/earlierUsageRepository"), module.exports);
__reExport(database_exports, require("./repositories/economyRepository"), module.exports);
__reExport(database_exports, require("./repositories/githubTrafficRepository"), module.exports);
__reExport(database_exports, require("./repositories/goodbyeRepository"), module.exports);
__reExport(database_exports, require("./repositories/guildRepository"), module.exports);
__reExport(database_exports, require("./repositories/ideaRepository"), module.exports);
__reExport(database_exports, require("./repositories/insightsRepository"), module.exports);
__reExport(database_exports, require("./repositories/inviteRepository"), module.exports);
__reExport(database_exports, require("./repositories/levelRepository"), module.exports);
__reExport(database_exports, require("./repositories/logRepository"), module.exports);
__reExport(database_exports, require("./repositories/lotteryRepository"), module.exports);
__reExport(database_exports, require("./repositories/moderationRepository"), module.exports);
__reExport(database_exports, require("./repositories/modmailRepository"), module.exports);
__reExport(database_exports, require("./repositories/musicSettingsRepository"), module.exports);
__reExport(database_exports, require("./repositories/noticeRepository"), module.exports);
__reExport(database_exports, require("./repositories/prefixRepository"), module.exports);
__reExport(database_exports, require("./repositories/profileRepository"), module.exports);
__reExport(database_exports, require("./repositories/raidRepository"), module.exports);
__reExport(database_exports, require("./repositories/reminderRepository"), module.exports);
__reExport(database_exports, require("./repositories/roleMenuRepository"), module.exports);
__reExport(database_exports, require("./repositories/rouletteRepository"), module.exports);
__reExport(database_exports, require("./repositories/scheduledMessageRepository"), module.exports);
__reExport(database_exports, require("./repositories/shopRoleRepository"), module.exports);
__reExport(database_exports, require("./repositories/starboardRepository"), module.exports);
__reExport(database_exports, require("./repositories/statusRepository"), module.exports);
__reExport(database_exports, require("./repositories/stickyRepository"), module.exports);
__reExport(database_exports, require("./repositories/tempVoiceRepository"), module.exports);
__reExport(database_exports, require("./repositories/ticketRepository"), module.exports);
__reExport(database_exports, require("./repositories/treasureRepository"), module.exports);
__reExport(database_exports, require("./repositories/tuningRepository"), module.exports);
__reExport(database_exports, require("./repositories/verificationRepository"), module.exports);
__reExport(database_exports, require("./repositories/voiceCounterRepository"), module.exports);
__reExport(database_exports, require("./repositories/welcomeRepository"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./connection"),
  ...require("./duplicateKey.util"),
  ...require("./readCache.util"),
  ...require("./recordFilter.util"),
  ...require("./models/afk.schema"),
  ...require("./models/analyticsOptOut.schema"),
  ...require("./models/antiLink.schema"),
  ...require("./models/appeal.schema"),
  ...require("./models/auditLog.schema"),
  ...require("./models/autoResponder.schema"),
  ...require("./models/autoRole.schema"),
  ...require("./models/birthday.schema"),
  ...require("./models/botSettings.schema"),
  ...require("./models/botStats.schema"),
  ...require("./models/casinoHand.schema"),
  ...require("./models/casinoSettings.schema"),
  ...require("./models/casinoStats.schema"),
  ...require("./models/commandToggles.schema"),
  ...require("./models/counting.schema"),
  ...require("./models/dashboardAccess.schema"),
  ...require("./models/dashboardAudit.schema"),
  ...require("./models/dashboardSession.schema"),
  ...require("./models/economy.schema"),
  ...require("./models/githubTraffic.schema"),
  ...require("./models/giveaway.schema"),
  ...require("./models/goodbye.schema"),
  ...require("./models/idea.schema"),
  ...require("./models/insights.schema"),
  ...require("./models/invite.schema"),
  ...require("./models/levelling.schema"),
  ...require("./models/logHistory.schema"),
  ...require("./models/lottery.schema"),
  ...require("./models/modCase.schema"),
  ...require("./models/moderation.schema"),
  ...require("./models/modmail.schema"),
  ...require("./models/musicSettings.schema"),
  ...require("./models/notice.schema"),
  ...require("./models/prefix.schema"),
  ...require("./models/profile.schema"),
  ...require("./models/raid.schema"),
  ...require("./models/reminder.schema"),
  ...require("./models/roleMenu.schema"),
  ...require("./models/rouletteRound.schema"),
  ...require("./models/scheduledMessage.schema"),
  ...require("./models/shopRole.schema"),
  ...require("./models/starboard.schema"),
  ...require("./models/statusSample.schema"),
  ...require("./models/sticky.schema"),
  ...require("./models/tempVoice.schema"),
  ...require("./models/tickets.schema"),
  ...require("./models/treasure.schema"),
  ...require("./models/tuning.schema"),
  ...require("./models/verification.schema"),
  ...require("./models/voiceCounter.schema"),
  ...require("./models/welcome.schema"),
  ...require("./repositories/accountRepository"),
  ...require("./repositories/afkRepository"),
  ...require("./repositories/analyticsOptOutRepository"),
  ...require("./repositories/antiLinkRepository"),
  ...require("./repositories/appealRepository"),
  ...require("./repositories/auditLogRepository"),
  ...require("./repositories/autoResponderRepository"),
  ...require("./repositories/autoRoleRepository"),
  ...require("./repositories/birthdayRepository"),
  ...require("./repositories/blacklistRepository"),
  ...require("./repositories/botSettingsRepository"),
  ...require("./repositories/botStatsRepository"),
  ...require("./repositories/caseRepository"),
  ...require("./repositories/casinoRepository"),
  ...require("./repositories/casinoStatsRepository"),
  ...require("./repositories/commandToggleRepository"),
  ...require("./repositories/countingRepository"),
  ...require("./repositories/dashboardAccessRepository"),
  ...require("./repositories/dashboardAuditRepository"),
  ...require("./repositories/dashboardSessionRepository"),
  ...require("./repositories/earlierUsageRepository"),
  ...require("./repositories/economyRepository"),
  ...require("./repositories/githubTrafficRepository"),
  ...require("./repositories/goodbyeRepository"),
  ...require("./repositories/guildRepository"),
  ...require("./repositories/ideaRepository"),
  ...require("./repositories/insightsRepository"),
  ...require("./repositories/inviteRepository"),
  ...require("./repositories/levelRepository"),
  ...require("./repositories/logRepository"),
  ...require("./repositories/lotteryRepository"),
  ...require("./repositories/moderationRepository"),
  ...require("./repositories/modmailRepository"),
  ...require("./repositories/musicSettingsRepository"),
  ...require("./repositories/noticeRepository"),
  ...require("./repositories/prefixRepository"),
  ...require("./repositories/profileRepository"),
  ...require("./repositories/raidRepository"),
  ...require("./repositories/reminderRepository"),
  ...require("./repositories/roleMenuRepository"),
  ...require("./repositories/rouletteRepository"),
  ...require("./repositories/scheduledMessageRepository"),
  ...require("./repositories/shopRoleRepository"),
  ...require("./repositories/starboardRepository"),
  ...require("./repositories/statusRepository"),
  ...require("./repositories/stickyRepository"),
  ...require("./repositories/tempVoiceRepository"),
  ...require("./repositories/ticketRepository"),
  ...require("./repositories/treasureRepository"),
  ...require("./repositories/tuningRepository"),
  ...require("./repositories/verificationRepository"),
  ...require("./repositories/voiceCounterRepository"),
  ...require("./repositories/welcomeRepository")
});
//# sourceMappingURL=index.js.map