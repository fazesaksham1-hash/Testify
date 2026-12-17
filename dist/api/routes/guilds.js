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
var guilds_exports = {};
__export(guilds_exports, {
  guilds: () => guilds
});
module.exports = __toCommonJS(guilds_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_context = require("../context.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_access = require("./access.js");
var import_announcements = require("./announcements.js");
var import_auditLog = require("./auditLog.js");
var import_automod = require("./automod.js");
var import_autoResponders = require("./autoResponders.js");
var import_bans = require("./bans.js");
var import_birthdays = require("./birthdays.js");
var import_botStats = require("./botStats.js");
var import_cases = require("./cases.js");
var import_casino = require("./casino.js");
var import_channelTools = require("./channelTools.js");
var import_commandToggles = require("./commandToggles.js");
var import_giveaways = require("./giveaways.js");
var import_goodbye = require("./goodbye.js");
var import_guildAppeals = require("./guildAppeals.js");
var import_guildBackup = require("./guildBackup.js");
var import_guildInvites = require("./guildInvites.js");
var import_guildModmail = require("./guildModmail.js");
var import_guildShopRoles = require("./guildShopRoles.js");
var import_guildTuning = require("./guildTuning.js");
var import_ideas = require("./ideas.js");
var import_levelling = require("./levelling.js");
var import_lottery = require("./lottery.js");
var import_memberCount = require("./memberCount.js");
var import_members = require("./members.js");
var import_music = require("./music.js");
var import_raid = require("./raid.js");
var import_roleMenus = require("./roleMenus.js");
var import_scheduledMessages = require("./scheduledMessages.js");
var import_settings = require("./settings.js");
var import_setup = require("./setup.js");
var import_starboard = require("./starboard.js");
var import_sticky = require("./sticky.js");
var import_tempVoice = require("./tempVoice.js");
var import_testPost = require("./testPost.js");
var import_tickets = require("./tickets.js");
var import_treasure = require("./treasure.js");
var import_verification = require("./verification.js");
var import_warnings = require("./warnings.js");
var import_welcome = require("./welcome.js");
var import_validate = require("../validate.js");
var import_dashboardAccessRepository = require("../../database/repositories/dashboardAccessRepository.js");
var import_dashboardAuditRepository = require("../../database/repositories/dashboardAuditRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_info = require("../../lib/info/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_roles = require("../../lib/roles/index.js");
var import_settings2 = require("../../lib/settings/index.js");
var import_shared = require("@testify/shared");
const guilds = new import_hono.Hono();
guilds.use("/:guildId/*", import_session.requireGuild);
guilds.use("/:guildId/*", import_reach.requireReach);
guilds.route("/:guildId/levelling", import_levelling.levelling);
guilds.route("/:guildId/welcome", import_welcome.welcome);
guilds.route("/:guildId/goodbye", import_goodbye.goodbye);
guilds.route("/:guildId/birthdays", import_birthdays.birthdays);
guilds.route("/:guildId/audit-log", import_auditLog.auditLog);
guilds.route("/:guildId/settings", import_settings.settings);
guilds.route("/:guildId/commands", import_commandToggles.guildCommandToggles);
guilds.route("/:guildId/automod", import_automod.automod);
guilds.route("/:guildId/cases", import_cases.cases);
guilds.route("/:guildId/bans", import_bans.bans);
guilds.route("/:guildId/channel-tools", import_channelTools.channelTools);
guilds.route("/:guildId/announcements", import_announcements.announcements);
guilds.route("/:guildId/raid-protection", import_raid.raid);
guilds.route("/:guildId/sticky", import_sticky.sticky);
guilds.route("/:guildId/auto-responders", import_autoResponders.autoResponders);
guilds.route("/:guildId/scheduled-messages", import_scheduledMessages.scheduledMessages);
guilds.route("/:guildId/tickets", import_tickets.tickets);
guilds.route("/:guildId/lottery", import_lottery.lottery);
guilds.route("/:guildId/casino", import_casino.casino);
guilds.route("/:guildId/treasure", import_treasure.treasure);
guilds.route("/:guildId/giveaways", import_giveaways.giveaways);
guilds.route("/:guildId/ideas", import_ideas.ideas);
guilds.route("/:guildId/verification", import_verification.verification);
guilds.route("/:guildId/members", import_members.members);
guilds.route("/:guildId/music", import_music.music);
guilds.route("/:guildId/role-menus", import_roleMenus.roleMenus);
guilds.route("/:guildId/bot-stats", import_botStats.botStats);
guilds.route("/:guildId/member-count", import_memberCount.memberCount);
guilds.route("/:guildId/warnings", import_warnings.warnings);
guilds.route("/:guildId/appeals", import_guildAppeals.guildAppeals);
guilds.route("/:guildId/modmail", import_guildModmail.guildModmail);
guilds.route("/:guildId/invites", import_guildInvites.guildInvites);
guilds.route("/:guildId/tuning", import_guildTuning.guildTuning);
guilds.route("/:guildId/shop-roles", import_guildShopRoles.guildShopRoles);
guilds.route("/:guildId/backup", import_guildBackup.guildBackup);
guilds.route("/:guildId/starboard", import_starboard.starboard);
guilds.route("/:guildId/temp-voice", import_tempVoice.tempVoice);
guilds.route("/:guildId/setup", import_setup.setup);
guilds.route("/:guildId/test-post", import_testPost.testPost);
guilds.route("/:guildId/access", import_access.access);
guilds.get("/:guildId/overview", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const areas = (0, import_context.areasOf)(context);
  const [features, recent] = areas === null ? await Promise.all([(0, import_settings2.featuresOf)(guild), (0, import_dashboardAuditRepository.recentAudits)(guild.id, 8, audienceOf(context))]) : [[], []];
  if (areas !== null) await (0, import_dashboardAccessRepository.markAccessSeen)(guild.id, context.get("session")?.userId ?? "");
  const body = {
    id: guild.id,
    name: guild.name,
    iconUrl: guild.iconURL({ size: 128 }),
    memberCount: guild.memberCount,
    channelCount: guild.channels.cache.size,
    roleCount: guild.roles.cache.size,
    features,
    missingPermissions: (0, import_settings2.missingPermissions)(guild),
    yourPermissions: import_shared.READER_PERMISSIONS.filter((name) => (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits[name])),
    yourAreas: areas === null ? null : [...areas],
    recentChanges: recent.map(toAuditSummary)
  };
  return context.json(body);
});
guilds.get("/:guildId/inbox", async (context) => {
  const body = await (0, import_settings2.readInbox)(context.get("client"), (0, import_context.guildOf)(context));
  return context.json(body);
});
guilds.get("/:guildId/week", async (context) => {
  const body = await (0, import_settings2.readWeek)(context.get("client"), (0, import_context.guildOf)(context));
  return context.json(body);
});
guilds.get("/:guildId/role-uses", async (context) => {
  const body = await (0, import_roles.readRoleUses)((0, import_context.guildOf)(context).id, context.get("client").featuresOff);
  return context.json(body);
});
guilds.get("/:guildId/places", async (context) => {
  const body = { features: await (0, import_settings2.placesOf)((0, import_context.guildOf)(context)) };
  return context.json(body);
});
guilds.get("/:guildId/channels", (context) => {
  const guild = (0, import_context.guildOf)(context);
  const reader = (0, import_context.readerOf)(context);
  const channels = [...guild.channels.cache.values()].filter((channel) => kindOf(channel) !== "other").map((channel) => ({
    id: channel.id,
    name: (0, import_discord2.readerSees)(channel, reader) ? channel.name : null,
    kind: kindOf(channel),
    position: "position" in channel ? channel.position : 0,
    parentId: channel.parentId,
    canSend: (0, import_discord2.canPostInChannel)(guild, channel)
  })).sort((a, b) => a.position - b.position || (a.name ?? "").localeCompare(b.name ?? ""));
  return context.json(channels);
});
guilds.get("/:guildId/roles", (context) => {
  const guild = (0, import_context.guildOf)(context);
  const highest = guild.members.me?.roles.highest.position ?? 0;
  const roles = [...guild.roles.cache.values()].filter((role) => role.id !== guild.id).map((role) => ({
    id: role.id,
    name: role.name,
    colour: colourOf(role),
    position: role.position,
    managed: role.managed,
    assignableByBot: !role.managed && role.position < highest,
    powerful: (0, import_roles.isPowerful)(role)
  })).sort((a, b) => b.position - a.position);
  return context.json(roles);
});
guilds.get("/:guildId/audit", async (context) => {
  const { guildId } = (0, import_validate.parseParams)(context, import_shared.guildIdParam);
  const { page, perPage } = (0, import_validate.parseQuery)(context, import_shared.pagination);
  const audience = audienceOf(context);
  const [rows, total] = await Promise.all([
    (0, import_dashboardAuditRepository.auditPage)(guildId, page, perPage, audience),
    (0, import_dashboardAuditRepository.countAudits)(guildId, audience)
  ]);
  const body = { items: rows.map(toAuditSummary), total, page, perPage };
  return context.json(body);
});
guilds.get("/:guildId/changes", async (context) => {
  const query = (0, import_validate.parseQuery)(context, import_shared.changesQuery);
  const changes = await (0, import_moderation.readServerChanges)((0, import_context.guildOf)(context), query, {
    ...audienceOf(context),
    auditLog: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ViewAuditLog)
  });
  const off = context.get("client").featuresOff;
  const items = changes.items.map(
    (change) => change.restore !== null && (0, import_shared.routeIsOff)(off, `/guilds/:guildId${import_shared.RESTORABLE[change.restore.action].path}`) !== null ? { ...change, restore: null } : change
  );
  return context.json({ ...changes, items });
});
guilds.get("/:guildId/insights", async (context) => {
  const { days } = (0, import_validate.parseQuery)(context, import_shared.insightsQuery);
  return context.json(await (0, import_info.readInsights)((0, import_context.guildOf)(context), days, (0, import_context.readerOf)(context)));
});
function audienceOf(context) {
  return { moderation: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ModerateMembers) };
}
function toAuditSummary(record) {
  return { actorTag: record.actorTag, action: record.action, summary: record.summary, at: record.at.toISOString() };
}
const KINDS = /* @__PURE__ */ new Map([
  [import_discord.ChannelType.GuildText, "text"],
  [import_discord.ChannelType.GuildAnnouncement, "announcement"],
  [import_discord.ChannelType.GuildVoice, "voice"],
  [import_discord.ChannelType.GuildStageVoice, "voice"],
  [import_discord.ChannelType.GuildCategory, "category"]
]);
function kindOf(channel) {
  return KINDS.get(channel.type) ?? "other";
}
function colourOf(role) {
  const { primaryColor } = role.colors;
  return primaryColor === 0 ? null : `#${primaryColor.toString(16).padStart(6, "0")}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  guilds
});
//# sourceMappingURL=guilds.js.map