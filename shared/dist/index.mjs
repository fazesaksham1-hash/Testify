// src/access.ts
import { z as z2 } from "zod";

// src/schemas.ts
import { z } from "zod";
var snowflake = z.string().regex(/^\d{17,20}$/, "must be a Discord ID");
var COMMAND_NAME = /^[\w-]{1,32}$/;
var MAX_RETURN_TO = 512;
var RETURN_PATH = /^\/[a-zA-Z0-9/_-]*$/;
var RETURN_QUERY = /^[a-zA-Z0-9=&%+.,_~*-]*$/;
var returnTo = z.string().max(MAX_RETURN_TO, "is too long").refine((value) => !value.includes("\\"), "must not contain a backslash").refine((value) => !value.startsWith("//"), "must not be a protocol-relative URL").refine((value) => !value.includes("#"), "must not carry a fragment").refine((value) => {
  const at = value.indexOf("?");
  const path = at === -1 ? value : value.slice(0, at);
  const query = at === -1 ? "" : value.slice(at + 1);
  return RETURN_PATH.test(path) && RETURN_QUERY.test(query);
}, "must be a path on this site");
var guildIdParam = z.object({ guildId: snowflake });
var pagination = z.object({
  page: z.coerce.number().int().min(1).max(1e4).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(25)
});

// src/access.ts
var ACCESS_AREAS = [
  "members",
  "channels",
  "roles",
  "settings",
  "commands",
  "welcome",
  "birthdays",
  "levelling",
  "role-menus",
  "ideas",
  "starboard",
  "temp-voice",
  "announcements",
  "scheduled-messages",
  "sticky",
  "auto-responders",
  "automod",
  "raid-protection",
  "warnings",
  "cases",
  "bans",
  "appeals",
  "modmail",
  "channel-tools",
  "tickets",
  "audit-log",
  "changes",
  "insights",
  "invites",
  "member-count",
  "bot-stats",
  "economy",
  "treasure",
  "lottery",
  "casino",
  "music",
  "giveaways"
];
var ACCESS_LIMITS = {
  /** A server with more people than this to trust is better served by giving a Discord role Manage Server. */
  maxPeople: 50,
  activityShown: 25
};
function isAccessArea(value) {
  return ACCESS_AREAS.includes(value);
}
var areas = z2.array(z2.enum(ACCESS_AREAS)).min(1).max(ACCESS_AREAS.length).transform((chosen) => ACCESS_AREAS.filter((area) => chosen.includes(area)));
var accessGrantBody = z2.object({ userId: snowflake, areas }).strict();
var accessAreasBody = z2.object({ areas }).strict();

// src/account.ts
import { z as z3 } from "zod";
var DELETED_USER_ID = "0";
var eraseAccountSchema = z3.object({ confirm: z3.string().max(64) });
var DELETED_USER_NAME = "Deleted user";
var ACCOUNT_LIMITS = {
  /** Change records are kept for ninety days, so a person's own history reaches no further back. */
  historyDays: 90,
  historyPerPage: 25
};
var accountHistoryQuery = z3.object({
  page: z3.coerce.number().int().min(1).max(1e3).default(1),
  server: snowflake.optional()
});
var reminderRouteSchema = z3.object({ deliver: z3.enum(["channel", "dm"]) });
var reminderParams = z3.object({ reminderId: z3.string().regex(/^[a-f\d]{24}$/, "must be a reminder id") });
var sessionParams = z3.object({ sessionId: z3.string().regex(/^[a-f\d]{24}$/, "must be a session handle") });

