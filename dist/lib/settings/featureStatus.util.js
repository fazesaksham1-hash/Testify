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
var featureStatus_util_exports = {};
__export(featureStatus_util_exports, {
  FEATURE_SOURCES: () => FEATURE_SOURCES,
  featuresOf: () => featuresOf,
  placesOf: () => placesOf
});
module.exports = __toCommonJS(featureStatus_util_exports);
var import_antiLinkRepository = require("../../database/repositories/antiLinkRepository.js");
var import_appealRepository = require("../../database/repositories/appealRepository.js");
var import_auditLogRepository = require("../../database/repositories/auditLogRepository.js");
var import_autoResponderRepository = require("../../database/repositories/autoResponderRepository.js");
var import_autoRoleRepository = require("../../database/repositories/autoRoleRepository.js");
var import_birthdayRepository = require("../../database/repositories/birthdayRepository.js");
var import_botStatsRepository = require("../../database/repositories/botStatsRepository.js");
var import_caseRepository = require("../../database/repositories/caseRepository.js");
var import_countingRepository = require("../../database/repositories/countingRepository.js");
var import_goodbyeRepository = require("../../database/repositories/goodbyeRepository.js");
var import_ideaRepository = require("../../database/repositories/ideaRepository.js");
var import_inviteRepository = require("../../database/repositories/inviteRepository.js");
var import_levelRepository = require("../../database/repositories/levelRepository.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_raidRepository = require("../../database/repositories/raidRepository.js");
var import_roleMenuRepository = require("../../database/repositories/roleMenuRepository.js");
var import_scheduledMessageRepository = require("../../database/repositories/scheduledMessageRepository.js");
var import_starboardRepository = require("../../database/repositories/starboardRepository.js");
var import_stickyRepository = require("../../database/repositories/stickyRepository.js");
var import_tempVoiceRepository = require("../../database/repositories/tempVoiceRepository.js");
var import_verificationRepository = require("../../database/repositories/verificationRepository.js");
var import_voiceCounterRepository = require("../../database/repositories/voiceCounterRepository.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_casinoSettings = require("../casino/casinoSettings.util.js");
var import_lotteryActions = require("../economy/lotteryActions.util.js");
var import_treasureActions = require("../economy/treasureActions.util.js");
var import_levelling = require("../levelling/levelling.util.js");
var import_raidActions = require("../raid/raidActions.util.js");
var import_ticketActions = require("../tickets/ticketActions.util.js");
var import_shared = require("@testify/shared");
const posting = (channelId) => ({ kind: "posting", channelId });
const counted = (what, count) => ({ kind: "count", what, count });
function at(role, ...ids) {
  return ids.filter((id) => typeof id === "string").map((channelId) => ({ channelId, role }));
}
const FEATURE_SOURCES = [
  {
    key: "levelling",
    label: "Levelling",
    async read(guild) {
      const level = (0, import_levelling.normaliseSettings)(await (0, import_levelRepository.getLevelSettings)(guild.id));
      return {
        enabled: level.enabled,
        detail: level.enabled ? { kind: "levelling", rewards: level.rewards.length, boosts: level.boosts.length } : null,
        places: at("posts", level.levelUpChannelId)
      };
    }
  },
  {
    key: "audit-logging",
    label: "Audit logging",
    async read(guild) {
      const audit = await (0, import_auditLogRepository.getAuditLogConfig)(guild.id);
      return {
        enabled: audit !== null && audit.enabledLogs.length > 0,
        detail: audit === null ? null : counted("events", audit.enabledLogs.length),
        places: at("logs", audit?.channelId)
      };
    }
  },
  {
    key: "welcome",
    label: "Welcome messages",
    async read(guild) {
      const channelId = (await (0, import_welcomeRepository.getWelcome)(guild.id))?.channelId ?? null;
      return {
        enabled: channelId !== null,
        detail: channelId === null ? null : posting(channelId),
        places: at("posts", channelId)
      };
    }
  },
  {
    key: "goodbye",
    label: "Goodbye messages",
    async read(guild) {
      const goodbye = await (0, import_goodbyeRepository.getGoodbyeSettings)(guild.id);
      const channelId = goodbye?.enabled === true ? goodbye.channelId : null;
      return {
        enabled: channelId !== null,
        detail: channelId === null ? null : posting(channelId),
        places: at("posts", goodbye?.channelId)
      };
    }
  },
  {
    key: "birthdays",
    label: "Birthdays",
    async read(guild) {
      const [settings, shared] = await Promise.all([(0, import_birthdayRepository.getBirthdaySettings)(guild.id), (0, import_birthdayRepository.countBirthdays)(guild.id)]);
      const enabled = settings?.enabled === true && settings.channelId !== null;
      return {
        enabled,
        detail: enabled ? counted("birthdays", shared) : null,
        places: at("posts", settings?.channelId)
      };
    }
  },
  {
    key: "verification",
    label: "Verification",
    async read(guild) {
      const verify = await (0, import_verificationRepository.getVerifyConfig)(guild.id);
      return {
        enabled: verify !== null,
        detail: verify === null ? null : counted("verified", verify.verifiedIds.length),
        places: at("panel", verify?.channelId)
      };
    }
  },
  {
    key: "cases",
    label: "Moderation cases",
    async read(guild) {
      const channelId = (await (0, import_caseRepository.getCaseSettings)(guild.id))?.logChannelId ?? null;
      return {
        enabled: channelId !== null,
        detail: channelId === null ? null : posting(channelId),
        places: at("logs", channelId)
      };
    }
  },
  {
    key: "raid-protection",
    label: "Raid protection",
    async read(guild) {
      const raid = await (0, import_raidRepository.getRaidSettings)(guild.id);
      const on = raid?.enabled === true;
      const age = (0, import_raidActions.ageOnDisk)(raid);
      return {
        enabled: on,
        detail: on ? age > 0 ? { kind: "holding", minutes: age } : { kind: "watching" } : null,
        places: at("logs", raid?.alertChannelId)
      };
    }
  },
  {
    key: "anti-link",
    label: "Anti-link",
    async read(guild) {
      const antiLink = await (0, import_antiLinkRepository.getAntiLink)(guild.id);
      return {
        enabled: antiLink !== null,
        detail: antiLink === null ? null : { kind: "bypass", permission: antiLink.bypassPermission },
        places: []
      };
    }
  },
  {
    key: "counting",
    label: "Counting",
    async read(guild) {
      const counting = await (0, import_countingRepository.getCounting)(guild.id);
      return {
        enabled: counting !== null,
        detail: counting === null ? null : { kind: "countingAt", count: counting.count },
        places: at("listens", counting?.channelId)
      };
    }
  },
  {
    key: "auto-roles",
    label: "Auto roles",
    async read(guild) {
      const roleIds = (await (0, import_autoRoleRepository.getAutoRoles)(guild.id))?.roleIds ?? null;
      return {
        enabled: (roleIds?.length ?? 0) > 0,
        detail: roleIds === null ? null : counted("roles", roleIds.length),
        places: []
      };
    }
  },
  {
    key: "role-menus",
    label: "Role menus",
    async read(guild) {
      const menus = await (0, import_roleMenuRepository.listRoleMenus)(guild.id);
      return {
        enabled: menus.length > 0,
        detail: menus.length === 0 ? null : counted("menus", menus.length),
        places: at("panel", ...menus.map((menu) => menu.channelId))
      };
    }
  },
  {
    key: "appeals",
    label: "Ban appeals",
    async read(guild) {
      const appeals = await (0, import_appealRepository.getAppealSettings)(guild.id);
      const on = appeals?.enabled === true;
      return {
        enabled: on,
        detail: on && appeals.channelId !== null ? posting(appeals.channelId) : null,
        places: at("posts", appeals?.channelId)
      };
    }
  },
  {
    key: "invites",
    label: "Invite tracking",
    async read(guild) {
      const invites = await (0, import_inviteRepository.getInviteSettings)(guild.id);
      const on = invites?.enabled === true;
      return {
        enabled: on,
        detail: on && invites.logChannelId !== null ? posting(invites.logChannelId) : null,
        places: at("logs", invites?.logChannelId)
      };
    }
  },
  {
    key: "modmail",
    label: "Mod mail",
    async read(guild) {
      const modmail = await (0, import_modmailRepository.getModmailSettings)(guild.id);
      const on = modmail?.enabled === true;
      return {
        enabled: on,
        detail: on && modmail.channelId !== null ? posting(modmail.channelId) : null,
        places: at("posts", modmail?.channelId)
      };
    }
  },
  {
    key: "ideas",
    label: "Idea board",
    async read(guild) {
      const board = await (0, import_ideaRepository.getIdeaSettings)(guild.id);
      const on = board?.enabled === true;
      return {
        enabled: on,
        detail: on && board.channelId !== null ? posting(board.channelId) : null,
        places: at("posts", board?.channelId)
      };
    }
  },
  {
    key: "starboard",
    label: "Starboard",
    async read(guild) {
      const stars = await (0, import_starboardRepository.getStarboardSettings)(guild.id);
      const on = stars?.enabled === true;
      return {
        enabled: on,
        detail: on && stars.channelId !== null ? { kind: "starboard", threshold: stars.threshold, channelId: stars.channelId } : null,
        places: at("posts", stars?.channelId)
      };
    }
  },
  {
    key: "temp-voice",
    label: "Join to create",
    async read(guild) {
      const lobby = await (0, import_tempVoiceRepository.getTempVoiceSettings)(guild.id);
      const on = lobby?.enabled === true;
      return {
        enabled: on,
        detail: on && lobby.lobbyChannelId !== null ? { kind: "lobby", channelId: lobby.lobbyChannelId } : null,
        places: at("lobby", lobby?.lobbyChannelId)
      };
    }
  },
  {
    key: "voice-stats",
    label: "Voice stats",
    async read(guild) {
      const counter = await (0, import_voiceCounterRepository.getVoiceCounter)(guild.id);
      return {
        enabled: counter !== null,
        detail: null,
        places: at("counter", counter?.memberChannelId, counter?.botChannelId)
      };
    }
  },
  {
    key: "sticky",
    label: "Sticky messages",
    async read(guild) {
      const stickies = await (0, import_stickyRepository.listSticky)(guild.id);
      return {
        enabled: stickies.length > 0,
        detail: stickies.length === 0 ? null : counted("channels", stickies.length),
        places: at("posts", ...stickies.map((sticky) => sticky.channelId))
      };
    }
  },
  {
    key: "auto-responders",
    label: "Auto-responders",
    async read(guild) {
      const responders = await (0, import_autoResponderRepository.listAutoResponders)(guild.id);
      return {
        enabled: responders.length > 0,
        detail: responders.length === 0 ? null : counted("responders", responders.length),
        places: []
      };
    }
  },
  {
    key: "scheduled-messages",
    label: "Scheduled messages",
    async read(guild) {
      const schedules = await (0, import_scheduledMessageRepository.listSchedules)(guild.id);
      return {
        enabled: schedules.length > 0,
        detail: schedules.length === 0 ? null : counted("messages", schedules.length),
        places: at("posts", ...schedules.map((schedule) => schedule.channelId))
      };
    }
  },
  {
    key: "treasure",
    label: "Treasure drops",
    async read(guild) {
      const treasure = await (0, import_treasureActions.readTreasure)(guild.id);
      return {
        enabled: treasure.enabled,
        detail: treasure.configured ? { kind: "treasure", min: treasure.minAmount, max: treasure.maxAmount } : null,
        places: []
      };
    }
  },
  {
    key: "tickets",
    label: "Tickets",
    async read(guild) {
      const tickets = await (0, import_ticketActions.readTickets)(guild);
      return {
        enabled: tickets.enabled,
        detail: tickets.enabled ? counted("ticketsOpen", tickets.openTickets) : null,
        places: [...at("panel", tickets.panelChannelId), ...at("logs", tickets.transcriptChannelId)]
      };
    }
  },
  {
    key: "lottery",
    label: "Lottery",
    async read(guild) {
      const draw = await (0, import_lotteryActions.readLottery)(guild.id);
      return {
        enabled: draw.enabled && !draw.frozen,
        detail: draw.enabled ? counted("ticketsSold", draw.ticketsSold) : null,
        places: at("posts", draw.announcementChannelId)
      };
    }
  },
  {
    key: "casino",
    label: "Casino",
    async read(guild) {
      const tables = await (0, import_casinoSettings.readCasinoSettings)(guild.id);
      const open = import_shared.CASINO_GAMES.filter((game) => tables.games[game]).length;
      return {
        enabled: tables.enabled,
        detail: tables.enabled ? { kind: "casino", open, total: import_shared.CASINO_GAMES.length } : null,
        places: []
      };
    }
  },
  {
    key: "bot-stats",
    label: "Bot statistics",
    async read(guild) {
      const stats = await (0, import_botStatsRepository.getFixedStats)(guild.id);
      return {
        enabled: stats !== null,
        detail: stats === null ? null : posting(stats.channelId),
        places: at("posts", stats?.channelId)
      };
    }
  }
];
function distinct(places) {
  const seen = /* @__PURE__ */ new Set();
  return places.filter((place) => {
    const key = `${place.role}:${place.channelId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
async function placesOf(guild, off = import_shared.NONE_OFF) {
  return Promise.all(
    FEATURE_SOURCES.filter((source) => !(0, import_shared.overviewIsOff)(off, source.key)).map(async (source) => {
      const { places, ...reading } = await source.read(guild);
      return {
        key: source.key,
        label: source.label,
        ...reading,
        reach: import_shared.FEATURE_PLACES[source.key].reach,
        places: distinct(places)
      };
    })
  );
}
async function featuresOf(guild, off = import_shared.NONE_OFF) {
  return (await placesOf(guild, off)).map(({ key, label, enabled, detail }) => ({ key, label, enabled, detail }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FEATURE_SOURCES,
  featuresOf,
  placesOf
});
//# sourceMappingURL=featureStatus.util.js.map