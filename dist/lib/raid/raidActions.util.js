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
var raidActions_util_exports = {};
__export(raidActions_util_exports, {
  ageOnDisk: () => ageOnDisk,
  ageWords: () => ageWords,
  applyRaidSettings: () => applyRaidSettings,
  guardJoin: () => guardJoin,
  holdNewAccount: () => holdNewAccount,
  normaliseRaid: () => normaliseRaid,
  overviewOf: () => overviewOf,
  readRaidOverview: () => readRaidOverview,
  spikePost: () => spikePost
});
module.exports = __toCommonJS(raidActions_util_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_errors = require("../../core/errors.js");
var import_raidRepository = require("../../database/repositories/raidRepository.js");
var import_shardlens = require("../bot/shardlens.util.js");
var import_channels = require("../discord/channels.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_raid = require("./raid.util.js");
var import_roleReach = require("../roles/roleReach.util.js");
var import_shared = require("@testify/shared");
function ageOnDisk(stored) {
  if (stored?.minAccountAgeMinutes !== void 0) return stored.minAccountAgeMinutes;
  if (stored?.minAccountAgeDays !== void 0) return stored.minAccountAgeDays * 1440;
  return import_shared.DEFAULT_RAID.minAccountAgeMinutes;
}
function normaliseRaid(stored) {
  return {
    enabled: stored?.enabled ?? import_shared.DEFAULT_RAID.enabled,
    alertChannelId: stored?.alertChannelId ?? null,
    pingRoleId: stored?.pingRoleId ?? null,
    minAccountAgeMinutes: ageOnDisk(stored),
    spikeJoins: stored?.spikeJoins ?? import_shared.DEFAULT_RAID.spikeJoins,
    spikeMinutes: stored?.spikeMinutes ?? import_shared.DEFAULT_RAID.spikeMinutes
  };
}
function overviewOf(guild, settings) {
  const me = guild.members.me;
  const role = settings.pingRoleId === null ? null : guild.roles.cache.get(settings.pingRoleId);
  return {
    ...settings,
    canSend: settings.alertChannelId !== null && (0, import_channels.canPostIn)(guild, settings.alertChannelId),
    canHold: me?.permissions.has(import_discord.PermissionFlagsBits.ModerateMembers) === true,
    canPing: settings.pingRoleId === null || role?.mentionable === true || me?.permissions.has(import_discord.PermissionFlagsBits.MentionEveryone) === true
  };
}
async function readRaidOverview(guild) {
  return overviewOf(guild, normaliseRaid(await (0, import_raidRepository.getRaidSettings)(guild.id)));
}
async function applyRaidSettings(guild, patch, updatedBy, mentionsEveryRole) {
  const current = normaliseRaid(await (0, import_raidRepository.getRaidSettings)(guild.id));
  const next = {
    enabled: patch.enabled ?? current.enabled,
    alertChannelId: patch.alertChannelId === void 0 ? current.alertChannelId : patch.alertChannelId,
    pingRoleId: patch.pingRoleId === void 0 ? current.pingRoleId : patch.pingRoleId,
    minAccountAgeMinutes: patch.minAccountAgeMinutes ?? current.minAccountAgeMinutes,
    spikeJoins: patch.spikeJoins ?? current.spikeJoins,
    spikeMinutes: patch.spikeMinutes ?? current.spikeMinutes
  };
  if (patch.alertChannelId !== void 0 && patch.alertChannelId !== null && !(0, import_channels.canPostIn)(guild, patch.alertChannelId)) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick one I can send messages to.");
  }
  if (patch.pingRoleId !== void 0 && patch.pingRoleId !== null) {
    if (patch.pingRoleId === guild.id) throw new import_errors.UserFacingError("Pick a staff role rather than @everyone.");
    const role = guild.roles.cache.get(patch.pingRoleId);
    if (role === void 0) throw new import_errors.UserFacingError("That role is not in this server.");
    const problem = patch.pingRoleId === current.pingRoleId ? null : (0, import_roleReach.pingProblem)(role, mentionsEveryRole);
    if (problem !== null) throw new import_errors.UserFacingError(problem);
  }
  if (patch.enabled === true && !(0, import_shared.raidHasWork)(next)) {
    throw new import_errors.UserFacingError("Set a minimum account age or an alert channel before turning raid protection on.");
  }
  await (0, import_raidRepository.saveRaidSettings)(guild.id, { ...next, enabled: next.enabled && (0, import_shared.raidHasWork)(next) }, updatedBy);
  return readRaidOverview(guild);
}
function ageWords(minutes) {
  return minutes < 1 ? "less than a minute" : (0, import_format.formatDurationLong)(minutes * import_constants.MINUTE_MS);
}
function heldNotice(guildName, minAccountAgeMinutes, until) {
  return [
    `**${guildName}** holds back accounts newer than ${ageWords(minAccountAgeMinutes)}, so you can read there but not talk until ${(0, import_format.discordTime)(until)} (${(0, import_format.discordTime)(until, "R")}).`,
    "It lifts on its own, and nothing else is needed. A moderator can lift it sooner."
  ].join("\n");
}
async function holdNewAccount(member, settings, now = Date.now()) {
  if (member.user.bot) return null;
  const until = (0, import_raid.holdUntil)(member.user.createdTimestamp, settings.minAccountAgeMinutes, now);
  if (until === null) return null;
  if (member.guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.ModerateMembers) !== true) {
    return { held: false, reason: "permission" };
  }
  if (!member.moderatable) return { held: false, reason: "outranked" };
  const age = (0, import_shared.accountAgeMinutes)(member.user.createdTimestamp, now);
  const reason = `Raid protection: the account is ${ageWords(age)} old, and this server asks for ${ageWords(settings.minAccountAgeMinutes)}.`;
  const held = await member.timeout(until - now, reason).then(
    () => true,
    () => false
  );
  if (!held) return { held: false, reason: "refused" };
  await member.send(heldNotice(member.guild.name, settings.minAccountAgeMinutes, until)).catch(() => void 0);
  return { held: true, until };
}
const WHY_NOT = {
  permission: "I need the Moderate Members permission to hold anybody back.",
  outranked: "Their highest role is at or above mine, so I cannot time them out.",
  refused: "Discord refused the timeout."
};
function joinLine(join, now) {
  const mark = join.held === true ? " \xB7 **held**" : join.held === false ? " \xB7 too new, not held" : "";
  return `<@${join.userId}> \xB7 ${join.username} \xB7 account ${ageWords((0, import_shared.accountAgeMinutes)(join.createdAt, now))} old${mark}`;
}
function holdPost(member, outcome, now) {
  const age = ageWords((0, import_shared.accountAgeMinutes)(member.user.createdTimestamp, now));
  return {
    embeds: [
      (0, import_embeds.embed)({
        category: "moderation",
        title: outcome.held ? "\u{1F6E1}\uFE0F Held back a new account" : "\u26A0\uFE0F A new account was not held back",
        description: outcome.held ? `${member} (\`${member.id}\`) joined with an account ${age} old, so they cannot talk until ${(0, import_format.discordTime)(outcome.until)} (${(0, import_format.discordTime)(outcome.until, "R")}). Lift it sooner with \`/unmute\`.` : `${member} (\`${member.id}\`) joined with an account ${age} old. ${WHY_NOT[outcome.reason]}`,
        thumbnail: member.user.displayAvatarURL()
      })
    ],
    allowedMentions: { parse: [] }
  };
}
function spikePost(spike, settings, now) {
  const lines = spike.newest.map((join) => joinLine(join, now));
  const more = spike.joins - spike.newest.length;
  if (more > 0) lines.push(`\u2026and ${String(more)} more.`);
  const minutes = spike.minutes === 1 ? "minute" : `${String(spike.minutes)} minutes`;
  const held = spike.held === 0 ? "" : `
${String(spike.held)} of them ${spike.held === 1 ? "was" : "were"} held back as new accounts.`;
  return {
    ...settings.pingRoleId === null ? {} : { content: `<@&${settings.pingRoleId}>` },
    embeds: [
      (0, import_embeds.embed)({
        category: "moderation",
        title: "\u{1F6A8} Joins are spiking",
        description: `**${String(spike.joins)}** members joined in the last ${minutes}.${held}

${lines.join("\n")}`,
        fields: [
          {
            name: "If this is a raid",
            value: "Pause invites or raise the verification level under **Server Settings \u2192 Safety Setup**, or set a minimum account age with `/raid-protection`. Nobody has been kicked or banned."
          }
        ]
      })
    ],
    allowedMentions: settings.pingRoleId === null ? { parse: [] } : { roles: [settings.pingRoleId] }
  };
}
async function postAlert(client, guild, channelId, message) {
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (channel?.isSendable() !== true) return;
  await channel.send(message).catch((error) => {
    client.logger.warn({ err: (0, import_errors.toError)(error), guildId: guild.id }, "[RAID] Could not post a raid alert");
  });
}
async function guardJoin(client, member, watch = import_raid.joinWatch, now = Date.now()) {
  if (member.user.bot) return;
  try {
    const settings = normaliseRaid(await (0, import_raidRepository.getRaidSettings)(member.guild.id));
    if (!settings.enabled) return;
    const outcome = await holdNewAccount(member, settings, now);
    if (outcome?.held === true) (0, import_shardlens.recordAction)(client, "raid_hold", member.guild.id);
    const spike = watch.record(
      member.guild.id,
      {
        userId: member.id,
        username: member.user.username,
        createdAt: member.user.createdTimestamp,
        at: now,
        ...outcome === null ? {} : { held: outcome.held }
      },
      settings
    );
    if (settings.alertChannelId === null) return;
    const message = spike !== null ? spikePost(spike, settings, now) : outcome !== null && !watch.alerting(member.guild.id, now) ? holdPost(member, outcome, now) : null;
    if (message !== null) await postAlert(client, member.guild, settings.alertChannelId, message);
  } catch (error) {
    client.logger.warn({ err: (0, import_errors.toError)(error), guildId: member.guild.id }, "[RAID] Could not check a join");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ageOnDisk,
  ageWords,
  applyRaidSettings,
  guardJoin,
  holdNewAccount,
  normaliseRaid,
  overviewOf,
  readRaidOverview,
  spikePost
});
//# sourceMappingURL=raidActions.util.js.map