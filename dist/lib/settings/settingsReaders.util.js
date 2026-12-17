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
var settingsReaders_util_exports = {};
__export(settingsReaders_util_exports, {
  SETTING_READERS: () => SETTING_READERS,
  readLevelConfig: () => readLevelConfig,
  readServerSettings: () => readServerSettings,
  readVerificationConfig: () => readVerificationConfig,
  readWelcomeConfig: () => readWelcomeConfig
});
module.exports = __toCommonJS(settingsReaders_util_exports);
var import_antiLinkRepository = require("../../database/repositories/antiLinkRepository.js");
var import_autoRoleRepository = require("../../database/repositories/autoRoleRepository.js");
var import_countingRepository = require("../../database/repositories/countingRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_prefixRepository = require("../../database/repositories/prefixRepository.js");
var import_verificationRepository = require("../../database/repositories/verificationRepository.js");
var import_voiceCounterRepository = require("../../database/repositories/voiceCounterRepository.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_birthdayActions = require("../birthdays/birthdayActions.util.js");
var import_lotteryActions = require("../economy/lotteryActions.util.js");
var import_treasureActions = require("../economy/treasureActions.util.js");
var import_ideaActions = require("../ideas/ideaActions.util.js");
var import_levelling = require("../levelling/levelling.util.js");
var import_caseActions = require("../moderation/caseActions.util.js");
var import_musicSettings = require("../music/musicSettings.util.js");
var import_raidActions = require("../raid/raidActions.util.js");
var import_verifyActions = require("./verifyActions.util.js");
var import_verifyPanel = require("./verifyPanel.util.js");
var import_starboardActions = require("../starboard/starboardActions.util.js");
var import_tempVoiceActions = require("../tempVoice/tempVoiceActions.util.js");
var import_goodbyeActions = require("../welcome/goodbyeActions.util.js");
var import_welcome = require("../welcome/welcome.util.js");
var import_shared = require("@testify/shared");
async function readWelcomeConfig(guildId) {
  const stored = (0, import_welcome.normaliseWelcome)(await (0, import_welcomeRepository.getWelcome)(guildId));
  if (stored === null) {
    return { enabled: false, channelId: null, message: import_shared.DEFAULT_WELCOME_MESSAGE, style: "card", hasBackground: false };
  }
  return { enabled: true, ...stored };
}
async function readLevelConfig(guildId) {
  return (0, import_levelling.normaliseSettings)(await (0, import_levelRepository.getLevelSettings)(guildId));
}
function verificationBody(guild, stored, exists) {
  return {
    enabled: exists,
    channelId: stored.channelId,
    roleId: stored.roleId,
    message: stored.message,
    posted: stored.messageId !== null,
    verifiedCount: stored.verifiedCount,
    roleTooHigh: (0, import_verifyActions.roleTooHigh)(guild, stored.roleId)
  };
}
async function readVerificationConfig(guild) {
  const record = await (0, import_verificationRepository.getVerifyConfig)(guild.id);
  return verificationBody(guild, (0, import_verifyPanel.normaliseVerify)(record), record !== null);
}
async function readServerSettings(guildId) {
  const [prefix, antiLink, autoRoles, counting, voice] = await Promise.all([
    (0, import_prefixRepository.getPrefixConfig)(guildId),
    (0, import_antiLinkRepository.getAntiLink)(guildId),
    (0, import_autoRoleRepository.getAutoRoles)(guildId),
    (0, import_countingRepository.getCounting)(guildId),
    (0, import_voiceCounterRepository.getVoiceCounter)(guildId)
  ]);
  return {
    prefix: { prefix: prefix.prefix, enabled: prefix.isEnabled },
    antiLink: {
      // No record means off, and the stored flag is normalised so an old value cannot reach the form.
      enabled: antiLink !== null,
      bypassPermission: antiLink !== null && (0, import_shared.isBypassPermission)(antiLink.bypassPermission) ? antiLink.bypassPermission : import_shared.DEFAULT_BYPASS
    },
    autoRoles: { roleIds: autoRoles?.roleIds ?? [] },
    counting: {
      enabled: counting !== null,
      channelId: counting?.channelId ?? null,
      maxCount: counting?.maxCount ?? import_shared.SETTINGS_LIMITS.maxCount,
      count: counting?.count ?? 0
    },
    voiceStats: {
      memberChannelId: voice?.memberChannelId ?? null,
      botChannelId: voice?.botChannelId ?? null
    }
  };
}
const SETTING_READERS = {
  "welcome.update": async (guild) => readWelcomeConfig(guild.id),
  "goodbye.update": import_goodbyeActions.readGoodbye,
  "birthdays.update": import_birthdayActions.readBirthdayOverview,
  "levelling.update": async (guild) => readLevelConfig(guild.id),
  "starboard.update": import_starboardActions.readStarboardSettings,
  "ideas.update": import_ideaActions.readIdeaSettings,
  "temp-voice.update": import_tempVoiceActions.readTempVoiceSettings,
  "raid.update": import_raidActions.readRaidOverview,
  "cases.settings": import_caseActions.readCaseSettings,
  "verification.update": readVerificationConfig,
  "music.update": async (guild) => (0, import_musicSettings.readMusicSettings)(guild.id),
  "treasure.update": async (guild) => (0, import_treasureActions.readTreasure)(guild.id),
  "lottery.update": async (guild) => (0, import_lotteryActions.readLottery)(guild.id),
  "settings.prefix": async (guild) => readServerSettings(guild.id),
  "settings.anti-link": async (guild) => readServerSettings(guild.id),
  "settings.auto-roles": async (guild) => readServerSettings(guild.id),
  "settings.counting": async (guild) => readServerSettings(guild.id),
  "settings.voice-stats": async (guild) => readServerSettings(guild.id)
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SETTING_READERS,
  readLevelConfig,
  readServerSettings,
  readVerificationConfig,
  readWelcomeConfig
});
//# sourceMappingURL=settingsReaders.util.js.map