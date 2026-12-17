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
var memberDirectory_util_exports = {};
__export(memberDirectory_util_exports, {
  readDirectory: () => readDirectory,
  rowOf: () => rowOf
});
module.exports = __toCommonJS(memberDirectory_util_exports);
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_moderationActions = require("./moderationActions.util.js");
var import_memberRoles = require("../roles/memberRoles.util.js");
var import_shared = require("@testify/shared");
function compareIds(a, b) {
  return a.length - b.length || (a < b ? -1 : a > b ? 1 : 0);
}
const byId = (a, b) => compareIds(a.id, b.id);
function isAfter(id, after) {
  return after === void 0 || compareIds(id, after) > 0;
}
function settled(members) {
  const sorted = [...members].sort(byId);
  return (after) => Promise.resolve({ members: sorted.filter((m) => isAfter(m.id, after)), reached: void 0, done: true });
}
function listing(guild) {
  return async (after) => {
    const page = await guild.members.list({
      limit: import_shared.DIRECTORY_LIMITS.readBatch,
      ...after === void 0 ? {} : { after }
    });
    const members = [...page.values()].sort(byId);
    return { members, reached: members.at(-1)?.id, done: members.length < import_shared.DIRECTORY_LIMITS.readBatch };
  };
}
const BY_ID_CHUNK = 100;
function only(guild, userIds) {
  const sorted = [...userIds].sort(compareIds);
  return async (after) => {
    const chunk = sorted.filter((id) => isAfter(id, after)).slice(0, BY_ID_CHUNK);
    if (chunk.length === 0) return { members: [], reached: after, done: true };
    const found = await guild.members.fetch({ user: chunk });
    return { members: [...found.values()].sort(byId), reached: chunk.at(-1), done: chunk.length < BY_ID_CHUNK };
  };
}
async function sourceFor(guild, query, warned) {
  if (query.q !== void 0) {
    const id = (0, import_shared.idFromQuery)(query.q);
    if (id !== null) {
      const member = await guild.members.fetch(id).catch(() => null);
      return { source: settled(member === null ? [] : [member]), searchCut: false };
    }
    const found = await guild.members.search({ query: query.q, limit: import_shared.DIRECTORY_LIMITS.readBatch });
    return { source: settled([...found.values()]), searchCut: found.size >= import_shared.DIRECTORY_LIMITS.readBatch };
  }
  if (query.warned && warned !== null) return { source: only(guild, [...warned.keys()]), searchCut: false };
  return { source: listing(guild), searchCut: false };
}
function matchesFilters(member, query, warned, now = Date.now()) {
  if (query.kind === "people" && member.user.bot) return false;
  if (query.kind === "bots" && !member.user.bot) return false;
  if (query.roleId !== void 0 && !member.roles.cache.has(query.roleId)) return false;
  if (query.joined !== "any") {
    if (member.joinedTimestamp === null || now - member.joinedTimestamp > import_shared.JOINED_WITHIN_MS[query.joined]) return false;
  }
  if (query.timedOut && timedOutUntil(member, now) === null) return false;
  if (query.warned && (warned?.get(member.id) ?? 0) === 0) return false;
  return true;
}
function timedOutUntil(member, now) {
  const until = member.communicationDisabledUntilTimestamp;
  return until !== null && until > now ? new Date(until).toISOString() : null;
}
async function collect(source, after, keep) {
  const kept = [];
  let cursor = after;
  let scanned = 0;
  for (; ; ) {
    const batch = await source(cursor);
    for (const [index, member] of batch.members.entries()) {
      scanned += 1;
      if (keep(member)) kept.push(member);
      if (kept.length === import_shared.DIRECTORY_LIMITS.pageSize) {
        const more = index < batch.members.length - 1 || !batch.done;
        return { members: kept, next: more ? member.id : null, scanStopped: false };
      }
    }
    if (batch.done) return { members: kept, next: null, scanStopped: false };
    cursor = batch.reached ?? cursor;
    if (scanned >= import_shared.DIRECTORY_LIMITS.maxScan) return { members: kept, next: cursor ?? null, scanStopped: true };
  }
}
function rowOf(member, reader, counts, now = Date.now()) {
  const block = reader.moderator === null ? "notMember" : (0, import_moderationActions.moderationBlock)(reader.moderator, member, reader.botId);
  return {
    userId: member.id,
    displayName: member.displayName,
    username: member.user.username,
    avatarUrl: member.displayAvatarURL({ size: 64 }),
    isBot: member.user.bot,
    joinedAt: member.joinedAt?.toISOString() ?? null,
    timedOutUntil: timedOutUntil(member, now),
    roleIds: [...member.roles.cache.values()].filter((role) => role.id !== member.guild.id).sort((a, b) => b.position - a.position).map((role) => role.id),
    warnings: counts === null ? null : counts.get(member.id) ?? 0,
    block
  };
}
async function readDirectory(guild, query, reader) {
  const counts = reader.can.warn ? await (0, import_moderationRepository.warningCounts)(guild.id) : null;
  const { source, searchCut } = await sourceFor(guild, query, counts);
  const now = Date.now();
  const { members, next, scanStopped } = await collect(
    source,
    query.after,
    (member) => matchesFilters(member, query, counts, now)
  );
  return {
    rows: members.map((member) => rowOf(member, reader, counts, now)),
    next,
    scanStopped,
    searchCut,
    memberCount: guild.memberCount,
    roles: [...guild.roles.cache.values()].filter((role) => role.id !== guild.id).sort((a, b) => b.position - a.position).map((role) => ({ id: role.id, name: role.name, colour: role.hexColor === "#000000" ? null : role.hexColor })),
    grantable: reader.can.roles ? (0, import_memberRoles.grantableRoles)(guild, reader.reach).map((role) => role.id) : [],
    can: reader.can
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  readDirectory,
  rowOf
});
//# sourceMappingURL=memberDirectory.util.js.map