// src/analytics.ts
import { z as z4 } from "zod";
var ANALYTICS_WINDOWS = [7, 30, 90];
var analyticsQuery = z4.object({
  days: z4.coerce.number().int().refine((value) => ANALYTICS_WINDOWS.includes(value), {
    error: `must be one of ${ANALYTICS_WINDOWS.join(", ")}`
  }).default(30)
});
var ANALYTICS_PROBLEMS = ["off", "refused", "unreachable", "audit_off"];
var OWNER_GUILD_SORTS = [
  "members",
  "fewest",
  "newest",
  "oldest",
  "commands",
  "quietest",
  "dashboard",
  "name"
];
var OWNER_GUILD_FILTERS = ["all", "inactive"];
var MAX_GUILD_SEARCH = 100;
var ownerGuildQuery = pagination.extend({
  sort: z4.enum(OWNER_GUILD_SORTS).default("members"),
  filter: z4.enum(OWNER_GUILD_FILTERS).default("all"),
  q: z4.string().trim().max(MAX_GUILD_SEARCH).optional()
});
function errorRate({ runs, failures }) {
  return runs === 0 ? 0 : failures / runs;
}
var timeZone = z4.string().max(64).refine((zone) => {
  if (!/^[A-Za-z][\w+-]*(\/[A-Za-z0-9][\w+-]*)*$/.test(zone)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}, "must be a time zone").default("UTC");
var analyticsZoneQuery = analyticsQuery.extend({ tz: timeZone });
var commandName = z4.string().regex(COMMAND_NAME, "must be a command");
var FUNNEL_WINDOWS = [1, 24, 72, 168];
var FUNNEL_LIMITS = { minSteps: 2, maxSteps: 5 };
var funnelQuery = analyticsZoneQuery.extend({
  /** The commands in order, comma-separated. */
  steps: z4.string().max(200).transform((text) => text.split(",").map((step) => step.trim())).pipe(z4.array(commandName).min(FUNNEL_LIMITS.minSteps).max(FUNNEL_LIMITS.maxSteps)),
  hours: z4.coerce.number().int().refine((value) => FUNNEL_WINDOWS.includes(value), {
    error: `must be one of ${FUNNEL_WINDOWS.join(", ")}`
  }).default(24)
});
var RETENTION_INTERVALS = ["day", "week"];
var retentionQuery = analyticsZoneQuery.extend({
  start: commandName,
  /** Absent for coming back to the bot at all. */
  back: commandName.optional(),
  interval: z4.enum(RETENTION_INTERVALS).default("week")
});
var MEMBER_TIERS = ["admin", "manager", "member", "dm"];
var REFUSAL_REASONS = [
  "owner_only",
  "paused",
  "blacklisted",
  "off_everywhere",
  "off_here",
  "feature_off",
  "no_subcommand",
  "music",
  "casino",
  "guild_only",
  "nsfw_only",
  "you_lack",
  "bot_lacks",
  "cooldown"
];
var MUSIC_REASONS = [
  "forbidden",
  "bot-check",
  "session",
  "unavailable",
  "drm",
  "disk",
  "unplayable",
  "broken",
  "error"
];
var SUPPORT_WAYS = ["model", "search", "picked"];
var CHANGE_WAYS = ["save", "put_back", "backup", "setup"];
var CHANGE_WAY_HEADER = "x-testify-via";
var AUTOMATIC_ACTIONS = [
  "auto_reply",
  "link_deleted",
  "level_up",
  "star_post",
  "reminder_sent",
  "schedule_post",
  "birthday_post",
  "raid_hold"
];
var commandParam = z4.object({ name: commandName });
var LATENCY_BUCKETS = 40;
var latencyBucketEnd = (index) => 6e4 ** ((index + 1) / (LATENCY_BUCKETS - 1));
var RUN_OUTCOMES = ["ok", "error", "timeout", "no_response"];
var RUN_FILTERS = ["failed", ...RUN_OUTCOMES];
var RUN_LIMITS = { perPage: 25 };
var RUN_CURSOR = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?Z~[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var runsBody = z4.strictObject({
  days: analyticsQuery.shape.days,
  guildId: snowflake.optional(),
  command: z4.string().regex(COMMAND_NAME, "must be a command").optional(),
  /** An exact Discord id: the only way to look one person up. */
  userId: snowflake.optional(),
  outcome: z4.enum(RUN_FILTERS).optional(),
  before: z4.string().max(64).regex(RUN_CURSOR, "must be a page from the collector").optional()
});
var TOP_RUNNER_WINDOWS = ["24h", "7d"];
var topRunnersQuery = z4.object({ window: z4.enum(TOP_RUNNER_WINDOWS).default("24h") });

// src/announcements.ts
import { z as z6 } from "zod";

// src/text.ts
import { z as z5 } from "zod";

// src/markup.ts
var DISCORD_TOKEN_SOURCE = "<(?:@[!&]?\\d{17,20}|#\\d{17,20}|a?:[\\w~]{2,32}:\\d{17,20}|t:-?\\d{1,17}(?::[tTdDfFR])?|\\/[\\w -]{1,64}:\\d{17,20}|id:[a-z-]{1,32})>";
function discordTokens() {
  return new RegExp(DISCORD_TOKEN_SOURCE, "g");
}
var TAG_START = /<[a-zA-Z!/?]/;
function withoutDiscordTokens(value) {
  return value.replace(discordTokens(), "");
}
function containsMarkup(value) {
  return TAG_START.test(withoutDiscordTokens(value));
}
var MARKUP_REFUSAL = "cannot contain HTML";

// src/text.ts
var CONTROL = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g;
var INVISIBLE = /[\u00ad\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff\ufff9-\ufffb]/g;
function sanitiseText(value) {
  return value.normalize("NFC").replace(CONTROL, "").replace(INVISIBLE, "").trim();
}
function sanitiseLine(value) {
  return sanitiseText(value).replace(/\s+/g, " ");
}
function plainText(min, max) {
  return z5.string().transform(sanitiseText).pipe(bounds(min, max));
}
function plainLine(min, max) {
  return z5.string().transform(sanitiseLine).pipe(bounds(min, max));
}
function bounds(min, max) {
  return z5.string().min(min, "cannot be empty").max(max, "is too long").refine((value) => !containsMarkup(value), MARKUP_REFUSAL);
}

// src/announcements.ts
var ANNOUNCEMENT_LIMITS = {
  /** Discord's limit on an embed's title. */
  maxTitle: 256,
  maxMessage: 2e3
};
var EMBED_COLOURS = [
  { name: "Aqua", value: "#00ffff" },
  { name: "Blurple", value: "#7289da" },
  { name: "Blue", value: "#0000ff" },
  { name: "Fuchsia", value: "#ff00ff" },
  { name: "Gold", value: "#ffd700" },
  { name: "Green", value: "#008000" },
  { name: "Grey", value: "#808080" },
  { name: "Navy", value: "#000080" },
  { name: "Orange", value: "#ffa500" },
  { name: "Pink", value: "#ff007f" },
  { name: "Purple", value: "#800080" },
  { name: "Red", value: "#ff0000" },
  { name: "White", value: "#ffffff" },
  { name: "Yellow", value: "#ffff00" }
];
var ANNOUNCEMENT_STYLES = ["text", "embed"];
var ANNOUNCEMENT_MENTIONS = ["none", "everyone", "here"];
var colourValues = EMBED_COLOURS.map((colour) => colour.value);
var announcementBody = z6.object({
  channelId: snowflake,
  style: z6.enum(ANNOUNCEMENT_STYLES),
  title: plainLine(1, ANNOUNCEMENT_LIMITS.maxTitle).optional(),
  message: plainText(1, ANNOUNCEMENT_LIMITS.maxMessage),
  colour: z6.enum(colourValues).optional(),
  mentions: z6.enum(ANNOUNCEMENT_MENTIONS).default("none")
});

// src/api.ts
var INVITE_PERMISSIONS = "1374821936374";
function inviteUrl(clientId, guildId) {
  const query = new URLSearchParams({
    client_id: clientId,
    permissions: INVITE_PERMISSIONS,
    scope: "bot applications.commands"
  });
  if (guildId !== void 0) {
    query.set("guild_id", guildId);
    query.set("disable_guild_select", "true");
  }
  return `https://discord.com/oauth2/authorize?${query.toString()}`;
}
var WATCHED_PERMISSIONS = [
  "ManageRoles",
  "ManageMessages",
  "ViewAuditLog",
  "ManageChannels",
  "AttachFiles"
];
var READER_PERMISSIONS = [
  "ManageGuild",
  "Administrator",
  "BanMembers",
  "KickMembers",
  "ModerateMembers",
  "ManageRoles",
  "ManageNicknames",
  "ManageChannels",
  "ManageMessages",
  "ViewAuditLog",
  "MentionEveryone"
];

// src/appeals.ts
import { z as z7 } from "zod";
var APPEAL_LIMITS = {
  minText: 20,
  maxText: 1500,
  maxReason: 500,
  /** How many days after a refusal the same person may appeal again. */
  cooldownChoices: [7, 14, 30, 60, 90],
  defaultCooldownDays: 30,
  /** A decided appeal is kept this long, so a refusal can still hold back the next one. */
  keepDays: 180,
  perPage: 10,
  /** Appeals one person may send a minute, across every server. */
  perMinute: 3
};
var APPEAL_STATUSES = ["open", "accepted", "refused"];
var cooldownDays = z7.union(APPEAL_LIMITS.cooldownChoices.map((days) => z7.literal(days)));
var appealSettingsPatch = z7.object({
  enabled: z7.boolean().optional(),
  channelId: snowflake.nullable().optional(),
  cooldownDays: cooldownDays.optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");
function cooldownOf(stored) {
  return APPEAL_LIMITS.cooldownChoices.find((days) => days === stored) ?? APPEAL_LIMITS.defaultCooldownDays;
}
var appealDecision = z7.discriminatedUnion("status", [
  z7.object({ status: z7.literal("accepted"), reason: plainText(0, APPEAL_LIMITS.maxReason) }),
  z7.object({ status: z7.literal("refused"), reason: plainText(1, APPEAL_LIMITS.maxReason) })
]);
var appealParams = z7.object({ appealId: z7.string().regex(/^[a-f\d]{24}$/, "must be an appeal id") });
var appealListQuery = pagination.extend({
  status: z7.enum(["all", ...APPEAL_STATUSES]).default("open"),
  perPage: z7.coerce.number().int().min(1).max(50).default(APPEAL_LIMITS.perPage)
});
var appealBody = z7.object({ text: plainText(APPEAL_LIMITS.minText, APPEAL_LIMITS.maxText) });
var appealServerParams = z7.object({ guildId: snowflake });
function appealAgainAt(refusedAt, days, now = Date.now()) {
  if (refusedAt === null) return null;
  const again = new Date(new Date(refusedAt).getTime() + days * 864e5);
  return again.getTime() > now ? again : null;
}

// src/auditLog.ts
import { z as z8 } from "zod";
var AUDIT_EVENTS = [
  "messageDelete",
  "messageUpdate",
  "channelCreate",
  "channelDelete",
  "channelUpdate",
  "roleCreate",
  "roleDelete",
  "roleUpdate",
  "memberJoin",
  "memberLeave",
  "memberUpdate",
  "banAdd",
  "banRemove",
  "emojiUpdate",
  "guildUpdate",
  "inviteUpdate",
  "threadUpdate",
  "voiceUpdate"
];
var AUDIT_GROUPS = ["Messages", "Channels", "Roles", "Members", "Server"];
var AUDIT_EVENT_GROUP = {
  messageDelete: "Messages",
  messageUpdate: "Messages",
  channelCreate: "Channels",
  channelDelete: "Channels",
  channelUpdate: "Channels",
  roleCreate: "Roles",
  roleDelete: "Roles",
  roleUpdate: "Roles",
  memberJoin: "Members",
  memberLeave: "Members",
  memberUpdate: "Members",
  banAdd: "Members",
  banRemove: "Members",
  emojiUpdate: "Server",
  guildUpdate: "Server",
  inviteUpdate: "Server",
  threadUpdate: "Channels",
  voiceUpdate: "Members"
};
function isAuditEvent(value) {
  return AUDIT_EVENTS.includes(value);
}
function auditEventsIn(group) {
  return AUDIT_EVENTS.filter((event) => AUDIT_EVENT_GROUP[event] === group);
}
function resolveEnabled(enabled) {
  if (enabled.includes("all")) return [...AUDIT_EVENTS];
  return enabled.filter(isAuditEvent);
}
function collapseEnabled(events) {
  return events.length === AUDIT_EVENTS.length ? ["all"] : events;
}
var auditLogPutSchema = z8.object({
  enabled: z8.boolean(),
  channelId: snowflake.nullable(),
  events: z8.array(z8.enum(AUDIT_EVENTS)).max(AUDIT_EVENTS.length)
});
function auditLogChanged(saved, draft) {
  if (saved.enabled !== draft.enabled || saved.channelId !== draft.channelId) return true;
  return saved.events.length !== draft.events.length || draft.events.some((event) => !saved.events.includes(event));
}

// src/automod.ts
import { z as z9 } from "zod";

// src/problems.ts
var PROBLEM_CODES = [
  "automod.word",
  "casino.betRange",
  "automod.mentionLimit",
  "giveaway.channel",
  "giveaway.prize",
  "giveaway.prizeLength",
  "giveaway.winners",
  "giveaway.maxWinners",
  "giveaway.tooShort",
  "giveaway.tooLong",
  "lottery.channel",
  "lottery.entryFee",
  "money.amount",
  "money.tooLarge",
  "money.walletShort",
  "money.bankShort",
  "warning.reason",
  "warning.reasonLength",
  "sticky.channel",
  "sticky.duplicate",
  "sticky.message",
  "ticket.panelChannel",
  "ticket.category",
  "ticket.transcriptChannel",
  "ticket.staffRole",
  "treasure.messageRange",
  "treasure.amountRange",
  "roleMenu.channel",
  "roleMenu.title",
  "roleMenu.roles",
  "roleMenu.tooManyRoles",
  "autoResponder.trigger",
  "autoResponder.reply",
  "autoResponder.duplicate",
  "schedule.channel",
  "schedule.message",
  "schedule.time",
  "schedule.past",
  "schedule.tooFar",
  "notice.startPast",
  "notice.startTooFar",
  "notice.endBeforeStart",
  "notice.endTooLong"
];
function problem(code, values) {
  return values === void 0 ? { code } : { code, values };
}

// src/automod.ts
var AUTOMOD_PRESETS = ["flagged-words", "spam", "mention-spam", "keyword"];
var AUTOMOD_LIMITS = {
  minMentions: 1,
  maxMentions: 50,
  maxKeyword: 60,
  /** Discord's own cap per trigger type. */
  maxRules: 6
};
var automodCreate = z9.discriminatedUnion("preset", [
  z9.object({ preset: z9.literal("flagged-words") }),
  z9.object({ preset: z9.literal("spam") }),
  z9.object({
    preset: z9.literal("mention-spam"),
    limit: z9.coerce.number().int().min(AUTOMOD_LIMITS.minMentions).max(AUTOMOD_LIMITS.maxMentions)
  }),
  z9.object({ preset: z9.literal("keyword"), word: plainLine(1, AUTOMOD_LIMITS.maxKeyword) })
]);
var automodPatch = z9.object({ enabled: z9.boolean() });
var automodRuleParam = z9.object({ ruleId: z9.string().regex(/^\d{17,20}$/, "is not a rule id") });
function automodBlocked(draft) {
  if (draft.preset === "keyword" && draft.word.trim() === "") return problem("automod.word");
  if (draft.preset === "mention-spam" && !Number.isInteger(draft.limit)) return problem("automod.mentionLimit");
  return null;
}

// src/autoResponders.ts
import { z as z10 } from "zod";
var AUTO_RESPONDER_LIMITS = {
  maxTrigger: 100,
  maxReply: 2e3,
  /** Discord lists them in one select menu, which holds 25. */
  maxPerGuild: 25,
  answerEverySeconds: 10
};
var AUTO_RESPONDER_MATCHES = ["word", "exact", "starts"];
var autoResponderInput = z10.object({
  trigger: plainLine(1, AUTO_RESPONDER_LIMITS.maxTrigger),
  match: z10.enum(AUTO_RESPONDER_MATCHES),
  reply: plainText(1, AUTO_RESPONDER_LIMITS.maxReply)
});
var autoResponderParams = z10.object({
  responderId: z10.string().regex(/^[a-f\d]{24}$/, "must be a responder id")
});
function triggerKey(trigger) {
  return trigger.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");
}
function autoResponderBlocked(entry, others) {
  if (triggerKey(entry.trigger) === "") return problem("autoResponder.trigger");
  if (entry.reply.trim() === "") return problem("autoResponder.reply");
  if (others.some((other) => triggerKey(other.trigger) === triggerKey(entry.trigger))) {
    return problem("autoResponder.duplicate");
  }
  return null;
}

// src/backup.ts
import { z as z25 } from "zod";

// src/birthdays.ts
import { z as z11 } from "zod";
var BIRTHDAY_LIMITS = {
  maxMessage: 500,
  upcoming: 25
};
var BIRTHDAY_PLACEHOLDERS = ["{user}", "{username}", "{server}"];
var DEFAULT_BIRTHDAY_MESSAGE = "Happy birthday, {user}! \u{1F382}";
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
function daysInMonth(month) {
  return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}
function isBirthday(day, month) {
  return Number.isInteger(day) && Number.isInteger(month) && day >= 1 && day <= daysInMonth(month);
}
var birthdayPatch = z11.object({
  enabled: z11.boolean().optional(),
  channelId: snowflake.nullable().optional(),
  message: plainText(1, BIRTHDAY_LIMITS.maxMessage).optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");

// src/cases.ts
import { z as z12 } from "zod";
var CASE_ACTIONS = ["warn", "timeout", "untimeout", "kick", "ban", "softban", "unban"];
var CASE_LIMITS = {
  perPage: 10,
  maxQuery: 100
};
var caseQuery = z12.object({
  page: z12.coerce.number().int().min(1).max(1e4).default(1),
  q: z12.string().trim().max(CASE_LIMITS.maxQuery).default(""),
  action: z12.enum(CASE_ACTIONS).optional()
});
var casePatch = z12.object({ logChannelId: snowflake.nullable() });

// src/goodbye.ts
import { z as z14 } from "zod";

// src/welcome.ts
import { z as z13 } from "zod";
var WELCOME_LIMITS = {
  maxMessage: 1500,
  /** Bigger than this and the guild settings document starts to matter. */
  maxBackgroundBytes: 4 * 1024 * 1024
};
var WELCOME_STYLES = ["text", "embed", "card"];
function isWelcomeStyle(value) {
  return WELCOME_STYLES.includes(value);
}
var WELCOME_PLACEHOLDERS = ["{user}", "{username}", "{server}", "{count}"];
var DEFAULT_WELCOME_MESSAGE = "Welcome to **{server}**, {user}! You are member **{count}**.";
function fillTemplate(template, context) {
  return template.replaceAll("{user}", context.mention).replaceAll("{username}", context.username).replaceAll("{server}", context.serverName).replaceAll("{count}", String(context.memberCount));
}
var welcomePatchSchema = z13.object({
  enabled: z13.boolean(),
  channelId: snowflake.nullable(),
  message: plainText(1, WELCOME_LIMITS.maxMessage),
  style: z13.enum(WELCOME_STYLES)
}).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");

// src/goodbye.ts
var GOODBYE_STYLES = ["text", "embed"];
var DEFAULT_GOODBYE_MESSAGE = "**{username}** has left **{server}**. There are **{count}** of us now.";
var goodbyePatch = z14.object({
  enabled: z14.boolean().optional(),
  channelId: snowflake.nullable().optional(),
  message: plainText(1, WELCOME_LIMITS.maxMessage).optional(),
  style: z14.enum(GOODBYE_STYLES).optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");

// src/ideas.ts
import { z as z15 } from "zod";
var IDEA_LIMITS = {
  maxText: 1e3,
  maxReason: 500,
  perPage: 10
};
var IDEA_STATUSES = ["open", "accepted", "declined"];
var ideaSettingsPatch = z15.object({
  enabled: z15.boolean().optional(),
  channelId: snowflake.nullable().optional()
}).refine((patch) => patch.enabled !== void 0 || patch.channelId !== void 0, "nothing to change");
var ideaDecision = z15.object({
  status: z15.enum(IDEA_STATUSES),
  reason: plainText(0, IDEA_LIMITS.maxReason)
});
var ideaParams = z15.object({ ideaId: z15.string().regex(/^[a-f\d]{24}$/, "must be an idea id") });
var ideaListQuery = pagination.extend({
  status: z15.enum(["all", ...IDEA_STATUSES]).default("all"),
  perPage: z15.coerce.number().int().min(1).max(50).default(IDEA_LIMITS.perPage)
});

// src/levelling.ts
import { z as z16 } from "zod";
var LEVEL_LIMITS = {
  maxBoosts: 5,
  maxRewards: 10,
  maxIgnoredChannels: 10,
  maxIgnoredRoles: 5,
  minMultiplier: 1,
  maxMultiplier: 5,
  maxRewardLevel: 500
};
var xpBoostSchema = z16.object({
  roleId: snowflake,
  multiplier: z16.coerce.number().int().min(LEVEL_LIMITS.minMultiplier).max(LEVEL_LIMITS.maxMultiplier)
});
var levelRewardSchema = z16.object({
  level: z16.coerce.number().int().min(1).max(LEVEL_LIMITS.maxRewardLevel),
  roleId: snowflake
});
var levellingPatchSchema = z16.object({
  enabled: z16.boolean(),
  announce: z16.boolean(),
  stackRewards: z16.boolean(),
  levelUpChannelId: snowflake.nullable()
}).partial();
var boostsSchema = z16.array(xpBoostSchema).max(LEVEL_LIMITS.maxBoosts, `at most ${String(LEVEL_LIMITS.maxBoosts)} boost roles`).refine((boosts) => new Set(boosts.map((boost) => boost.roleId)).size === boosts.length, "one entry per role");
var rewardsSchema = z16.array(levelRewardSchema).max(LEVEL_LIMITS.maxRewards, `at most ${String(LEVEL_LIMITS.maxRewards)} rewards`).refine((rewards) => new Set(rewards.map((reward) => reward.level)).size === rewards.length, "one reward per level");
var ignoresSchema = z16.object({
  channelIds: z16.array(snowflake).max(LEVEL_LIMITS.maxIgnoredChannels),
  roleIds: z16.array(snowflake).max(LEVEL_LIMITS.maxIgnoredRoles)
});

// src/lottery.ts
import { z as z17 } from "zod";
var LOTTERY_FREQUENCIES = ["hourly", "daily", "weekly"];
var LOTTERY_LIMITS = {
  minEntryFee: 1,
  maxEntryFee: 1e6,
  minWinners: 1,
  maxWinners: 10,
  minBasePool: 0,
  maxBasePool: 1e7
};
var lotteryPatch = z17.object({
  entryFee: z17.coerce.number().int().min(LOTTERY_LIMITS.minEntryFee).max(LOTTERY_LIMITS.maxEntryFee),
  basePrizePool: z17.coerce.number().int().min(LOTTERY_LIMITS.minBasePool).max(LOTTERY_LIMITS.maxBasePool),
  maxWinners: z17.coerce.number().int().min(LOTTERY_LIMITS.minWinners).max(LOTTERY_LIMITS.maxWinners),
  frequency: z17.enum(LOTTERY_FREQUENCIES),
  announcementChannelId: z17.string().regex(/^\d{17,20}$/, "is not a channel ID"),
  frozen: z17.boolean()
}).partial();
function lotteryBlocked(draft) {
  if (draft.announcementChannelId === null) return problem("lottery.channel");
  if (!Number.isInteger(draft.entryFee) || draft.entryFee < LOTTERY_LIMITS.minEntryFee) {
    return problem("lottery.entryFee", { min: LOTTERY_LIMITS.minEntryFee });
  }
  return null;
}

// src/music.ts
import { z as z18 } from "zod";
var MUSIC_LIMITS = {
  /** Discord's own cap on a role select, which is what the Discord panel uses to edit this. */
  maxDjRoles: 25
};
var musicPatch = z18.object({
  enabled: z18.boolean(),
  djRoleIds: z18.array(snowflake).max(MUSIC_LIMITS.maxDjRoles)
}).partial();
var MUSIC_SOURCE_CHOICES = ["both", "youtube", "soundcloud"];
var DEFAULT_MUSIC_SOURCES = "both";
var musicSourcesPatch = z18.object({ sources: z18.enum(MUSIC_SOURCE_CHOICES) });

// src/raid.ts
import { z as z19 } from "zod";
var RAID_LIMITS = {
  /** 28 days, Discord's longest timeout, so a hold always lasts until the account is old enough. */
  maxAccountAgeMinutes: 28 * 24 * 60,
  minSpikeJoins: 3,
  maxSpikeJoins: 100,
  minSpikeMinutes: 1,
  maxSpikeMinutes: 60,
  /** A spike that goes on is reported again after this long, rather than once a join. */
  alertEveryMinutes: 10,
  listed: 10
};
var DEFAULT_RAID = {
  enabled: false,
  alertChannelId: null,
  pingRoleId: null,
  minAccountAgeMinutes: 0,
  spikeJoins: 10,
  spikeMinutes: 1
};
var raidPatch = z19.object({
  enabled: z19.boolean().optional(),
  alertChannelId: snowflake.nullable().optional(),
  pingRoleId: snowflake.nullable().optional(),
  minAccountAgeMinutes: z19.number().int().min(0).max(RAID_LIMITS.maxAccountAgeMinutes).optional(),
  spikeJoins: z19.number().int().min(RAID_LIMITS.minSpikeJoins).max(RAID_LIMITS.maxSpikeJoins).optional(),
  spikeMinutes: z19.number().int().min(RAID_LIMITS.minSpikeMinutes).max(RAID_LIMITS.maxSpikeMinutes).optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");
function raidHasWork(settings) {
  return settings.minAccountAgeMinutes > 0 || settings.alertChannelId !== null;
}
function accountAgeMinutes(createdAt, now) {
  return Math.max(0, Math.floor((now - createdAt) / 6e4));
}

// src/settings.ts
import { z as z20 } from "zod";
var SETTINGS_LIMITS = {
  /** Long enough for `!!` or `testify ` and short enough that it cannot swallow a sentence. */
  maxPrefix: 8,
  maxAutoRoles: 10,
  maxCount: 1e6
};
var DEFAULT_PREFIX = "t?";
var BYPASS_PERMISSIONS = ["ManageMessages", "ManageGuild", "ModerateMembers", "Administrator"];
var DEFAULT_BYPASS = "ManageMessages";
function isBypassPermission(value) {
  return BYPASS_PERMISSIONS.includes(value);
}
var BYPASS_LABELS = {
  ManageMessages: "Manage Messages \u2014 most moderators",
  ManageGuild: "Manage Server \u2014 admins and above",
  ModerateMembers: "Timeout Members \u2014 trusted moderators",
  Administrator: "Administrator \u2014 owners only"
};
var prefixText = plainLine(1, SETTINGS_LIMITS.maxPrefix).refine(
  (value) => !/\s/.test(value),
  "cannot contain a space"
);
var prefixPatch = z20.object({ prefix: prefixText, enabled: z20.boolean() }).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");
var antiLinkPatch = z20.object({ enabled: z20.boolean(), bypassPermission: z20.enum(BYPASS_PERMISSIONS) }).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");
var autoRolePut = z20.object({
  roleIds: z20.array(snowflake).max(SETTINGS_LIMITS.maxAutoRoles, "is too many roles")
});
var countingPatch = z20.object({
  enabled: z20.boolean(),
  channelId: snowflake.nullable(),
  maxCount: z20.number().int().min(1).max(SETTINGS_LIMITS.maxCount),
  reset: z20.literal(true)
}).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");
var voiceStatsPatch = z20.object({ memberChannelId: snowflake.nullable(), botChannelId: snowflake.nullable() }).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");

// src/starboard.ts
import { z as z21 } from "zod";
var STARBOARD_EMOJI = "\u2B50";
var STARBOARD_LIMITS = {
  minThreshold: 1,
  maxThreshold: 50,
  defaultThreshold: 3
};
var starboardPatch = z21.object({
  enabled: z21.boolean().optional(),
  channelId: snowflake.nullable().optional(),
  threshold: z21.number().int().min(STARBOARD_LIMITS.minThreshold).max(STARBOARD_LIMITS.maxThreshold).optional(),
  selfStar: z21.boolean().optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");

// src/tempVoice.ts
import { z as z22 } from "zod";
var TEMP_VOICE_LIMITS = {
  maxTemplate: 60,
  /** Discord's own cap on a voice channel's user limit. */
  maxUserLimit: 99,
  defaultTemplate: "{user}'s channel"
};
var TEMP_VOICE_LOBBY_NAME = "\u2795 New channel";
var tempVoicePatch = z22.object({
  enabled: z22.boolean().optional(),
  lobbyChannelId: snowflake.nullable().optional(),
  categoryId: snowflake.nullable().optional(),
  nameTemplate: plainLine(1, TEMP_VOICE_LIMITS.maxTemplate).optional(),
  userLimit: z22.number().int().min(0).max(TEMP_VOICE_LIMITS.maxUserLimit).optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");
function tempChannelName(template, displayName) {
  const name2 = template.replaceAll("{user}", displayName).trim().slice(0, 100);
  return name2 === "" ? `${displayName.slice(0, 90)}'s channel` : name2;
}

// src/treasure.ts
import { z as z23 } from "zod";
var TREASURE_LIMITS = {
  minMessages: 5,
  maxMessages: 1e3,
  minAmount: 1,
  maxAmount: 1e5,
  minCooldownMinutes: 1,
  maxCooldownMinutes: 1440
};
var TREASURE_DEFAULTS = {
  minMessages: 15,
  maxMessages: 50,
  minAmount: 10,
  maxAmount: 500,
  cooldownMs: 3e5
};
var messages = z23.coerce.number().int().min(TREASURE_LIMITS.minMessages).max(TREASURE_LIMITS.maxMessages);
var amount = z23.coerce.number().int().min(TREASURE_LIMITS.minAmount).max(TREASURE_LIMITS.maxAmount);
var treasurePatch = z23.object({
  enabled: z23.boolean(),
  minMessages: messages,
  maxMessages: messages,
  minAmount: amount,
  maxAmount: amount,
  cooldownMs: z23.coerce.number().int().min(TREASURE_LIMITS.minCooldownMinutes * 6e4).max(TREASURE_LIMITS.maxCooldownMinutes * 6e4)
}).partial();
function treasureProblem(settings) {
  if (settings.minMessages > settings.maxMessages) return problem("treasure.messageRange");
  if (settings.minAmount > settings.maxAmount) return problem("treasure.amountRange");
  return null;
}

// src/verification.ts
import { z as z24 } from "zod";
var VERIFY_LIMITS = {
  maxMessage: 1e3
};
var verificationPatchSchema = z24.object({
  enabled: z24.boolean(),
  channelId: snowflake.nullable(),
  roleId: snowflake.nullable(),
  message: plainText(1, VERIFY_LIMITS.maxMessage),
  /** Posts the panel, or edits the one already there. Never implied by another field. */
  publish: z24.literal(true)
}).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");
function verificationBlocked(config) {
  const missing = [
    config.channelId === null ? "a channel" : null,
    config.roleId === null ? "a role to grant" : null
  ].filter((part) => part !== null);
  return missing.length === 0 ? null : `Choose ${missing.join(" and ")} before posting the panel.`;
}

// src/restore.ts
var RESTORABLE = {
  "welcome.update": {
    path: "/welcome",
    method: "PATCH",
    fields: ["enabled", "channelId", "message", "style"],
    schema: welcomePatchSchema
  },
  "goodbye.update": {
    path: "/goodbye",
    method: "PATCH",
    fields: ["enabled", "channelId", "message", "style"],
    schema: goodbyePatch
  },
  "birthdays.update": {
    path: "/birthdays",
    method: "PATCH",
    fields: ["enabled", "channelId", "message"],
    schema: birthdayPatch
  },
  "levelling.update": {
    path: "/levelling",
    method: "PATCH",
    fields: ["enabled", "announce", "stackRewards", "levelUpChannelId"],
    schema: levellingPatchSchema
  },
  "starboard.update": {
    path: "/starboard",
    method: "PATCH",
    fields: ["enabled", "channelId", "threshold", "selfStar"],
    schema: starboardPatch
  },
  "ideas.update": { path: "/ideas", method: "PATCH", fields: ["enabled", "channelId"], schema: ideaSettingsPatch },
  "temp-voice.update": {
    path: "/temp-voice",
    method: "PATCH",
    fields: ["enabled", "lobbyChannelId", "categoryId", "nameTemplate", "userLimit"],
    schema: tempVoicePatch
  },
  "raid.update": {
    path: "/raid-protection",
    method: "PATCH",
    fields: ["enabled", "alertChannelId", "pingRoleId", "minAccountAgeMinutes", "spikeJoins", "spikeMinutes"],
    schema: raidPatch
  },
  "cases.settings": { path: "/cases/settings", method: "PUT", fields: ["logChannelId"], schema: casePatch },
  "verification.update": {
    path: "/verification",
    method: "PATCH",
    fields: ["enabled", "channelId", "roleId", "message"],
    schema: verificationPatchSchema
  },
  "music.update": { path: "/music", method: "PATCH", fields: ["enabled", "djRoleIds"], schema: musicPatch },
  "treasure.update": {
    path: "/treasure",
    method: "PATCH",
    fields: ["enabled", "minMessages", "maxMessages", "minAmount", "maxAmount", "cooldownMs"],
    schema: treasurePatch
  },
  "lottery.update": {
    path: "/lottery",
    method: "PATCH",
    fields: ["entryFee", "basePrizePool", "maxWinners", "frequency", "announcementChannelId", "frozen"],
    schema: lotteryPatch
  },
  "settings.prefix": {
    path: "/settings/prefix",
    method: "PATCH",
    read: "/settings",
    section: "prefix",
    fields: ["prefix", "enabled"],
    schema: prefixPatch
  },
  "settings.anti-link": {
    path: "/settings/anti-link",
    method: "PATCH",
    read: "/settings",
    section: "antiLink",
    fields: ["enabled", "bypassPermission"],
    schema: antiLinkPatch
  },
  "settings.auto-roles": {
    path: "/settings/auto-roles",
    method: "PUT",
    read: "/settings",
    section: "autoRoles",
    fields: ["roleIds"],
    schema: autoRolePut
  },
  "settings.counting": {
    path: "/settings/counting",
    method: "PATCH",
    read: "/settings",
    section: "counting",
    fields: ["enabled", "channelId", "maxCount"],
    schema: countingPatch
  },
  "settings.voice-stats": {
    path: "/settings/voice-stats",
    method: "PATCH",
    read: "/settings",
    section: "voiceStats",
    fields: ["memberChannelId", "botChannelId"],
    schema: voiceStatsPatch
  }
};
function isRestorable(action) {
  return Object.hasOwn(RESTORABLE, action);
}
function isPlain(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function sameValue(a, b) {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, i) => sameValue(item, b[i]));
  }
  if (!isPlain(a) || !isPlain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
}
function restorableFields(action, settings) {
  const entry = RESTORABLE[action];
  const source = isPlain(settings) && entry.section !== void 0 ? settings[entry.section] : settings;
  if (!isPlain(source)) return {};
  return Object.fromEntries(entry.fields.filter((field) => source[field] !== void 0).map((f) => [f, source[f]]));
}
function restoreOf(action, before, after) {
  if (!isRestorable(action) || !isPlain(before) || !isPlain(after)) return null;
  const entry = RESTORABLE[action];
  const changed = entry.fields.filter(
    (field) => Object.hasOwn(before, field) && Object.hasOwn(after, field) && !sameValue(before[field], after[field])
  );
  if (changed.length === 0) return null;
  const put = Object.fromEntries(changed.map((field) => [field, before[field]]));
  if (!entry.schema.safeParse(put).success) return null;
  return { action, put, expect: Object.fromEntries(changed.map((field) => [field, after[field]])) };
}
function stillAsLeft(restore, now) {
  const current = restorableFields(restore.action, now);
  return Object.entries(restore.expect).every(
    ([field, value]) => Object.hasOwn(current, field) && sameValue(current[field], value)
  );
}

// src/backup.ts
var BACKUP_LIMITS = {
  maxBytes: 256 * 1024,
  maxNames: 1e3,
  maxName: 100,
  maxText: 4e3,
  maxList: 100,
  /** Enough of a file's start for the server to tell a program by, and nothing of what follows. */
  reportedBytes: 8
};
var BACKUP_SECTIONS = Object.keys(RESTORABLE);
var name = plainLine(0, BACKUP_LIMITS.maxName);
var names = z25.record(snowflake, name).refine((value) => Object.keys(value).length <= BACKUP_LIMITS.maxNames, "Too many names.");
var settingScalar = z25.union([z25.string().max(BACKUP_LIMITS.maxText), z25.number(), z25.boolean(), z25.null()]);
var settingValue = z25.union([settingScalar, z25.array(settingScalar).max(BACKUP_LIMITS.maxList)]);
var sections = z25.record(z25.string(), z25.record(z25.string(), settingValue)).superRefine((value, context) => {
  for (const [action, section] of Object.entries(value)) {
    if (!Object.hasOwn(RESTORABLE, action)) {
      context.addIssue({ code: "custom", message: "Not a section a backup holds.", path: [action] });
      continue;
    }
    const fields = RESTORABLE[action].fields;
    for (const field of Object.keys(section)) {
      if (!fields.includes(field)) {
        context.addIssue({ code: "custom", message: "Not a field this section holds.", path: [action, field] });
      }
    }
  }
});
var backupDocument = z25.strictObject({
  kind: z25.literal("testify-backup"),
  version: z25.literal(1),
  guildName: name,
  exportedAt: z25.iso.datetime(),
  sections,
  /** Names of the channels and roles the sections point at, so a copy to another server can find its own. */
  channels: names,
  roles: names
});
var PROGRAMS = [
  [77, 90],
  // MZ: a Windows .exe or .dll
  [127, 69, 76, 70],
  // ELF: a Linux program
  [207, 250, 237, 254],
  // Mach-O: a macOS program, 64-bit
  [206, 250, 237, 254],
  // Mach-O, 32-bit
  [202, 254, 186, 190],
  // a macOS universal program, or a Java class
  [35, 33]
  // #!: a shell, Bash, Python or other script
];
var OTHER_FILES = [
  [80, 75, 3, 4],
  // PK: a zip, .jar, .apk or Office file
  [31, 139],
  // gzip
  [82, 97, 114, 33],
  // Rar!
  [55, 122, 188, 175],
  // 7z
  [208, 207, 17, 224],
  // an .msi or old Office file
  [37, 80, 68, 70]
  // %PDF
];
var startsWith = (bytes, signature) => signature.every((byte, index) => bytes[index] === byte);
function runsAsProgram(head) {
  return PROGRAMS.some((signature) => startsWith(head, signature));
}
var programReport = z25.strictObject({
  head: z25.array(z25.int().min(0).max(255)).min(2).max(BACKUP_LIMITS.reportedBytes)
});
var PROTOTYPE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function refusePrototypeKeys(key, value) {
  if (PROTOTYPE_KEYS.has(key)) throw new SyntaxError("A backup carries no prototype keys.");
  return value;
}
function readBackupFile(file) {
  const { bytes } = file;
  if (bytes.length > BACKUP_LIMITS.maxBytes) return "tooLarge";
  if (!/^[^\\/]+\.json$/i.test(file.name) || file.type !== "" && file.type !== "application/json") return "notJson";
  if ([...PROGRAMS, ...OTHER_FILES].some((signature) => startsWith(bytes, signature))) return "program";
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return "program";
  }
  let value;
  try {
    value = JSON.parse(text, refusePrototypeKeys);
  } catch {
    return "notBackup";
  }
  const parsed = backupDocument.safeParse(value);
  return parsed.success ? parsed.data : "notBackup";
}
function placeKind(field) {
  if (/channel|category/i.test(field)) return "channel";
  if (/role/i.test(field)) return "role";
  return null;
}
function backupName(value) {
  const line = sanitiseLine(value);
  return containsMarkup(line) ? line.replaceAll("<", "\u2039") : line;
}
function isPlain2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function buildBackup(guildName, reads, places, now = /* @__PURE__ */ new Date()) {
  const sections2 = {};
  const named = { channel: /* @__PURE__ */ new Set(), role: /* @__PURE__ */ new Set() };
  for (const action of BACKUP_SECTIONS) {
    if (!(action in reads)) continue;
    const fields = restorableFields(action, reads[action]);
    if (Object.keys(fields).length === 0) continue;
    sections2[action] = fields;
    for (const [field, value] of Object.entries(fields)) {
      const kind = placeKind(field);
      if (kind === null) continue;
      for (const id of Array.isArray(value) ? value : [value]) if (typeof id === "string") named[kind].add(id);
    }
  }
  const nameOf = (list, ids) => Object.fromEntries(
    list.flatMap((entry) => ids.has(entry.id) && entry.name !== null ? [[entry.id, backupName(entry.name)]] : [])
  );
  return {
    kind: "testify-backup",
    version: 1,
    guildName: backupName(guildName),
    exportedAt: now.toISOString(),
    // Restorable fields are the routes' own settings, which are all scalars or lists of them.
    sections: sections2,
    channels: nameOf(places.channels, named.channel),
    roles: nameOf(places.roles, named.role)
  };
}
function planBackup(document, here, current) {
  const visible = {
    channel: here.channels.filter((entry) => entry.name !== null),
    role: here.roles
  };
  const steps = [];
  const unusable = [];
  const left = [];
  for (const action of BACKUP_SECTIONS) {
    const section = document.sections[action];
    if (!isPlain2(section)) continue;
    const entry = RESTORABLE[action];
    const missing = [];
    const mapped = (kind, id) => {
      if (id === null) return null;
      if (typeof id !== "string") return void 0;
      if (visible[kind].some((place) => place.id === id)) return id;
      const name2 = (kind === "channel" ? document.channels : document.roles)[id] ?? null;
      const wanted = name2 === null ? null : backupName(name2).toLowerCase();
      const match = wanted === null ? void 0 : visible[kind].find((place) => backupName(place.name).toLowerCase() === wanted);
      if (match !== void 0) return match.id;
      missing.push({ kind, name: name2 });
      return void 0;
    };
    const body = {};
    for (const field of entry.fields) {
      if (!Object.hasOwn(section, field)) continue;
      const value = section[field];
      const kind = placeKind(field);
      if (kind === null) body[field] = value;
      else if (Array.isArray(value)) {
        const ids = value.map((id) => mapped(kind, id)).filter((id) => typeof id === "string");
        if (ids.length > 0 || value.length === 0) body[field] = ids;
      } else {
        const id = mapped(kind, value);
        if (id !== void 0) body[field] = id;
      }
    }
    if (Object.keys(body).length === 0) {
      if (missing.length > 0) left.push({ action, missing });
      continue;
    }
    const checked = entry.schema.safeParse(body);
    if (!checked.success || !isPlain2(checked.data)) {
      unusable.push(action);
      continue;
    }
    const clean = checked.data;
    for (const field of Object.keys(body)) body[field] = clean[field];
    const now = restorableFields(action, current[action]);
    const unchanged = Object.entries(body).every(([field, value]) => sameValue(now[field], value));
    steps.push({ action, path: entry.path, method: entry.method, body, missing, unchanged });
  }
  return { steps, unusable, left };
}

// src/bans.ts
import { z as z27 } from "zod";

// src/memberDetail.ts
import { z as z26 } from "zod";
var WARNING_LIMITS = { minReason: 1, maxReason: 500 };
var snowflakeParam = z26.string().regex(/^\d{17,20}$/, "must be a Discord ID");
var memberParams = z26.object({ guildId: snowflakeParam, userId: snowflakeParam });
var warningParams = memberParams.extend({
  warnId: z26.string().regex(/^[a-f0-9-]{4,36}$/, "is not a warning ID")
});
var warningBody = z26.object({
  reason: plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason)
});
var MEMBER_LIMITS = {
  maxLevel: 500,
  maxXpGrant: 1e6,
  maxMoneyChange: 1e7
};
var MONEY_PURSES = ["wallet", "bank"];
var levelBody = z26.object({
  level: z26.coerce.number().int().min(0).max(MEMBER_LIMITS.maxLevel).optional(),
  xp: z26.coerce.number().int().min(-MEMBER_LIMITS.maxXpGrant).max(MEMBER_LIMITS.maxXpGrant).optional()
}).refine((body) => body.level !== void 0 || body.xp !== void 0, "give either a level or an XP change").refine((body) => body.level === void 0 || body.xp === void 0, "set a level or grant XP, not both");
var moneyBody = z26.object({
  purse: z26.enum(MONEY_PURSES),
  delta: z26.coerce.number().int().min(-MEMBER_LIMITS.maxMoneyChange).max(MEMBER_LIMITS.maxMoneyChange).refine((value) => value !== 0, "cannot be zero")
});
function moneyProblem(delta, purse, held) {
  if (!Number.isInteger(delta) || delta === 0) return problem("money.amount");
  if (Math.abs(delta) > MEMBER_LIMITS.maxMoneyChange) {
    return problem("money.tooLarge", { max: MEMBER_LIMITS.maxMoneyChange });
  }
  if (delta < 0 && held + delta < 0) {
    return problem(purse === "wallet" ? "money.walletShort" : "money.bankShort", { held });
  }
  return null;
}
function warningProblem(reason2) {
  const trimmed = reason2.trim();
  if (trimmed.length < WARNING_LIMITS.minReason) return problem("warning.reason");
  if (trimmed.length > WARNING_LIMITS.maxReason) {
    return problem("warning.reasonLength", { max: WARNING_LIMITS.maxReason });
  }
  return null;
}

// src/bans.ts
var BAN_LIMITS = {
  perPage: 25,
  maxQuery: 100,
  /** Discord hands back at most this many bans in one request. */
  maxRead: 1e3
};
var banQuery = z27.object({
  page: z27.coerce.number().int().min(1).default(1),
  q: plainLine(0, BAN_LIMITS.maxQuery).default("")
});
var unbanBody = z27.object({
  reason: plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason).optional()
});

// src/blacklist.ts
import { z as z28 } from "zod";
var BLACKLIST_LIMITS = { maxReason: 200 };
var blacklistAdd = z28.object({
  userId: snowflake,
  reason: plainLine(0, BLACKLIST_LIMITS.maxReason)
});
var blacklistUserParam = z28.object({ userId: snowflake });
var leaveGuildRequest = z28.object({ confirm: z28.string().min(1).max(100) });

// src/botFeatures.ts
var BOT_FEATURE_KEYS = [
  "music",
  "economy",
  "casino",
  "lottery",
  "treasure",
  "levelling",
  "tickets",
  "giveaways",
  "games",
  "fun",
  "modmail",
  "appeals",
  "starboard",
  "ideas",
  "temp-voice",
  "birthdays",
  "invites"
];
var guild = (path) => `/guilds/:guildId/${path}`;
var BOT_FEATURES = {
  music: {
    label: "Music",
    commands: ["music", "play"],
    buttons: ["music", "musicadd"],
    jobs: ["music-scratch"],
    routes: [guild("music"), "/control/music"],
    screens: [guild("music")],
    articles: ["music", "music-access", "music-not-playing", "music-queue", "music-volume"]
  },
  economy: {
    label: "Economy",
    commands: [
      "balance",
      "beg",
      "cooldowns",
      "daily",
      "deposit",
      "economy",
      "economy-info",
      "give currency",
      "heist",
      "inventory",
      "leaderboard economy",
      "pet",
      "reset server",
      "reset user",
      "rob",
      "shop",
      "transfer",
      "withdraw",
      "work"
    ],
    buttons: ["balance", "board", "heist", "inv", "money", "shop", "tuning"],
    jobs: ["passive-income"],
    routes: [guild("shop-roles"), guild("members/:userId/money")],
    screens: [guild("economy")],
    articles: [
      "bank-and-wallet",
      "cooldown-message",
      "earning-money",
      "economy",
      "economy-admin",
      "heists",
      "jobs",
      "pets",
      "robbing",
      "shop"
    ]
  },
  casino: {
    label: "Casino",
    commands: ["casino"],
    buttons: ["casino", "casinoset", "roulette"],
    jobs: ["casino-hands", "roulette-rounds"],
    routes: [guild("casino")],
    screens: [guild("casino")],
    articles: ["casino"],
    overview: ["casino"],
    requires: ["economy"]
  },
  lottery: {
    label: "Lottery",
    commands: ["lottery"],
    jobs: ["lottery"],
    routes: [guild("lottery")],
    screens: [guild("lottery")],
    articles: ["lottery"],
    overview: ["lottery"],
    requires: ["economy"]
  },
  treasure: {
    label: "Treasure drops",
    commands: ["treasure"],
    buttons: ["treasure"],
    messageHandlers: ["treasureDrops"],
    routes: [guild("treasure")],
    screens: [guild("treasure")],
    articles: ["treasure"],
    overview: ["treasure"],
    requires: ["economy"]
  },
  levelling: {
    label: "Levelling",
    commands: ["give xp", "leaderboard levels", "levelling", "rank", "reset levels"],
    buttons: ["levelling"],
    messageHandlers: ["levelling"],
    routes: [guild("levelling"), guild("members/:userId/level"), guild("setup/levelling")],
    screens: [guild("levelling")],
    articles: ["level-rewards", "levelling", "levels-not-counting"],
    overview: ["levelling"]
  },
  tickets: {
    label: "Tickets",
    commands: ["ticket"],
    buttons: ["ticket"],
    routes: [guild("tickets")],
    screens: [guild("tickets")],
    articles: ["tickets", "tickets-for-staff"],
    overview: ["tickets"]
  },
  giveaways: {
    label: "Giveaways",
    commands: ["giveaway"],
    jobs: ["giveaways"],
    routes: [guild("giveaways")],
    screens: [guild("giveaways")],
    articles: ["giveaways"]
  },
  games: {
    label: "Games",
    commands: ["game"],
    articles: ["games"]
  },
  fun: {
    label: "Fun commands",
    commands: ["fun", "how"],
    articles: ["fun-commands"]
  },
  modmail: {
    label: "Mod mail",
    commands: ["modmail"],
    buttons: ["modmail", "modmailsettings", "report"],
    menus: ["Report message"],
    messageHandlers: ["modmailDirect", "modmailReplies"],
    routes: [guild("modmail")],
    screens: [guild("modmail")],
    articles: ["modmail"],
    overview: ["modmail"]
  },
  appeals: {
    label: "Ban appeals",
    commands: ["appeals"],
    buttons: ["appeal", "appealsettings"],
    routes: [guild("appeals"), "/appeals"],
    screens: [guild("appeals"), "/appeals"],
    articles: ["ban-appeals"],
    overview: ["appeals"]
  },
  starboard: {
    label: "Starboard",
    commands: ["starboard"],
    buttons: ["starboardsettings"],
    menus: ["Add to starboard"],
    events: ["starboardDelete", "starboardReactionAdd", "starboardReactionRemove"],
    routes: [guild("starboard")],
    screens: [guild("starboard")],
    articles: ["starboard"],
    overview: ["starboard"]
  },
  ideas: {
    label: "Idea board",
    commands: ["idea"],
    buttons: ["idea", "ideasettings"],
    routes: [guild("ideas")],
    screens: [guild("ideas")],
    articles: ["ideas"],
    overview: ["ideas"]
  },
  "temp-voice": {
    label: "Join to create",
    commands: ["temp-voice"],
    buttons: ["tempvoicesettings"],
    events: ["tempVoice"],
    jobs: ["temp-voice", "temp-voice-first"],
    routes: [guild("temp-voice")],
    screens: [guild("temp-voice")],
    articles: ["temp-voice"],
    overview: ["temp-voice"]
  },
  birthdays: {
    label: "Birthdays",
    commands: ["birthday"],
    buttons: ["birthday"],
    jobs: ["birthdays", "birthdays-first"],
    routes: [guild("birthdays")],
    screens: [guild("birthdays")],
    articles: ["birthdays"],
    overview: ["birthdays"]
  },
  invites: {
    label: "Invite tracking",
    commands: ["invites"],
    buttons: ["invitesettings"],
    events: ["inviteCreate", "inviteDelete", "primeInvites"],
    routes: [guild("invites")],
    screens: [guild("invites")],
    articles: ["invite-tracking"],
    overview: ["invites"]
  }
};
var NONE_OFF = /* @__PURE__ */ new Set();
function isBotFeature(value) {
  return BOT_FEATURE_KEYS.includes(value);
}
function switchedOff(asked) {
  const off = new Set(asked);
  const pulled = [];
  for (let grew = true; grew; ) {
    grew = false;
    for (const feature of BOT_FEATURE_KEYS) {
      const because = BOT_FEATURES[feature].requires?.find((needed) => off.has(needed));
      if (off.has(feature) || because === void 0) continue;
      off.add(feature);
      pulled.push({ feature, because });
      grew = true;
    }
  }
  return { off, pulled };
}
function ownerOf(kind, name2) {
  return BOT_FEATURE_KEYS.find((feature) => BOT_FEATURES[feature][kind]?.includes(name2) === true) ?? null;
}
function partIsOff(off, kind, name2) {
  const owner = ownerOf(kind, name2);
  return owner !== null && off.has(owner);
}
function commandIsOff(off, command, subcommand) {
  return partIsOff(off, "commands", command) || typeof subcommand === "string" && partIsOff(off, "commands", `${command} ${subcommand}`);
}
var segments = (path) => path.split("/").filter((segment) => segment !== "");
function pathUnder(pattern, path) {
  const want = segments(pattern);
  const have = segments(path);
  return want.length <= have.length && want.every((segment, at) => segment.startsWith(":") || segment === have[at]);
}
function routeIsOff(off, path) {
  return BOT_FEATURE_KEYS.find(
    (feature) => off.has(feature) && (BOT_FEATURES[feature].routes ?? []).some((route) => pathUnder(route, path))
  ) ?? null;
}
function screenIsOff(off, path) {
  return BOT_FEATURE_KEYS.find(
    (feature) => off.has(feature) && (BOT_FEATURES[feature].screens ?? []).some((screen) => pathUnder(screen, path))
  ) ?? null;
}
function overviewIsOff(off, key) {
  return BOT_FEATURE_KEYS.some((feature) => off.has(feature) && BOT_FEATURES[feature].overview?.includes(key) === true);
}

// src/botStats.ts
import { z as z29 } from "zod";
var botStatsPost = z29.object({ channelId: snowflake });

// src/changes.ts
import { z as z30 } from "zod";
var CHANGE_LIMITS = {
  maxDays: 14,
  perPage: 25,
  /** Discord hands its audit log over a hundred entries at a time, so a busy server is read this far and no further. */
  maxDiscordEntries: 500
};
var CHANGE_WINDOWS = [1, 3, 7, 14];
var CHANGE_SOURCES = ["all", "dashboard", "command", "discord"];
var changesQuery = z30.object({
  page: z30.coerce.number().int().min(1).max(1e4).default(1),
  days: z30.coerce.number().int().refine((days) => CHANGE_WINDOWS.some((window) => window === days), "must be 1, 3, 7 or 14").default(7),
  source: z30.enum(CHANGE_SOURCES).default("all"),
  q: plainLine(1, 64).optional()
});
function changeMatches(change, query) {
  const needle = query.trim().toLowerCase();
  if (needle === "") return true;
  if (/^\d{17,20}$/.test(needle)) return change.actorId === needle;
  return [change.actorTag, change.summary, change.target, change.reason, change.kind, change.verb].some(
    (field) => field?.toLowerCase().includes(needle) ?? false
  );
}

// src/channelTools.ts
import { z as z31 } from "zod";
var CHANNEL_TOOL_LIMITS = {
  /** Discord's own ceiling: six hours between messages. */
  maxSlowmodeSeconds: 21600
};
var SLOWMODE_SECONDS = [0, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 21600];
var channelToolParams = z31.object({ guildId: snowflake, channelId: snowflake });
var channelToolPatch = z31.object({
  locked: z31.boolean().optional(),
  slowmodeSeconds: z31.number().int().min(0).max(CHANNEL_TOOL_LIMITS.maxSlowmodeSeconds).optional(),
  reason: plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason).optional()
}).refine((patch) => patch.locked !== void 0 || patch.slowmodeSeconds !== void 0, "nothing to change");

// src/brand.ts
var DEFAULT_BOT_NAME = "Testify";
function resolveBotName(discord) {
  const name2 = discord?.trim() ?? "";
  return name2 === "" ? DEFAULT_BOT_NAME : name2;
}

// src/casino.ts
import { z as z32 } from "zod";
var CASINO_GAMES = ["roulette", "blackjack", "slots", "hilo", "coinflip", "dice"];
var CASINO_LIMITS = {
  minBet: 1,
  maxBet: 1e9
};
function isCasinoGame(value) {
  return CASINO_GAMES.includes(value);
}
var bet = z32.coerce.number().int().min(CASINO_LIMITS.minBet).max(CASINO_LIMITS.maxBet);
var casinoPatch = z32.object({
  enabled: z32.boolean(),
  games: z32.object(Object.fromEntries(CASINO_GAMES.map((game) => [game, z32.boolean()]))).partial(),
  minBet: bet,
  maxBet: bet.nullable()
}).partial();
function casinoProblem(settings) {
  if (settings.maxBet !== null && settings.maxBet < settings.minBet) return problem("casino.betRange");
  return null;
}

// src/commandRunner.ts
import { z as z33 } from "zod";
var RUN_LIMITS2 = { maxStringArg: 2e3, maxArgs: 25 };
var argValue = z33.union([z33.string().max(RUN_LIMITS2.maxStringArg), z33.number(), z33.boolean()]);
var commandRunRequest = z33.object({
  /** Required by a `guildOnly` command, ignored by the rest. */
  guildId: snowflake.nullish(),
  subcommand: z33.string().regex(COMMAND_NAME, "is not a subcommand name").nullish(),
  args: z33.record(z33.string(), argValue).refine((args) => Object.keys(args).length <= RUN_LIMITS2.maxArgs, {
    error: `cannot carry more than ${String(RUN_LIMITS2.maxArgs)} arguments`
  })
});
var commandNameParam = z33.object({
  name: z33.string().regex(COMMAND_NAME, "is not a command name")
});

// src/commandToggles.ts
import { z as z34 } from "zod";
var ALWAYS_ENABLED = ["help", "delete-my-data", "privacy"];
function isAlwaysEnabled(name2) {
  return ALWAYS_ENABLED.includes(name2);
}
var commandName2 = z34.string().regex(/^[a-z][a-z0-9-]{0,31}$/, "is not a command name");
var commandTogglePut = z34.object({
  disabled: z34.array(commandName2).max(200).refine((names2) => !names2.some(isAlwaysEnabled), "cannot switch off a command the bot needs")
});
function availabilityOf(name2, { disabled, disabledGlobally }) {
  if (isAlwaysEnabled(name2)) return "locked";
  if (disabledGlobally.includes(name2)) return "off-everywhere";
  return disabled.includes(name2) ? "off-here" : "on";
}
function toggleName(disabled, name2) {
  return disabled.includes(name2) ? disabled.filter((each) => each !== name2) : [...disabled, name2].toSorted();
}

// src/commands.ts
function countSubcommands(commands) {
  return commands.reduce((total, command) => total + command.subcommands.length, 0);
}
function matchesSearch(command, search) {
  const term = search.trim().toLowerCase();
  if (term === "") return true;
  const haystack = [
    command.name,
    command.description,
    ...command.aliases,
    ...command.subcommands.flatMap((subcommand) => [subcommand.name, subcommand.description])
  ];
  return haystack.some((value) => value.toLowerCase().includes(term));
}

// src/control.ts
import { z as z35 } from "zod";
var gatewayAction = z35.object({ action: z35.enum(["pause", "resume"]) });
var SHUTDOWN_PHRASE = "shut down";
var shutdownRequest = z35.object({ confirm: z35.literal(SHUTDOWN_PHRASE) });
var BOT_IDENTITY_LIMITS = { minUsername: 2, maxUsername: 32, maxAvatarBytes: 8 * 1024 * 1024 };
var botIdentityPatch = z35.object({
  username: plainLine(BOT_IDENTITY_LIMITS.minUsername, BOT_IDENTITY_LIMITS.maxUsername),
  /** A data URI. Rejected here rather than at Discord, so the error names the real problem. */
  avatar: z35.string().regex(/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/, "must be a PNG, JPEG, GIF or WebP image").max(BOT_IDENTITY_LIMITS.maxAvatarBytes * 2)
}).partial().refine((patch) => Object.keys(patch).length > 0, "must change something");
var NICKNAME_MAX = 32;
var nicknamePatch = z35.object({
  nickname: plainLine(0, NICKNAME_MAX).transform((value) => value === "" ? null : value).nullable()
});

// src/directory.ts
import { z as z38 } from "zod";

// src/memberActions.ts
import { z as z36 } from "zod";
var MEMBER_TIMEOUT_MINUTES = [5, 10, 30, 60, 360, 1440, 10080, 40320];
var MEMBER_ACTION_LIMITS = {
  /** Discord's own limit on a nickname. */
  maxNickname: 32,
  /** More than any server's role list, so a hand-written request cannot send a flood. */
  maxRoles: 250
};
var timeoutBody = z36.object({
  minutes: z36.union(MEMBER_TIMEOUT_MINUTES.map((minutes) => z36.literal(minutes))),
  reason: plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason),
  confirm: z36.string().max(64)
});
var nicknameBody = z36.object({
  nickname: plainLine(1, MEMBER_ACTION_LIMITS.maxNickname).nullable()
});
var memberRolesBody = z36.object({
  roleIds: z36.array(snowflake).max(MEMBER_ACTION_LIMITS.maxRoles)
});

// src/warnings.ts
import { z as z37 } from "zod";
var WARN_TIMEOUT_MINUTES = [5, 10, 30, 60, 360, 1440, 10080];
var WARN_LIMITS = {
  /** Discord allows 40 components a message, and each step on the panel costs two. */
  maxSteps: 10,
  perPage: 20,
  recent: 5,
  /** Discord's own window for deleting a banned member's messages. */
  maxDeleteDays: 7
};
var timeoutMinutes = z37.union(WARN_TIMEOUT_MINUTES.map((minutes) => z37.literal(minutes)));
var warnStep = z37.discriminatedUnion("action", [
  z37.object({ action: z37.literal("warn") }),
  z37.object({ action: z37.literal("timeout"), minutes: timeoutMinutes }),
  z37.object({ action: z37.literal("kick") }),
  z37.object({ action: z37.literal("ban") })
]);
var WARN_EXPIRY_DAYS = [7, 14, 30, 60, 90, 180, 365];
var expiryDays = z37.union(WARN_EXPIRY_DAYS.map((days) => z37.literal(days)));
var warnLadderPut = z37.object({
  steps: z37.array(warnStep).max(WARN_LIMITS.maxSteps),
  expireAfterDays: expiryDays.nullable().optional()
});
function expiryOf(stored) {
  return WARN_EXPIRY_DAYS.find((days) => days === stored) ?? null;
}
function countsSince(expireAfterDays, now = Date.now()) {
  return expireAfterDays === null ? null : new Date(now - expireAfterDays * 864e5);
}
function warningExpired(at, expireAfterDays, now = Date.now()) {
  const since = countsSince(expireAfterDays, now);
  return since !== null && new Date(at) < since;
}
function stepFor(steps, count) {
  if (steps.length === 0 || count < 1) return null;
  return steps[Math.min(count, steps.length) - 1] ?? null;
}
function stepValue(step) {
  return step.action === "timeout" ? `timeout-${String(step.minutes)}` : step.action;
}
function stepFromValue(value) {
  const parsed = warnStep.safeParse(
    value.startsWith("timeout-") ? { action: "timeout", minutes: Number(value.slice(8)) } : { action: value }
  );
  return parsed.success ? parsed.data : null;
}
var WARN_STEP_CHOICES = [
  { action: "warn" },
  ...WARN_TIMEOUT_MINUTES.map((minutes) => ({ action: "timeout", minutes })),
  { action: "kick" },
  { action: "ban" }
];
function storedStep(step, problem2) {
  const parsed = step === null || step === void 0 ? null : stepFromValue(step);
  const known = WARN_PROBLEMS.find((candidate) => candidate === problem2) ?? null;
  return { step: parsed, stepProblem: parsed === null ? null : known };
}
var warningsQuery = z37.object({
  page: z37.coerce.number().int().min(1).max(1e4).default(1),
  perPage: z37.coerce.number().int().min(1).max(50).default(WARN_LIMITS.perPage),
  q: plainLine(1, 32).optional()
});
function warningMatches(record, query) {
  const id = idFromQuery(query);
  if (id !== null) return record.userId === id;
  return record.username.toLowerCase().includes(query.trim().toLowerCase());
}
var warningAdd = z37.object({
  userId: snowflake,
  reason: plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason)
});
var WARN_PROBLEMS = ["left", "outranked", "refused"];
var memberSearchQuery = z37.object({ q: plainLine(1, 32) });
var kickBody = z37.object({
  reason: plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason),
  confirm: z37.string().max(64)
});
var banBody = kickBody.extend({
  deleteDays: z37.coerce.number().int().min(0).max(WARN_LIMITS.maxDeleteDays).default(0)
});
function confirmsName(typed, username, userId) {
  const answer = typed.trim();
  if (userId !== void 0 && userId !== "" && answer === userId) return true;
  return answer.toLowerCase() === username.trim().toLowerCase() && username.trim() !== "";
}
function idFromQuery(query) {
  const trimmed = query.trim();
  return /^<@!?(\d{17,20})>$/.exec(trimmed)?.[1] ?? (/^\d{17,20}$/.test(trimmed) ? trimmed : null);
}

// src/directory.ts
var DIRECTORY_LIMITS = {
  pageSize: 50,
  /** What Discord hands back for one page of members, and the most one search can match. */
  readBatch: 1e3,
  /** Members looked through for one page before it answers and offers Next instead, so a filter cannot stall. */
  maxScan: 5e3,
  /** One request can act on this many members; each is acted on in turn and answered for on its own. */
  maxBatch: 25,
  maxQuery: 32
};
var DIRECTORY_JOINED = ["any", "day", "week", "month"];
var JOINED_WITHIN_MS = {
  day: 864e5,
  week: 7 * 864e5,
  month: 30 * 864e5
};
var DIRECTORY_KINDS = ["all", "people", "bots"];
var flag = z38.enum(["0", "1"]).default("0").transform((value) => value === "1");
var directoryQuery = z38.object({
  q: plainLine(1, DIRECTORY_LIMITS.maxQuery).optional(),
  roleId: snowflake.optional(),
  joined: z38.enum(DIRECTORY_JOINED).default("any"),
  kind: z38.enum(DIRECTORY_KINDS).default("all"),
  timedOut: flag,
  warned: flag,
  after: snowflake.optional()
});
var targets = z38.array(snowflake).min(1).max(DIRECTORY_LIMITS.maxBatch).refine((ids) => new Set(ids).size === ids.length, "lists somebody twice");
var bulkRolesBody = z38.object({ userIds: targets, roleId: snowflake, give: z38.boolean() });
var reason = plainLine(WARNING_LIMITS.minReason, WARNING_LIMITS.maxReason);
var bulkTimeoutBody = z38.object({
  userIds: targets,
  minutes: z38.union(MEMBER_TIMEOUT_MINUTES.map((minutes) => z38.literal(minutes))),
  reason,
  confirm: z38.string().max(64)
});
var bulkKickBody = z38.object({ userIds: targets, reason, confirm: z38.string().max(64) });
var bulkBanBody = bulkKickBody.extend({
  deleteDays: z38.coerce.number().int().min(0).max(WARN_LIMITS.maxDeleteDays).default(0)
});
function bulkConfirmed(action, typed, targets2) {
  if (action === "roles") return true;
  const [only] = targets2;
  if (targets2.length === 1 && only !== void 0) return confirmsName(typed, only.username, only.userId);
  if (action === "timeout") return true;
  return typed.trim() === String(targets2.length);
}

// src/giveaways.ts
import { z as z39 } from "zod";
var GIVEAWAY_LIMITS = {
  maxPrize: 256,
  minWinners: 1,
  maxWinners: 20,
  minDurationMs: 6e4,
  maxDurationMs: 30 * 24 * 60 * 60 * 1e3
};
var GIVEAWAY_POST = {
  giveaway: "\u{1F389} **Giveaway** \u{1F389}",
  giveawayEnded: "\u{1F389} **Giveaway ended** \u{1F389}",
  inviteToParticipate: "React with \u{1F389} to enter",
  winMessage: "Congratulations {winners}, you won **{this.prize}**!",
  // Discord draws the relative timestamp as "in 3 hours", so the line must not say "in" itself.
  drawing: "Draws {timestamp}",
  dropMessage: "Be the first to react to win!",
  embedFooter: "{this.winnerCount} winner(s)",
  noWinner: "Nobody entered, so there is no winner.",
  hostedBy: "Hosted by {this.hostedBy}",
  winners: "Winner(s)",
  endedAt: "Ended at"
};
var giveawayStart = z39.object({
  channelId: snowflake,
  prize: plainLine(1, GIVEAWAY_LIMITS.maxPrize),
  winnerCount: z39.number().int().min(GIVEAWAY_LIMITS.minWinners).max(GIVEAWAY_LIMITS.maxWinners),
  durationMs: z39.number().int().min(GIVEAWAY_LIMITS.minDurationMs).max(GIVEAWAY_LIMITS.maxDurationMs)
});
var giveawayParams = z39.object({ messageId: snowflake });
function giveawayProblem(draft) {
  if (draft.channelId === null) return problem("giveaway.channel");
  if (draft.prize.trim() === "") return problem("giveaway.prize");
  if (draft.prize.length > GIVEAWAY_LIMITS.maxPrize) {
    return problem("giveaway.prizeLength", { max: GIVEAWAY_LIMITS.maxPrize });
  }
  if (!Number.isInteger(draft.winnerCount) || draft.winnerCount < GIVEAWAY_LIMITS.minWinners) {
    return problem("giveaway.winners");
  }
  if (draft.winnerCount > GIVEAWAY_LIMITS.maxWinners) {
    return problem("giveaway.maxWinners", { max: GIVEAWAY_LIMITS.maxWinners });
  }
  if (draft.durationMs < GIVEAWAY_LIMITS.minDurationMs) return problem("giveaway.tooShort");
  if (draft.durationMs > GIVEAWAY_LIMITS.maxDurationMs) return problem("giveaway.tooLong");
  return null;
}

// src/inbox.ts
var INBOX_LIMITS = {
  /** How many tickets and ideas are listed before the page says how many more there are. */
  shown: 5
};
function inboxCount(inbox) {
  return inbox.tickets.total + inbox.ideas.total + inbox.permissions.length + inbox.channels.length;
}

// src/insights.ts
import { z as z40 } from "zod";
var INSIGHTS_LIMITS = {
  /** Counts older than this are deleted, so a window can never reach further back. */
  retentionDays: 30,
  topChannels: 5,
  topMembers: 10,
  recentMoves: 10
};
var INSIGHT_WINDOWS = [7, 30];
var insightsQuery = z40.object({
  days: z40.coerce.number().int().refine((days) => INSIGHT_WINDOWS.some((window) => window === days), "must be 7 or 30").default(7)
});
function busiestHour(hours) {
  let best = null;
  hours.forEach((count, hour) => {
    if (count > 0 && (best === null || count > (hours[best] ?? 0))) best = hour;
  });
  return best;
}
function averagePerDay(total, days) {
  return days <= 0 ? 0 : Math.round(total / days * 10) / 10;
}

// src/invites.ts
import { z as z41 } from "zod";
var INVITE_LIMITS = {
  /** A join is kept this long, then MongoDB lets it go. */
  keepDays: 365,
  top: 10,
  recent: 20
};
var inviteSettingsPatch = z41.object({ enabled: z41.boolean().optional(), logChannelId: snowflake.nullable().optional() }).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");
function usedInvite(before, after) {
  const grown = [...after].filter(([code, invite]) => invite.uses > (before.get(code)?.uses ?? 0));
  if (grown.length === 1) return grown[0]?.[0] ?? null;
  if (grown.length > 1) return null;
  const gone = [...before.keys()].filter((code) => !after.has(code));
  return gone.length === 1 ? gone[0] ?? null : null;
}

// src/logs.ts
import { z as z42 } from "zod";
var LOG_LEVELS = ["trace", "debug", "info", "warn", "error", "fatal"];
var LOG_LEVEL_RANK = {
  trace: 10,
  debug: 20,
  info: 30,
  warn: 40,
  error: 50,
  fatal: 60
};
var MAX_LOG_SEARCH = 100;
var LOG_LIMITS = {
  /** Runs kept, this one included, so the seventh start deletes the oldest. */
  runsKept: 6,
  /** Lines kept for each run, at every level, the oldest going first. */
  linesPerRun: 2e3
};
var runId = z42.uuid();
var logQuery = z42.object({
  limit: z42.coerce.number().int().min(1).max(1e3).default(200),
  level: z42.enum(LOG_LEVELS).default("trace"),
  /** Free text matched against the message and the context, so a guild id finds every line about it. */
  q: z42.string().trim().max(MAX_LOG_SEARCH).optional(),
  /** Absent for the run the bot is in now. */
  run: runId.optional()
});
var logRunParams = z42.object({ runId });
var logRunsQuery = logQuery.pick({ level: true, q: true });

// src/members.ts
import { z as z43 } from "zod";
var MEMBER_BOARDS = ["economy", "levels"];
var BOARD_PAGE_SIZE = 25;
var MONEY_SORTS = ["total", "wallet", "bank"];
var BOARD_SCOPES = ["server", "global"];
var boardQuery = z43.object({
  board: z43.enum(MEMBER_BOARDS).default("economy"),
  page: z43.coerce.number().int().min(1).default(1),
  sort: z43.enum(MONEY_SORTS).default("total"),
  scope: z43.enum(BOARD_SCOPES).default("server")
});
var MONEY_SORT_LABELS = {
  total: { heading: "Richest", primary: "Total", secondary: "Banked" },
  wallet: { heading: "Biggest wallets", primary: "Wallet", secondary: "Banked" },
  bank: { heading: "Biggest banks", primary: "Bank", secondary: "Wallet" }
};
function boardPages(total) {
  return Math.max(1, Math.ceil(total / BOARD_PAGE_SIZE));
}
function pageOfRank(rank) {
  return Math.max(1, Math.ceil(rank / BOARD_PAGE_SIZE));
}

// src/modmail.ts
import { z as z44 } from "zod";
var MODMAIL_LIMITS = {
  /** The first message, written in a form; a relayed DM is split instead. */
  maxText: 1800,
  /** A closed conversation is kept this long, then MongoDB lets it go. */
  keepDays: 90,
  /** Somebody with nothing open who DMs the bot is offered the servers at most this often. */
  offerEveryMinutes: 10,
  /** Discord's limit on the options in one select menu. */
  maxServersOffered: 25,
  shown: 50
};
var MODMAIL_NOTE_PREFIX = "//";
var modmailSettingsPatch = z44.object({
  enabled: z44.boolean().optional(),
  channelId: snowflake.nullable().optional(),
  pingRoleId: snowflake.nullable().optional(),
  anonymous: z44.boolean().optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");
var modmailParams = z44.object({
  conversationId: z44.string().regex(/^[a-f\d]{24}$/, "must be a conversation id")
});
function messageChunks(text, size = 2e3) {
  const chunks = [];
  let rest = text;
  while (rest.length > size) {
    const cut = rest.lastIndexOf("\n", size);
    const at = cut > size / 2 ? cut : size;
    chunks.push(rest.slice(0, at));
    rest = rest.slice(at).replace(/^\n/, "");
  }
  if (rest !== "" || chunks.length === 0) chunks.push(rest);
  return chunks;
}

// src/notices.ts
import { z as z45 } from "zod";
var NOTICE_LIMITS = {
  maxTitle: 100,
  maxBody: 500,
  /** Every one, up or waiting to go up, is shown whole on one Discord panel, whose text is capped at 4,000 characters. */
  maxActive: 5,
  /** A scheduled one goes up within this many days, and leaves at least this many minutes to say so. */
  maxAheadDays: 90,
  minAheadMinutes: 1,
  maxUpDays: 90,
  /** A reader record unused this long is dropped, and every notification then counts as new to them. */
  readerDays: 90
};
var NOTICE_TONES = ["info", "problem", "fixed"];
var when = z45.iso.datetime({ offset: true });
var noticeInput = z45.object({
  title: plainLine(1, NOTICE_LIMITS.maxTitle),
  body: plainText(1, NOTICE_LIMITS.maxBody),
  tone: z45.enum(NOTICE_TONES),
  startsAt: when.optional(),
  endsAt: when.nullable().optional()
});
var noticePatch = z45.object({
  title: plainLine(1, NOTICE_LIMITS.maxTitle).optional(),
  body: plainText(1, NOTICE_LIMITS.maxBody).optional(),
  tone: z45.enum(NOTICE_TONES).optional(),
  startsAt: when.optional(),
  /** Null keeps it up until it is removed. */
  endsAt: when.nullable().optional(),
  /** Counts it as new again, so everybody who read it is told once more; one still waiting goes up now. */
  notifyAgain: z45.boolean().optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "change at least one thing");
var noticeParams = z45.object({
  noticeId: z45.string().regex(/^[a-f\d]{24}$/, "must be a notification id")
});
var MINUTE = 6e4;
var DAY = 24 * 60 * MINUTE;
function isLive(notice, now) {
  const at = now.getTime();
  return Date.parse(notice.publishedAt) <= at && (notice.endsAt === null || Date.parse(notice.endsAt) > at);
}
function isScheduled(notice, now) {
  return Date.parse(notice.publishedAt) > now.getTime();
}
function liveNotices(notices, now) {
  return notices.filter((notice) => isLive(notice, now));
}
function noticeTimingBlocked(timing, now) {
  const start = timing.startsAt.getTime();
  if (timing.rescheduled) {
    const ahead = start - now.getTime();
    if (Number.isNaN(ahead) || ahead < NOTICE_LIMITS.minAheadMinutes * MINUTE) return problem("notice.startPast");
    if (ahead > NOTICE_LIMITS.maxAheadDays * DAY)
      return problem("notice.startTooFar", { max: NOTICE_LIMITS.maxAheadDays });
  }
  if (timing.endsAt === null) return null;
  const end = timing.endsAt.getTime();
  if (Number.isNaN(end) || end <= Math.max(start, now.getTime())) return problem("notice.endBeforeStart");
  if (end - start > NOTICE_LIMITS.maxUpDays * DAY)
    return problem("notice.endTooLong", { max: NOTICE_LIMITS.maxUpDays });
  return null;
}
function unreadNotices(notices, seenAt) {
  return seenAt === null ? notices.length : notices.filter((notice) => notice.publishedAt > seenAt).length;
}

// src/places.ts
var FEATURE_PLACES = {
  levelling: { reach: "everywhere" },
  "audit-logging": { reach: "channel" },
  welcome: { reach: "channel" },
  goodbye: { reach: "channel" },
  birthdays: { reach: "channel" },
  verification: { reach: "channel" },
  cases: { reach: "everywhere" },
  appeals: { reach: "channel" },
  modmail: { reach: "channel" },
  invites: { reach: "channel" },
  "raid-protection": { reach: "everywhere" },
  "anti-link": { reach: "everywhere" },
  counting: { reach: "channel" },
  "auto-roles": { reach: "everywhere" },
  "role-menus": { reach: "many" },
  ideas: { reach: "channel" },
  starboard: { reach: "channel" },
  "temp-voice": { reach: "channel" },
  "voice-stats": { reach: "everywhere" },
  sticky: { reach: "many" },
  "auto-responders": { reach: "everywhere" },
  "scheduled-messages": { reach: "many" },
  treasure: { reach: "everywhere" },
  tickets: { reach: "channel" },
  lottery: { reach: "everywhere" },
  casino: { reach: "everywhere" },
  "bot-stats": { reach: "channel" }
};

// src/profile.ts
import { z as z46 } from "zod";
var PROFILE_LIMITS = {
  about: 500,
  favouriteSong: 100,
  favouriteGame: 100,
  hobbies: 200,
  /** A birthday before this year is not somebody using Discord. */
  earliestYear: 1900
};
var optionalLine = (max) => z46.string().nullable().transform((value) => value === null || value.trim() === "" ? null : value).pipe(plainLine(1, max).nullable());
var profileBody = z46.object({
  about: plainText(1, PROFILE_LIMITS.about),
  favouriteSong: plainLine(1, PROFILE_LIMITS.favouriteSong),
  favouriteGame: optionalLine(PROFILE_LIMITS.favouriteGame),
  hobbies: optionalLine(PROFILE_LIMITS.hobbies),
  birthday: z46.string().max(10).nullable()
});
function birthdayFrom(raw, now = /* @__PURE__ */ new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (match === null) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real && year >= PROFILE_LIMITS.earliestYear && date.getTime() <= now.getTime() ? date : null;
}
function birthdayText(date) {
  return date === null ? null : date.toISOString().slice(0, 10);
}

// src/reminders.ts
import { z as z47 } from "zod";
var REMINDER_RULES = {
  minMs: 6e4,
  maxMs: 365 * 864e5,
  maxText: 500
};
function reminderTimeProblem(dueAt, now = /* @__PURE__ */ new Date()) {
  const delay = dueAt.getTime() - now.getTime();
  if (delay < REMINDER_RULES.minMs) return "tooSoon";
  if (delay > REMINDER_RULES.maxMs) return "tooLate";
  return null;
}
var reminderEditBody = z47.object({
  text: plainText(1, REMINDER_RULES.maxText),
  dueAt: z47.iso.datetime({ offset: true })
});

// src/roleMenus.ts
import { z as z48 } from "zod";
var ROLE_MENU_LIMITS = {
  maxPerGuild: 10,
  /** Discord's cap on the options in one select menu. */
  maxRoles: 25,
  maxTitle: 80,
  maxDescription: 1e3
};
var ROLE_MENU_MODES = ["many", "one"];
var roleMenuBody = z48.object({
  channelId: snowflake,
  title: plainLine(1, ROLE_MENU_LIMITS.maxTitle),
  description: plainText(0, ROLE_MENU_LIMITS.maxDescription),
  roleIds: z48.array(snowflake).min(1, "needs at least one role").max(ROLE_MENU_LIMITS.maxRoles, `at most ${String(ROLE_MENU_LIMITS.maxRoles)} roles`),
  mode: z48.enum(ROLE_MENU_MODES)
});
var roleMenuParams = z48.object({ menuId: z48.string().regex(/^[a-f\d]{24}$/, "must be a menu id") });
function roleMenuBlocked(draft) {
  if (draft.channelId === null) return problem("roleMenu.channel");
  if (draft.title.trim() === "") return problem("roleMenu.title");
  if (draft.roleIds.length === 0) return problem("roleMenu.roles");
  if (draft.roleIds.length > ROLE_MENU_LIMITS.maxRoles) {
    return problem("roleMenu.tooManyRoles", { max: ROLE_MENU_LIMITS.maxRoles });
  }
  return null;
}

// src/scheduledMessages.ts
import { z as z49 } from "zod";
var SCHEDULE_LIMITS = {
  maxMessage: 2e3,
  maxPerGuild: 10,
  /** The first post is at least this far ahead, so a clock a little behind cannot refuse it as past. */
  minAheadMinutes: 1,
  maxAheadDays: 365,
  /** A post later than this is skipped rather than sent, so a stale announcement is never posted. */
  lateByMinutes: 60
};
var SCHEDULE_REPEATS = ["once", "daily", "weekly"];
var scheduledMessageInput = z49.object({
  channelId: snowflake,
  message: plainText(1, SCHEDULE_LIMITS.maxMessage),
  repeat: z49.enum(SCHEDULE_REPEATS),
  nextAt: z49.iso.datetime({ offset: true })
});
var scheduledMessageParams = z49.object({
  messageId: z49.string().regex(/^[a-f\d]{24}$/, "must be a scheduled message id")
});
var MINUTE2 = 6e4;
var DAY2 = 24 * 60 * MINUTE2;
function scheduleContentBlocked(entry) {
  if (entry.channelId === null) return problem("schedule.channel");
  if (entry.message.trim() === "") return problem("schedule.message");
  return null;
}
function scheduleTimeBlocked(nextAt, now) {
  if (nextAt === null || Number.isNaN(nextAt.getTime())) return problem("schedule.time");
  const ahead = nextAt.getTime() - now.getTime();
  if (ahead < SCHEDULE_LIMITS.minAheadMinutes * MINUTE2) return problem("schedule.past");
  if (ahead > SCHEDULE_LIMITS.maxAheadDays * DAY2)
    return problem("schedule.tooFar", { max: SCHEDULE_LIMITS.maxAheadDays });
  return null;
}
function scheduleBlocked(entry, now) {
  return scheduleContentBlocked(entry) ?? scheduleTimeBlocked(entry.nextAt, now);
}

// src/screens.ts
import { z as z50 } from "zod";
var SCREEN_ROUTES = [
  "/account",
  "/appeals",
  "/appearance",
  "/guilds",
  "/guilds/compare",
  "/guilds/:guildId",
  "/guilds/:guildId/insights",
  "/guilds/:guildId/invites",
  "/guilds/:guildId/levelling",
  "/guilds/:guildId/welcome",
  "/guilds/:guildId/audit-log",
  "/guilds/:guildId/settings",
  "/guilds/:guildId/backup",
  "/guilds/:guildId/access",
  "/guilds/:guildId/access/:userId",
  "/guilds/:guildId/automod",
  "/guilds/:guildId/sticky",
  "/guilds/:guildId/auto-responders",
  "/guilds/:guildId/birthdays",
  "/guilds/:guildId/cases",
  "/guilds/:guildId/raid-protection",
  "/guilds/:guildId/bans",
  "/guilds/:guildId/appeals",
  "/guilds/:guildId/modmail",
  "/guilds/:guildId/channel-tools",
  "/guilds/:guildId/channels/:channelId",
  "/guilds/:guildId/channels",
  "/guilds/:guildId/inbox",
  "/guilds/:guildId/week",
  "/guilds/:guildId/roles",
  "/guilds/:guildId/roles/:roleId",
  "/guilds/:guildId/announcements",
  "/guilds/:guildId/scheduled-messages",
  "/guilds/:guildId/role-menus",
  "/guilds/:guildId/ideas",
  "/guilds/:guildId/starboard",
  "/guilds/:guildId/temp-voice",
  "/guilds/:guildId/economy",
  "/guilds/:guildId/treasure",
  "/guilds/:guildId/music",
  "/guilds/:guildId/casino",
  "/guilds/:guildId/tickets",
  "/guilds/:guildId/warnings",
  "/guilds/:guildId/changes",
  "/guilds/:guildId/bot-stats",
  "/guilds/:guildId/member-count",
  "/guilds/:guildId/lottery",
  "/guilds/:guildId/giveaways",
  "/guilds/:guildId/members",
  "/guilds/:guildId/members/:userId",
  "/guilds/:guildId/commands",
  "/commands",
  "/help",
  "/status",
  "/notifications",
  "/owner"
];
function isScreenRoute(route) {
  return SCREEN_ROUTES.includes(route);
}
var screenView = z50.object({ route: z50.enum(SCREEN_ROUTES), guildId: snowflake.optional() });

// src/shopRoles.ts
import { z as z51 } from "zod";
var SHOP_ROLE_LIMITS = { max: 10, minPrice: 1, maxPrice: 1e7 };
var shopRoleBody = z51.object({
  price: z51.number().int().min(SHOP_ROLE_LIMITS.minPrice).max(SHOP_ROLE_LIMITS.maxPrice)
});
var shopRoleParams = z51.object({ roleId: snowflake });

// src/setup.ts
import { z as z52 } from "zod";
var SETUP_STEPS = ["levelling", "welcome", "audit-log"];
var AUDIT_LOG_CHANNEL_NAME = "audit-log";
var setupStepParams = z52.object({ step: z52.enum(SETUP_STEPS) });

// src/site.ts
import { z as z53 } from "zod";
var SITE_LIMITS = {
  /** GitHub is asked at most this often for one answer, and only because somebody opened a page that shows it. */
  cacheMinutes: 60,
  /** Larger files are listed and linked, never shown, because a browser tab is not the place to read them. */
  maxFileBytes: 512 * 1024,
  filesCached: 200,
  /** Files fetched afresh in an hour, by every visitor together: one full cache, however many addresses ask. */
  freshFilesPerHour: 200,
  /** After GitHub limits the bot, it is not asked again for this long, so reloads cannot add to the limit. */
  pauseMinutes: 5,
  /** GitHub keeps 14 days of traffic, so each day it reports is kept here for this long. */
  trafficDaysKept: 365,
  trafficDaysShown: 90,
  pathMax: 400
};
var sourcePath = z53.string().min(1).max(SITE_LIMITS.pathMax).refine(
  (path) => !path.startsWith("/") && !path.split("/").some((part) => part === "" || part === "." || part === ".."),
  {
    error: "must be a path inside the repository"
  }
);
var sourceFileQuery = z53.object({ path: sourcePath }).strict();
function repositoryCoordinates(url) {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url);
  if (match === null) return null;
  const [, owner, repo] = match;
  return owner === void 0 || repo === void 0 ? null : { owner, repo };
}
var EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
function contactHref(contact) {
  if (/^https:\/\/[^\s<>"]+$/.test(contact)) return contact;
  if (EMAIL.test(contact)) return `mailto:${contact}`;
  return null;
}
function githubFileUrl(repository, ref, path) {
  const encoded = (value) => value.split("/").map(encodeURIComponent).join("/");
  return `${repository}/blob/${encoded(ref)}/${encoded(path)}`;
}

// src/status.ts
var STATUS_LEVELS = ["operational", "degraded", "down", "unknown"];
var STATUS_LIMITS = {
  sampleEveryMs: 3e5,
  historyDays: 30,
  recentBuckets: 48,
  recentBucketMs: 18e5,
  gatewaySlowMs: 150,
  databaseSlowMs: 250,
  eventLoopSlowMs: 100,
  eventLoopStalledMs: 1e3,
  memoryTightShare: 0.85,
  memoryFullShare: 0.95,
  commandSlowMs: 5e3,
  commandFailingShare: 0.25,
  /** Fewer runs than this say nothing about a failure rate. */
  commandMinimumRuns: 4,
  windowMs: 36e5,
  serviceDownAfter: 3
};

// src/sticky.ts
import { z as z54 } from "zod";
var STICKY_LIMITS = {
  maxMessage: 2e3,
  minCap: 1,
  maxCap: 50,
  maxPerGuild: 25
};
var stickyPut = z54.object({
  channelId: snowflake,
  message: plainText(1, STICKY_LIMITS.maxMessage),
  cap: z54.coerce.number().int().min(STICKY_LIMITS.minCap).max(STICKY_LIMITS.maxCap)
});
var stickyChannelParam = z54.object({ channelId: snowflake });
function stickyBlocked(entry, taken) {
  if (entry.channelId === null) return problem("sticky.channel");
  if (taken.includes(entry.channelId)) return problem("sticky.duplicate");
  if (entry.message.trim() === "") return problem("sticky.message");
  return null;
}

// src/support.ts
import { z as z55 } from "zod";
var SUPPORT_LIMITS = {
  questionMin: 3,
  questionMax: 300,
  related: 4,
  articleIdMax: 48,
  titleMax: 80,
  /** Discord allows 4,000 characters across a Components V2 message, and the title and related list need room. */
  bodyMax: 3e3
};
var SUPPORT_TOPICS = [
  "getting-started",
  "dashboard",
  "setup",
  "moderation",
  "community",
  "music",
  "troubleshooting",
  "commands"
];
function isSupportTopic(value) {
  return SUPPORT_TOPICS.includes(value);
}
var SUPPORT_ARTICLE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var supportQuestion = z55.object({ question: plainText(SUPPORT_LIMITS.questionMin, SUPPORT_LIMITS.questionMax) }).strict();
var supportArticleParams = z55.object({
  articleId: z55.string().max(SUPPORT_LIMITS.articleIdMax).regex(SUPPORT_ARTICLE_ID)
});
var SUPPORT_LINK_HOSTS = ["discord.com", "support.discord.com", "discord.gg", "github.com"];
var INTERNAL_PATH = /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?(?:\?[a-z]+=[a-z0-9-]+)?$/;
function linkTarget(href) {
  if (INTERNAL_PATH.test(href)) return { href, external: false };
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const allowed = SUPPORT_LINK_HOSTS.includes(url.hostname);
  if (url.protocol !== "https:" || !allowed || url.username !== "" || url.password !== "") return null;
  return { href: url.toString(), external: true };
}
var INLINE = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
function articleSpans(line) {
  const spans = [];
  let cursor = 0;
  for (const match of line.matchAll(INLINE)) {
    const at = match.index;
    if (at > cursor) spans.push({ kind: "text", text: line.slice(cursor, at) });
    const [, strong, code, label, href] = match;
    if (strong !== void 0) spans.push({ kind: "strong", text: strong });
    else if (code !== void 0) spans.push({ kind: "code", text: code });
    else if (label !== void 0 && href !== void 0) {
      const target = linkTarget(href);
      spans.push(target === null ? { kind: "text", text: label } : { kind: "link", text: label, ...target });
    }
    cursor = at + match[0].length;
  }
  if (cursor < line.length) spans.push({ kind: "text", text: line.slice(cursor) });
  return spans;
}
var BULLET = /^- /;
var NUMBERED = /^\d+\. /;
var QUOTE = /^> ?/;
var HEADING = /^### /;
function kindOf(line) {
  if (line.startsWith("### ")) return "heading";
  if (line.startsWith("- ")) return "bullet";
  if (NUMBERED.test(line)) return "numbered";
  if (QUOTE.test(line)) return "tip";
  return "text";
}
function blockOf({ kind, lines }) {
  switch (kind) {
    case "heading":
      return { kind: "heading", spans: articleSpans(lines.join(" ").replace(HEADING, "")) };
    case "bullet":
    case "numbered": {
      const pattern = kind === "bullet" ? BULLET : NUMBERED;
      return {
        kind: "list",
        ordered: kind === "numbered",
        items: lines.map((line) => articleSpans(line.replace(pattern, "")))
      };
    }
    case "tip":
      return { kind: "tip", spans: articleSpans(lines.map((line) => line.replace(QUOTE, "")).join(" ")) };
    case "text":
      return { kind: "paragraph", spans: articleSpans(lines.join(" ")) };
  }
}
function articleBlocks(markdown) {
  const runs = [];
  let continues = false;
  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    if (line === "") {
      continues = false;
      continue;
    }
    const kind = kindOf(line);
    const last = runs.at(-1);
    if (continues && kind !== "heading" && last?.kind === kind) last.lines.push(line);
    else runs.push({ kind, lines: [line] });
    continues = kind !== "heading";
  }
  return runs.map(blockOf);
}

// src/supportWords.ts
var STOP_WORDS = new Set(
  "a about after again all am an and any are as at be been being but by can could did do does doing done for from get gets got had has have having he her here hers him his how i if in into is it its just me might my no not of off on once only or other our out over please she should so some such than that the their them then there these they this those through to too under until up us very was we were what when where which while who whom why will with would you your yours yourself im ive dont doesnt cant cannot want need way thing things tell know let make also still yet much many really help anything something someone somebody everyone anyone people isnt arent wasnt werent didnt wont wouldnt couldnt shouldnt havent hasnt says said saying".split(" ")
);
var ALSO_MEANS = {
  leveling: ["levelling"],
  levels: ["level"],
  lvl: ["level"],
  lvls: ["level"],
  xp: ["level"],
  exp: ["xp"],
  invite: ["add"],
  install: ["add"],
  website: ["dashboard"],
  site: ["dashboard"],
  web: ["dashboard"],
  perms: ["permission"],
  perm: ["permission"],
  cmd: ["command"],
  cmds: ["command"],
  song: ["music"],
  songs: ["music"],
  track: ["music"],
  tracks: ["music"],
  djs: ["dj"],
  timeout: ["mute"],
  coins: ["money"],
  coin: ["money"],
  cash: ["money"],
  currency: ["money"],
  mod: ["moderator"],
  mods: ["moderator"],
  pfp: ["avatar"],
  bal: ["balance"],
  lb: ["leaderboard"],
  color: ["colour"],
  authorize: ["authorise"],
  greeting: ["welcome"],
  greet: ["welcome"],
  emote: ["emoji"],
  emotes: ["emoji"],
  bday: ["birthday"]
};
var PHRASES = [
  [/\bhow (?:do|does|can) (.+?) work\b/g, "$1 explainer"],
  [/\bwhat (?:can|does) (?:this|the|you|it)(?: bot)? do\b/g, "capabilities"],
  [/\bwho can\b/g, "permission"],
  [/\bdoes (?:it|the bot|that) say\b/g, "says"],
  [/\bturn(?:ing)? (?:it |this |the )?(\w+ )?(?:up|down)\b/g, "$1adjust"],
  [/\b(?:get|put|bring)(?:ting)? (?:the |this |your )?(?:bot|it) (?:in|into|on|onto|to)\b/g, "add bot"],
  [/\b(?:log|sign)(?:ging)? ?in\b/g, "login"],
  [/\b(?:log|sign)(?:ging)? ?out\b/g, "logout"],
  [/\b(?:turn|switch)(?:ing)? off\b/g, "disable"],
  [/\b(?:turn|switch)(?:ing)? on\b/g, "enable"],
  [/\bset(?:ting)? ?up\b/g, "setup"],
  [/\btim(?:e|ing) ?out\b/g, "timeout"],
  [/\bmissing permissions?\b/g, "missingpermission"]
];
var KEEP_WHOLE = /* @__PURE__ */ new Set(["counting"]);
function stem(word) {
  if (KEEP_WHOLE.has(word)) return word;
  let root = word;
  if (root.length >= 3 && root.endsWith("s") && !root.endsWith("ss")) root = root.slice(0, -1);
  if (root.length > 4 && root.endsWith("ie")) root = `${root.slice(0, -2)}y`;
  const suffix = ["ing", "ed"].find((ending) => root.length > ending.length + 2 && root.endsWith(ending));
  if (suffix !== void 0) {
    root = root.slice(0, -suffix.length);
    if (/([bcfgjklmnpqrtvwxz])\1$/.test(root)) root = root.slice(0, -1);
  }
  if (root.length > 3 && root.endsWith("e")) root = root.slice(0, -1);
  return root;
}
function wordsOf(text, ignore = []) {
  const phrased = PHRASES.reduce(
    (current, [pattern, replacement]) => current.replace(pattern, replacement),
    text.normalize("NFKD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase().replace(/['’]/g, "")
  );
  return phrased.split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 1 && !/^\d+$/.test(word) && !STOP_WORDS.has(word) && !ignore.includes(word));
}
function tokenise(text, ignore = []) {
  return wordsOf(text, ignore).map(stem);
}
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before = [];
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let best = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(
        (previous[j] ?? Infinity) + 1,
        (current[j - 1] ?? Infinity) + 1,
        (previous[j - 1] ?? Infinity) + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, (before[j - 2] ?? Infinity) + 1);
      }
      current[j] = value;
      best = Math.min(best, value);
    }
    if (best > max) return max + 1;
    before = previous;
    previous = current;
  }
  return previous[b.length] ?? max + 1;
}

// src/supportSearch.ts
var FIELD_WEIGHTS = { title: 3, questions: 3, keywords: 2, body: 1 };
var K1 = 1.2;
var B = 0.75;
var ARTICLE_BOOST = 1.3;
var PAIR_WEIGHT = 0.6;
var CORRECTED_WEIGHT = 0.8;
var CORRECTED_CREDIT = 0.5;
var COMPLETED_WEIGHT = 0.85;
var MAX_COMPLETIONS = 8;
function pairsOf(tokens) {
  return tokens.slice(1).map((token, index) => `${tokens[index] ?? ""}_${token}`);
}
var SupportSearch = class {
  #documents;
  #frequency = /* @__PURE__ */ new Map();
  #vocabulary;
  #corrections = /* @__PURE__ */ new Map();
  #averageLength;
  #ignore;
  /** `ignore` is the bot's own name, which every question about it may use and no article can be told apart by. */
  constructor(entries, { ignore = [] } = {}) {
    this.#ignore = ignore;
    this.#documents = entries.map((entry) => {
      const counts = /* @__PURE__ */ new Map();
      let length = 0;
      const add = (text, weight) => {
        const tokens = tokenise(text, ignore);
        for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + weight);
        for (const pair of pairsOf(tokens)) counts.set(pair, (counts.get(pair) ?? 0) + weight);
        length += tokens.length * weight;
      };
      add(entry.title, FIELD_WEIGHTS.title);
      for (const question of entry.questions) add(question, FIELD_WEIGHTS.questions);
      add(entry.keywords.join(", "), FIELD_WEIGHTS.keywords);
      add(entry.body ?? "", FIELD_WEIGHTS.body);
      return { entry, counts, length };
    });
    for (const document of this.#documents) {
      for (const token of document.counts.keys()) this.#frequency.set(token, (this.#frequency.get(token) ?? 0) + 1);
    }
    this.#vocabulary = [...this.#frequency.entries()].filter(([token]) => !token.includes("_")).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0])).map(([token]) => token);
    const total = this.#documents.reduce((sum, document) => sum + document.length, 0);
    this.#averageLength = this.#documents.length === 0 ? 1 : total / this.#documents.length;
  }
  idf(token) {
    const count = this.#documents.length;
    const holding = this.#frequency.get(token) ?? 0;
    return Math.log(1 + (count - holding + 0.5) / (holding + 0.5));
  }
  correct(term) {
    if (term.length < 4 || this.#frequency.has(term)) return this.#frequency.has(term) ? term : null;
    const cached = this.#corrections.get(term);
    if (cached !== void 0) return cached;
    const max = term.length >= 7 ? 2 : 1;
    let best = null;
    let bestDistance = max + 1;
    for (const candidate of this.#vocabulary) {
      const distance = editDistance(term, candidate, Math.min(max, bestDistance - 1));
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
    this.#corrections.set(term, best);
    return best;
  }
  /**
   * `partial` reads the last word as still being typed, so "tick" finds tickets; every other word is completed only
   * by correcting a typo.
   */
  search(question, { partial = false } = {}) {
    const words = wordsOf(question, this.#ignore);
    const typing = partial && !/[\s.?!]$/.test(question);
    const slots = words.map((word, index) => this.#slot(word, typing && index === words.length - 1));
    const weight = slots.reduce((sum, slot) => sum + slot.importance, 0);
    if (weight === 0) return [];
    const pairs = pairsOf(slots.map((slot) => slot.options[0]?.term ?? ""));
    return this.#documents.map((document) => {
      let score = 0;
      let matched = 0;
      for (const slot of slots) {
        let best = 0;
        let bestCredit = 0;
        for (const option of slot.options) {
          const value = option.weight * this.#bm25(document, option.term);
          if (value > best) {
            best = value;
            bestCredit = option.credit;
          }
        }
        score += best;
        if (best > 0) matched += slot.importance * bestCredit;
      }
      for (const pair of pairs) score += PAIR_WEIGHT * this.#bm25(document, pair);
      const boost = document.entry.kind === "article" ? ARTICLE_BOOST : 1;
      return { entry: document.entry, score: score * boost, coverage: Math.min(1, matched / weight) };
    }).filter((hit) => hit.score > 0).sort((left, right) => right.score - left.score);
  }
  #slot(word, typing) {
    const alternatives = [...new Set([word, ...ALSO_MEANS[word] ?? []].map(stem))];
    const [head = ""] = alternatives;
    const options = alternatives.filter((term) => this.#frequency.has(term)).map((term) => ({ term, weight: 1, credit: 1 }));
    if (typing) {
      for (const term of this.#vocabulary) {
        if (options.length >= MAX_COMPLETIONS) break;
        const completes = term.length > head.length && term.startsWith(head);
        const shortened = head.length > term.length && term.length >= 4 && head.startsWith(term);
        if ((completes || shortened) && !options.some((option) => option.term === term)) {
          options.push({ term, weight: COMPLETED_WEIGHT, credit: COMPLETED_WEIGHT });
        }
      }
    }
    if (options.length === 0) {
      const corrected = this.correct(head);
      if (corrected !== null) options.push({ term: corrected, weight: CORRECTED_WEIGHT, credit: CORRECTED_CREDIT });
    }
    const importance = options.length === 0 ? this.idf(head) : Math.max(...options.map((option) => this.idf(option.term)));
    return { options, importance };
  }
  #bm25(document, term) {
    const frequency = document.counts.get(term) ?? 0;
    if (frequency === 0) return 0;
    const norm = K1 * (1 - B + B * document.length / this.#averageLength);
    return this.idf(term) * (frequency * (K1 + 1)) / (frequency + norm);
  }
};
var CONFIDENT = { score: 1, coverage: 0.42 };
var RELATED = { score: 2, coverage: 0.25 };
var SUGGESTED = { score: 0.5, coverage: 0.3 };
function isConfident(hit) {
  return hit !== void 0 && hit.score >= CONFIDENT.score && hit.coverage >= CONFIDENT.coverage;
}
function isRelated(hit) {
  return hit.score >= RELATED.score && hit.coverage >= RELATED.coverage;
}
function isSuggested(hit) {
  return hit.score >= SUGGESTED.score && hit.coverage >= SUGGESTED.coverage;
}

// src/testPost.ts
import { z as z56 } from "zod";
var TEST_POST_LIMITS = {
  /** Per person per server; a direct message is cheap to send and easy to flood somebody's inbox with. */
  perMinute: 3,
  /** Discord's own cap on a message's text. */
  maxMessage: 2e3
};
var testPostBody = z56.discriminatedUnion("kind", [
  z56.object({
    kind: z56.literal("greeting"),
    message: plainText(1, WELCOME_LIMITS.maxMessage),
    style: z56.enum(WELCOME_STYLES)
  }),
  z56.object({
    kind: z56.literal("goodbye"),
    message: plainText(1, WELCOME_LIMITS.maxMessage),
    style: z56.enum(["text", "embed"])
  }),
  z56.object({ kind: z56.literal("birthday"), message: plainText(1, BIRTHDAY_LIMITS.maxMessage) }),
  // The form's own fields, without the channel and the ping: a direct message pings nobody.
  announcementBody.pick({ style: true, title: true, message: true, colour: true }).extend({
    kind: z56.literal("announcement")
  }),
  z56.object({ kind: z56.literal("plain"), message: plainText(1, TEST_POST_LIMITS.maxMessage) })
]);

// src/tickets.ts
import { z as z57 } from "zod";
var TICKET_LIMITS = { maxDescription: 1e3, maxButtonLabel: 40 };
var snowflake2 = z57.string().regex(/^\d{17,20}$/, "is not an ID");
var ticketPatch = z57.object({
  panelChannelId: snowflake2,
  categoryId: snowflake2,
  transcriptChannelId: snowflake2,
  staffRoleId: snowflake2,
  description: plainText(1, TICKET_LIMITS.maxDescription),
  buttonLabel: plainLine(1, TICKET_LIMITS.maxButtonLabel),
  /** Posting is its own decision: choosing a channel must not drop a panel into it. */
  publish: z57.boolean()
}).partial();
function ticketMissing(draft) {
  return [
    draft.panelChannelId === null ? problem("ticket.panelChannel") : null,
    draft.categoryId === null ? problem("ticket.category") : null,
    draft.transcriptChannelId === null ? problem("ticket.transcriptChannel") : null,
    draft.staffRoleId === null ? problem("ticket.staffRole") : null
  ].filter((missing) => missing !== null);
}
function ticketBlocked(draft) {
  return ticketMissing(draft)[0] ?? null;
}
var openTicketParams = z57.object({
  guildId: z57.string().regex(/^\d{17,20}$/, "must be a Discord ID"),
  channelId: z57.string().regex(/^\d{17,20}$/, "must be a Discord ID")
});

// src/tuning.ts
import { z as z58 } from "zod";
var TUNING_RATES = [25, 50, 75, 100, 125, 150, 200, 300];
var XP_COOLDOWN_SECONDS = [15, 30, 60, 120, 300];
var TUNING_LIMITS = { maxStartingWallet: 1e5 };
var DEFAULT_TUNING = {
  payRate: 100,
  startingWallet: 500,
  robbing: true,
  xpRate: 100,
  xpCooldownSeconds: 60
};
var rate = z58.union(TUNING_RATES.map((value) => z58.literal(value)));
var cooldown = z58.union(XP_COOLDOWN_SECONDS.map((value) => z58.literal(value)));
var tuningPatch = z58.object({
  payRate: rate.optional(),
  startingWallet: z58.number().int().min(0).max(TUNING_LIMITS.maxStartingWallet).optional(),
  robbing: z58.boolean().optional(),
  xpRate: rate.optional(),
  xpCooldownSeconds: cooldown.optional()
}).refine((patch) => Object.values(patch).some((value) => value !== void 0), "nothing to change");
function tuningOf(stored) {
  const pick = (list, value, fallback) => list.find((choice) => choice === value) ?? fallback;
  const wallet = stored?.startingWallet;
  return {
    payRate: pick(TUNING_RATES, stored?.payRate, DEFAULT_TUNING.payRate),
    startingWallet: typeof wallet === "number" && Number.isInteger(wallet) && wallet >= 0 && wallet <= TUNING_LIMITS.maxStartingWallet ? wallet : DEFAULT_TUNING.startingWallet,
    robbing: typeof stored?.robbing === "boolean" ? stored.robbing : DEFAULT_TUNING.robbing,
    xpRate: pick(TUNING_RATES, stored?.xpRate, DEFAULT_TUNING.xpRate),
    xpCooldownSeconds: pick(XP_COOLDOWN_SECONDS, stored?.xpCooldownSeconds, DEFAULT_TUNING.xpCooldownSeconds)
  };
}
function atRate(amount2, rate2) {
  if (amount2 <= 0) return amount2;
  return Math.max(1, Math.round(amount2 * rate2 / 100));
}

// src/week.ts
var WEEK_LIMITS = {
  days: 7,
  /** A daily post is listed once per day, so a week holds at most this many of any one post. */
  perSchedule: 7
};
export {
  ACCESS_AREAS,
  ACCESS_LIMITS,
  ACCOUNT_LIMITS,
  ALWAYS_ENABLED,
  ANALYTICS_PROBLEMS,
  ANALYTICS_WINDOWS,
  ANNOUNCEMENT_LIMITS,
  ANNOUNCEMENT_MENTIONS,
  ANNOUNCEMENT_STYLES,
  APPEAL_LIMITS,
  APPEAL_STATUSES,
  AUDIT_EVENTS,
  AUDIT_EVENT_GROUP,
  AUDIT_GROUPS,
  AUDIT_LOG_CHANNEL_NAME,
  AUTOMATIC_ACTIONS,
  AUTOMOD_LIMITS,
  AUTOMOD_PRESETS,
  AUTO_RESPONDER_LIMITS,
  AUTO_RESPONDER_MATCHES,
  BACKUP_LIMITS,
  BACKUP_SECTIONS,
  BAN_LIMITS,
  BIRTHDAY_LIMITS,
  BIRTHDAY_PLACEHOLDERS,
  BLACKLIST_LIMITS,
  BOARD_PAGE_SIZE,
  BOARD_SCOPES,
  BOT_FEATURES,
  BOT_FEATURE_KEYS,
  BOT_IDENTITY_LIMITS,
  BYPASS_LABELS,
  BYPASS_PERMISSIONS,
  CASE_ACTIONS,
  CASE_LIMITS,
  CASINO_GAMES,
  CASINO_LIMITS,
  CHANGE_LIMITS,
  CHANGE_SOURCES,
  CHANGE_WAYS,
  CHANGE_WAY_HEADER,
  CHANGE_WINDOWS,
  CHANNEL_TOOL_LIMITS,
  COMMAND_NAME,
  DEFAULT_BIRTHDAY_MESSAGE,
  DEFAULT_BOT_NAME,
  DEFAULT_BYPASS,
  DEFAULT_GOODBYE_MESSAGE,
  DEFAULT_MUSIC_SOURCES,
  DEFAULT_PREFIX,
  DEFAULT_RAID,
  DEFAULT_TUNING,
  DEFAULT_WELCOME_MESSAGE,
  DELETED_USER_ID,
  DELETED_USER_NAME,
  DIRECTORY_JOINED,
  DIRECTORY_KINDS,
  DIRECTORY_LIMITS,
  EMBED_COLOURS,
  FEATURE_PLACES,
  FUNNEL_LIMITS,
  FUNNEL_WINDOWS,
  GIVEAWAY_LIMITS,
  GIVEAWAY_POST,
  GOODBYE_STYLES,
  IDEA_LIMITS,
  IDEA_STATUSES,
  INBOX_LIMITS,
  INSIGHTS_LIMITS,
  INSIGHT_WINDOWS,
  INVITE_LIMITS,
  INVITE_PERMISSIONS,
  JOINED_WITHIN_MS,
  LATENCY_BUCKETS,
  LEVEL_LIMITS,
  LOG_LEVELS,
  LOG_LEVEL_RANK,
  LOG_LIMITS,
  LOTTERY_FREQUENCIES,
  LOTTERY_LIMITS,
  MARKUP_REFUSAL,
  MEMBER_ACTION_LIMITS,
  MEMBER_BOARDS,
  MEMBER_LIMITS,
  MEMBER_TIERS,
  MEMBER_TIMEOUT_MINUTES,
  MODMAIL_LIMITS,
  MODMAIL_NOTE_PREFIX,
  MONEY_PURSES,
  MONEY_SORTS,
  MONEY_SORT_LABELS,
  MONTHS,
  MUSIC_LIMITS,
  MUSIC_REASONS,
  MUSIC_SOURCE_CHOICES,
  NICKNAME_MAX,
  NONE_OFF,
  NOTICE_LIMITS,
  NOTICE_TONES,
  OWNER_GUILD_FILTERS,
  OWNER_GUILD_SORTS,
  PROBLEM_CODES,
  PROFILE_LIMITS,
  RAID_LIMITS,
  READER_PERMISSIONS,
  REFUSAL_REASONS,
  REMINDER_RULES,
  RESTORABLE,
  RETENTION_INTERVALS,
  ROLE_MENU_LIMITS,
  ROLE_MENU_MODES,
  RUN_FILTERS,
  RUN_LIMITS,
  RUN_OUTCOMES,
  SCHEDULE_LIMITS,
  SCHEDULE_REPEATS,
  SCREEN_ROUTES,
  SETTINGS_LIMITS,
  SHOP_ROLE_LIMITS,
  SHUTDOWN_PHRASE,
  SITE_LIMITS,
  SLOWMODE_SECONDS,
  STARBOARD_EMOJI,
  STARBOARD_LIMITS,
  STATUS_LEVELS,
  STATUS_LIMITS,
  STICKY_LIMITS,
  SUPPORT_ARTICLE_ID,
  SUPPORT_LIMITS,
  SUPPORT_TOPICS,
  SUPPORT_WAYS,
  SupportSearch,
  TEMP_VOICE_LIMITS,
  TEMP_VOICE_LOBBY_NAME,
  TEST_POST_LIMITS,
  TICKET_LIMITS,
  TOP_RUNNER_WINDOWS,
  TREASURE_DEFAULTS,
  TREASURE_LIMITS,
  TUNING_LIMITS,
  TUNING_RATES,
  VERIFY_LIMITS,
  WARNING_LIMITS,
  WARN_EXPIRY_DAYS,
  WARN_LIMITS,
  WARN_STEP_CHOICES,
  WATCHED_PERMISSIONS,
  WEEK_LIMITS,
  WELCOME_LIMITS,
  WELCOME_PLACEHOLDERS,
  WELCOME_STYLES,
  XP_COOLDOWN_SECONDS,
  accessAreasBody,
  accessGrantBody,
  accountAgeMinutes,
  accountHistoryQuery,
  analyticsQuery,
  analyticsZoneQuery,
  announcementBody,
  antiLinkPatch,
  appealAgainAt,
  appealBody,
  appealDecision,
  appealListQuery,
  appealParams,
  appealServerParams,
  appealSettingsPatch,
  articleBlocks,
  articleSpans,
  atRate,
  auditEventsIn,
  auditLogChanged,
  auditLogPutSchema,
  autoResponderBlocked,
  autoResponderInput,
  autoResponderParams,
  autoRolePut,
  automodBlocked,
  automodCreate,
  automodPatch,
  automodRuleParam,
  availabilityOf,
  averagePerDay,
  backupDocument,
  banBody,
  banQuery,
  birthdayFrom,
  birthdayPatch,
  birthdayText,
  blacklistAdd,
  blacklistUserParam,
  boardPages,
  boardQuery,
  boostsSchema,
  botIdentityPatch,
  botStatsPost,
  buildBackup,
  bulkBanBody,
  bulkConfirmed,
  bulkKickBody,
  bulkRolesBody,
  bulkTimeoutBody,
  busiestHour,
  casePatch,
  caseQuery,
  casinoPatch,
  casinoProblem,
  changeMatches,
  changesQuery,
  channelToolParams,
  channelToolPatch,
  collapseEnabled,
  commandIsOff,
  commandName2 as commandName,
  commandNameParam,
  commandParam,
  commandRunRequest,
  commandTogglePut,
  confirmsName,
  contactHref,
  containsMarkup,
  cooldownOf,
  countSubcommands,
  countingPatch,
  countsSince,
  directoryQuery,
  discordTokens,
  editDistance,
  eraseAccountSchema,
  errorRate,
  expiryOf,
  fillTemplate,
  funnelQuery,
  gatewayAction,
  githubFileUrl,
  giveawayParams,
  giveawayProblem,
  giveawayStart,
  goodbyePatch,
  guildIdParam,
  idFromQuery,
  ideaDecision,
  ideaListQuery,
  ideaParams,
  ideaSettingsPatch,
  ignoresSchema,
  inboxCount,
  insightsQuery,
  inviteSettingsPatch,
  inviteUrl,
  isAccessArea,
  isAlwaysEnabled,
  isAuditEvent,
  isBirthday,
  isBotFeature,
  isBypassPermission,
  isCasinoGame,
  isConfident,
  isRelated,
  isScheduled,
  isScreenRoute,
  isSuggested,
  isSupportTopic,
  isWelcomeStyle,
  kickBody,
  latencyBucketEnd,
  leaveGuildRequest,
  levelBody,
  levelRewardSchema,
  levellingPatchSchema,
  linkTarget,
  liveNotices,
  logQuery,
  logRunParams,
  logRunsQuery,
  lotteryBlocked,
  lotteryPatch,
  matchesSearch,
  memberParams,
  memberRolesBody,
  memberSearchQuery,
  messageChunks,
  modmailParams,
  modmailSettingsPatch,
  moneyBody,
  moneyProblem,
  musicPatch,
  musicSourcesPatch,
  nicknameBody,
  nicknamePatch,
  noticeInput,
  noticeParams,
  noticePatch,
  noticeTimingBlocked,
  openTicketParams,
  overviewIsOff,
  ownerGuildQuery,
  ownerOf,
  pageOfRank,
  pagination,
  partIsOff,
  pathUnder,
  placeKind,
  plainLine,
  plainText,
  planBackup,
  prefixPatch,
  prefixText,
  problem,
  profileBody,
  programReport,
  raidHasWork,
  raidPatch,
  readBackupFile,
  reminderEditBody,
  reminderParams,
  reminderRouteSchema,
  reminderTimeProblem,
  repositoryCoordinates,
  resolveBotName,
  resolveEnabled,
  restorableFields,
  restoreOf,
  retentionQuery,
  returnTo,
  rewardsSchema,
  roleMenuBlocked,
  roleMenuBody,
  roleMenuParams,
  routeIsOff,
  runsAsProgram,
  runsBody,
  sameValue,
  sanitiseLine,
  sanitiseText,
  scheduleBlocked,
  scheduleContentBlocked,
  scheduleTimeBlocked,
  scheduledMessageInput,
  scheduledMessageParams,
  screenIsOff,
  screenView,
  sessionParams,
  setupStepParams,
  shopRoleBody,
  shopRoleParams,
  shutdownRequest,
  snowflake,
  sourceFileQuery,
  starboardPatch,
  stem,
  stepFor,
  stepFromValue,
  stepValue,
  stickyBlocked,
  stickyChannelParam,
  stickyPut,
  stillAsLeft,
  storedStep,
  supportArticleParams,
  supportQuestion,
  switchedOff,
  tempChannelName,
  tempVoicePatch,
  testPostBody,
  ticketBlocked,
  ticketMissing,
  ticketPatch,
  timeoutBody,
  toggleName,
  topRunnersQuery,
  treasurePatch,
  treasureProblem,
  triggerKey,
  tuningOf,
  tuningPatch,
  unbanBody,
  unreadNotices,
  usedInvite,
  verificationBlocked,
  verificationPatchSchema,
  voiceStatsPatch,
  warnLadderPut,
  warnStep,
  warningAdd,
  warningBody,
  warningExpired,
  warningMatches,
  warningParams,
  warningProblem,
  warningsQuery,
  welcomePatchSchema,
  withoutDiscordTokens,
  xpBoostSchema
};
//# sourceMappingURL=index.mjs.map