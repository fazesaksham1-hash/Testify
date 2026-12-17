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
var guildRepository_exports = {};
__export(guildRepository_exports, {
  purgeGuild: () => purgeGuild
});
module.exports = __toCommonJS(guildRepository_exports);
var import_afkRepository = require("./afkRepository.js");
var import_antiLinkRepository = require("./antiLinkRepository.js");
var import_appealRepository = require("./appealRepository.js");
var import_auditLogRepository = require("./auditLogRepository.js");
var import_autoResponderRepository = require("./autoResponderRepository.js");
var import_autoRoleRepository = require("./autoRoleRepository.js");
var import_birthdayRepository = require("./birthdayRepository.js");
var import_botStatsRepository = require("./botStatsRepository.js");
var import_caseRepository = require("./caseRepository.js");
var import_casinoRepository = require("./casinoRepository.js");
var import_casinoStatsRepository = require("./casinoStatsRepository.js");
var import_commandToggleRepository = require("./commandToggleRepository.js");
var import_countingRepository = require("./countingRepository.js");
var import_dashboardAccessRepository = require("./dashboardAccessRepository.js");
var import_goodbyeRepository = require("./goodbyeRepository.js");
var import_ideaRepository = require("./ideaRepository.js");
var import_inviteRepository = require("./inviteRepository.js");
var import_moderationRepository = require("./moderationRepository.js");
var import_modmailRepository = require("./modmailRepository.js");
var import_musicSettingsRepository = require("./musicSettingsRepository.js");
var import_prefixRepository = require("./prefixRepository.js");
var import_raidRepository = require("./raidRepository.js");
var import_roleMenuRepository = require("./roleMenuRepository.js");
var import_rouletteRepository = require("./rouletteRepository.js");
var import_scheduledMessageRepository = require("./scheduledMessageRepository.js");
var import_shopRoleRepository = require("./shopRoleRepository.js");
var import_starboardRepository = require("./starboardRepository.js");
var import_stickyRepository = require("./stickyRepository.js");
var import_tempVoiceRepository = require("./tempVoiceRepository.js");
var import_treasureRepository = require("./treasureRepository.js");
var import_tuningRepository = require("./tuningRepository.js");
var import_voiceCounterRepository = require("./voiceCounterRepository.js");
var import_welcomeRepository = require("./welcomeRepository.js");
async function purgeGuild(guildId) {
  await Promise.all([
    (0, import_afkRepository.purgeAfk)(guildId),
    (0, import_appealRepository.purgeAppeals)(guildId),
    (0, import_modmailRepository.purgeModmail)(guildId),
    (0, import_inviteRepository.purgeInvites)(guildId),
    (0, import_tuningRepository.purgeTuning)(guildId),
    (0, import_shopRoleRepository.purgeShopRoles)(guildId),
    (0, import_autoResponderRepository.purgeAutoResponders)(guildId),
    (0, import_scheduledMessageRepository.purgeSchedules)(guildId),
    (0, import_birthdayRepository.purgeBirthdays)(guildId),
    (0, import_caseRepository.purgeCaseSettings)(guildId),
    (0, import_raidRepository.purgeRaidSettings)(guildId),
    (0, import_antiLinkRepository.purgeAntiLink)(guildId),
    (0, import_auditLogRepository.purgeAuditLog)(guildId),
    (0, import_autoRoleRepository.purgeAutoRoles)(guildId),
    (0, import_countingRepository.purgeCounting)(guildId),
    (0, import_stickyRepository.purgeSticky)(guildId),
    (0, import_welcomeRepository.purgeWelcome)(guildId),
    (0, import_goodbyeRepository.purgeGoodbye)(guildId),
    (0, import_voiceCounterRepository.purgeVoiceCounter)(guildId),
    (0, import_botStatsRepository.purgeFixedStats)(guildId),
    (0, import_treasureRepository.purgeTreasure)(guildId),
    (0, import_prefixRepository.purgePrefix)(guildId),
    (0, import_commandToggleRepository.purgeCommandToggles)(guildId),
    (0, import_musicSettingsRepository.purgeMusicSettings)(guildId),
    (0, import_roleMenuRepository.purgeRoleMenus)(guildId),
    (0, import_ideaRepository.purgeIdeas)(guildId),
    (0, import_starboardRepository.purgeStarboard)(guildId),
    (0, import_tempVoiceRepository.purgeTempVoice)(guildId),
    (0, import_casinoRepository.purgeCasino)(guildId),
    (0, import_casinoStatsRepository.purgeCasinoStats)(guildId),
    (0, import_rouletteRepository.purgeRounds)(guildId),
    (0, import_moderationRepository.purgeWarnLadder)(guildId),
    (0, import_dashboardAccessRepository.purgeDashboardAccess)(guildId)
  ]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  purgeGuild
});
//# sourceMappingURL=guildRepository.js.map