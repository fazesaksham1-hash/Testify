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
var serverChanges_util_exports = {};
__export(serverChanges_util_exports, {
  dashboardChange: () => dashboardChange,
  discordChange: () => discordChange,
  pageChanges: () => pageChanges,
  readAuditWindow: () => readAuditWindow,
  readServerChanges: () => readServerChanges
});
module.exports = __toCommonJS(serverChanges_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_dashboardAuditRepository = require("../../database/repositories/dashboardAuditRepository.js");
var import_shared = require("@testify/shared");
const DISCORD_CACHE_MS = import_constants.MINUTE_MS;
const PAGE_SIZE = 100;
const KINDS = {
  Guild: "server",
  Channel: "channel",
  StageInstance: "channel",
  Role: "role",
  User: "member",
  Invite: "invite",
  Webhook: "webhook",
  Emoji: "emoji",
  Sticker: "sticker",
  Message: "message",
  Integration: "integration",
  GuildScheduledEvent: "event",
  Thread: "thread",
  AutoModeration: "automod"
};
const SPECIFIC = {
  [import_discord.AuditLogEvent.MemberKick]: "kicked",
  [import_discord.AuditLogEvent.MemberBanAdd]: "banned",
  [import_discord.AuditLogEvent.MemberBanRemove]: "unbanned",
  [import_discord.AuditLogEvent.MemberRoleUpdate]: "rolesChanged",
  [import_discord.AuditLogEvent.MemberMove]: "moved",
  [import_discord.AuditLogEvent.MemberDisconnect]: "disconnected",
  [import_discord.AuditLogEvent.MemberPrune]: "pruned",
  [import_discord.AuditLogEvent.MessagePin]: "pinned",
  [import_discord.AuditLogEvent.MessageUnpin]: "unpinned",
  [import_discord.AuditLogEvent.BotAdd]: "botAdded"
};
const GENERIC = { Create: "created", Update: "updated", Delete: "deleted" };
function verbOf(entry) {
  const specific = SPECIFIC[entry.action];
  if (specific !== void 0) return specific;
  const timeout = entry.changes.find((change) => change.key === "communication_disabled_until");
  if (entry.action === import_discord.AuditLogEvent.MemberUpdate && timeout?.new !== void 0) {
    return "timedOut";
  }
  return GENERIC[entry.actionType] ?? "other";
}
function targetName(entry) {
  const target = entry.target;
  if (typeof target === "object" && target !== null) {
    for (const field of ["name", "username", "code"]) {
      const value = target[field];
      if (typeof value === "string" && value !== "") return value;
    }
  }
  const renamed = entry.changes.find((change) => change.key === "name");
  const name = renamed?.new ?? renamed?.old;
  return typeof name === "string" ? name : null;
}
function discordChange(entry) {
  return {
    id: entry.id,
    source: "discord",
    at: new Date(entry.createdTimestamp).toISOString(),
    actorId: entry.executorId,
    actorTag: entry.executor?.username ?? entry.executorId ?? "Discord",
    kind: KINDS[entry.targetType] ?? "other",
    verb: verbOf(entry),
    summary: null,
    target: targetName(entry),
    reason: entry.reason,
    restore: null
  };
}
function dashboardChange(record) {
  return {
    id: record._id?.toString() ?? `${record.at.toISOString()}-${record.action}`,
    source: record.source === "command" ? "command" : "dashboard",
    at: record.at.toISOString(),
    actorId: record.actorId,
    actorTag: record.actorTag,
    kind: "settings",
    verb: "updated",
    summary: record.summary,
    target: null,
    reason: null,
    restore: (0, import_shared.restoreOf)(record.action, record.before, record.after)
  };
}
async function readAuditWindow(read, since) {
  const changes = [];
  let before;
  while (changes.length < import_shared.CHANGE_LIMITS.maxDiscordEntries) {
    const entries = await read(before);
    for (const entry of entries) {
      if (entry.createdTimestamp < since) return { changes, truncated: false };
      changes.push(discordChange(entry));
    }
    if (entries.length < PAGE_SIZE) return { changes, truncated: false };
    before = entries.at(-1)?.id;
  }
  return { changes, truncated: true };
}
const discordCache = /* @__PURE__ */ new Map();
async function discordChanges(guild, now) {
  if (guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.ViewAuditLog) !== true) {
    return { changes: [], readable: false, truncated: false };
  }
  const cached = discordCache.get(guild.id);
  if (cached !== void 0 && now - cached.at < DISCORD_CACHE_MS) return cached.read;
  const window = await readAuditWindow(
    async (before) => {
      const logs = await guild.fetchAuditLogs({ limit: PAGE_SIZE, ...before === void 0 ? {} : { before } });
      return [...logs.entries.values()];
    },
    now - import_shared.CHANGE_LIMITS.maxDays * import_constants.DAY_MS
  );
  const read = { ...window, readable: true };
  discordCache.set(guild.id, { at: now, read });
  if (discordCache.size > 500) discordCache.delete(discordCache.keys().next().value ?? guild.id);
  return read;
}
function pageChanges(all, query, now) {
  const since = now - query.days * import_constants.DAY_MS;
  const matching = all.filter((change) => Date.parse(change.at) >= since).filter((change) => query.source === "all" || change.source === query.source).filter((change) => query.q === void 0 || (0, import_shared.changeMatches)(change, query.q)).sort((a, b) => b.at.localeCompare(a.at));
  const perPage = import_shared.CHANGE_LIMITS.perPage;
  const pages = Math.max(1, Math.ceil(matching.length / perPage));
  const page = Math.min(query.page, pages);
  return { items: matching.slice((page - 1) * perPage, page * perPage), total: matching.length, page, perPage };
}
const UNREAD = { changes: [], readable: true, truncated: false };
async function readServerChanges(guild, query, reader, now = Date.now()) {
  const since = new Date(now - import_shared.CHANGE_LIMITS.maxDays * import_constants.DAY_MS);
  const botOnly = query.source === "dashboard" || query.source === "command";
  const askDiscord = !botOnly && reader.auditLog;
  const [records, discord] = await Promise.all([
    query.source === "discord" ? Promise.resolve([]) : (0, import_dashboardAuditRepository.auditsSince)(guild.id, since, void 0, reader),
    askDiscord ? discordChanges(guild, now) : Promise.resolve(UNREAD)
  ]);
  return {
    ...pageChanges([...records.map(dashboardChange), ...discord.changes], query, now),
    discordReadable: discord.readable,
    discordWithheld: !botOnly && !reader.auditLog,
    moderationWithheld: query.source !== "discord" && !reader.moderation,
    truncated: discord.truncated
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dashboardChange,
  discordChange,
  pageChanges,
  readAuditWindow,
  readServerChanges
});
//# sourceMappingURL=serverChanges.util.js.map