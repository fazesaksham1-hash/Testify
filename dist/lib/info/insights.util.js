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
var insights_util_exports = {};
__export(insights_util_exports, {
  countMove: () => countMove,
  fillDays: () => fillDays,
  flushActivity: () => flushActivity,
  readInsights: () => readInsights
});
module.exports = __toCommonJS(insights_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_insightsRepository = require("../../database/repositories/insightsRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_activity = require("./activity.util.js");
var import_memberCount = require("./memberCount.util.js");
async function flushActivity(logger) {
  const batch = import_activity.activity.drain();
  if (batch.servers.length === 0) return;
  try {
    await (0, import_insightsRepository.saveActivity)(batch);
  } catch (error) {
    import_activity.activity.restore(batch);
    logger.warn({ err: (0, import_errors.toError)(error) }, "[INSIGHTS] Could not save activity counts. They will be retried.");
  }
}
function countMove(client, member, kind) {
  (0, import_insightsRepository.recordMove)({ guildId: member.guild.id, userId: member.id, username: member.user.username, kind }).catch(
    (error) => {
      client.logger.debug({ err: (0, import_errors.toError)(error) }, "[INSIGHTS] Could not record a member joining or leaving");
    }
  );
}
const VERIFICATION = {
  [import_discord.GuildVerificationLevel.None]: "none",
  [import_discord.GuildVerificationLevel.Low]: "low",
  [import_discord.GuildVerificationLevel.Medium]: "medium",
  [import_discord.GuildVerificationLevel.High]: "high",
  [import_discord.GuildVerificationLevel.VeryHigh]: "highest"
};
async function serverFacts(guild) {
  const counts = await (0, import_memberCount.readMemberCounts)(guild);
  const channels = [...guild.channels.cache.values()];
  const count = (...types) => channels.filter((channel) => types.includes(channel.type)).length;
  return {
    createdAt: guild.createdAt.toISOString(),
    ownerId: guild.ownerId,
    ownerName: guild.members.cache.get(guild.ownerId)?.user.username ?? null,
    members: counts.total,
    people: counts.people,
    bots: counts.bots,
    textChannels: count(import_discord.ChannelType.GuildText, import_discord.ChannelType.GuildAnnouncement, import_discord.ChannelType.GuildForum),
    voiceChannels: count(import_discord.ChannelType.GuildVoice, import_discord.ChannelType.GuildStageVoice),
    categories: count(import_discord.ChannelType.GuildCategory),
    // Less the @everyone role, which every server has and nobody counts as one of theirs.
    roles: Math.max(0, guild.roles.cache.size - 1),
    emojis: guild.emojis.cache.size,
    stickers: guild.stickers.cache.size,
    boostTier: guild.premiumTier,
    boosts: guild.premiumSubscriptionCount ?? 0,
    verification: VERIFICATION[guild.verificationLevel]
  };
}
function fillDays(rows, days, now) {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  return Array.from({ length: days }, (_, index) => {
    const day = (0, import_insightsRepository.dayKey)(new Date(now.getTime() - (days - 1 - index) * import_constants.DAY_MS));
    const row = byDay.get(day);
    return { day, messages: row?.messages ?? 0, joins: row?.joins ?? 0, leaves: row?.leaves ?? 0 };
  });
}
function hoursOf(rows) {
  const hours = Array.from({ length: 24 }, () => 0);
  for (const row of rows) {
    for (const [hour, count] of Object.entries(row.hours ?? {})) {
      const index = Number(hour);
      if (Number.isInteger(index) && index >= 0 && index < 24) hours[index] = (hours[index] ?? 0) + count;
    }
  }
  return hours;
}
async function readInsights(guild, days, reader, now = /* @__PURE__ */ new Date()) {
  const [server, rows, joins, leaves] = await Promise.all([
    serverFacts(guild),
    (0, import_insightsRepository.readInsightRows)(guild.id, (0, import_insightsRepository.since)(days, now)),
    (0, import_insightsRepository.recentMoves)(guild.id, "join"),
    (0, import_insightsRepository.recentMoves)(guild.id, "leave")
  ]);
  const daily = fillDays(rows.days, days, now);
  const sum = (pick) => daily.reduce((total, day) => total + pick(day), 0);
  const move = (record) => ({
    userId: record.userId,
    name: guild.members.cache.get(record.userId)?.displayName ?? record.username,
    at: record.at.toISOString()
  });
  return {
    days,
    server,
    countingSince: rows.firstDay,
    totals: {
      messages: sum((day) => day.messages),
      activeMembers: rows.activeMembers,
      joins: sum((day) => day.joins),
      leaves: sum((day) => day.leaves)
    },
    daily,
    hours: hoursOf(rows.days),
    topChannels: rows.channels.flatMap((row) => {
      const channel = guild.channels.cache.get(row.channelId);
      if (channel !== void 0 && !(0, import_channels.readerSees)(channel, reader)) return [];
      return [{ channelId: row.channelId, name: channel?.name ?? null, messages: row.messages }];
    }),
    topMembers: rows.members.map((row) => {
      const member = guild.members.cache.get(row.userId);
      return {
        userId: row.userId,
        name: member?.displayName ?? row.userId,
        avatarUrl: member?.displayAvatarURL({ size: 64 }) ?? null,
        messages: row.messages
      };
    }),
    recentJoins: joins.map(move),
    recentLeaves: leaves.map(move)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countMove,
  fillDays,
  flushActivity,
  readInsights
});
//# sourceMappingURL=insights.util.js.map