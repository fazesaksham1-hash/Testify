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
var inviteTracker_util_exports = {};
__export(inviteTracker_util_exports, {
  canReadInvites: () => canReadInvites,
  clearInviteSnapshots: () => clearInviteSnapshots,
  forgetInvite: () => forgetInvite,
  primeInvites: () => primeInvites,
  rememberInvite: () => rememberInvite,
  trackJoin: () => trackJoin,
  trackLeave: () => trackLeave
});
module.exports = __toCommonJS(inviteTracker_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_inviteRepository = require("../../database/repositories/inviteRepository.js");
var import_format = require("../format/format.util.js");
var import_shared = require("@testify/shared");
const seen = /* @__PURE__ */ new Map();
const queues = /* @__PURE__ */ new Map();
function inOrder(guildId, work) {
  const next = (queues.get(guildId) ?? Promise.resolve()).then(work, work);
  queues.set(guildId, next);
  return next.finally(() => {
    if (queues.get(guildId) === next) queues.delete(guildId);
  });
}
function canReadInvites(guild) {
  return guild.members.me?.permissions.has(import_discord.PermissionFlagsBits.ManageGuild) === true;
}
function snapshotOf(invite) {
  return { uses: invite.uses ?? 0, inviterId: invite.inviterId ?? null, inviterName: invite.inviter?.username ?? null };
}
async function readInvites(guild) {
  if (!canReadInvites(guild)) return null;
  const listed = await guild.invites.fetch({ cache: false }).catch(() => null);
  if (listed === null) return null;
  const vanityUses = guild.vanityURLCode === null ? null : await guild.fetchVanityData().then(
    (data) => data.uses,
    () => null
  );
  return { invites: new Map([...listed].map(([code, invite]) => [code, snapshotOf(invite)])), vanityUses };
}
async function primeInvites(guild) {
  const current = await readInvites(guild);
  if (current === null) seen.delete(guild.id);
  else seen.set(guild.id, current);
}
function rememberInvite(invite) {
  if (invite.guild === null) return;
  seen.get(invite.guild.id)?.invites.set(invite.code, snapshotOf(invite));
}
function forgetInvite(invite) {
  if (invite.guild === null) return;
  seen.get(invite.guild.id)?.invites.delete(invite.code);
}
function vanityGrew(before, after) {
  const was = before?.vanityUses ?? null;
  const now = after?.vanityUses ?? null;
  return was !== null && now !== null && now > was;
}
async function trackJoin(client, member) {
  const guild = member.guild;
  const settings = await (0, import_inviteRepository.getInviteSettings)(guild.id);
  if (settings?.enabled !== true || member.user.bot) return;
  await inOrder(guild.id, async () => {
    const before = seen.get(guild.id) ?? null;
    const after = await readInvites(guild);
    if (after !== null) seen.set(guild.id, after);
    const code = before === null || after === null ? null : (0, import_shared.usedInvite)(before.invites, after.invites);
    const vanity = code === null && vanityGrew(before, after);
    const invite = code === null ? null : after?.invites.get(code) ?? before?.invites.get(code) ?? null;
    await (0, import_inviteRepository.recordJoin)({
      guildId: guild.id,
      memberId: member.id,
      memberName: member.user.username,
      inviterId: invite?.inviterId ?? null,
      inviterName: invite?.inviterName ?? null,
      code: vanity ? guild.vanityURLCode : code,
      vanity,
      joinedAt: /* @__PURE__ */ new Date()
    });
    if (settings.logChannelId !== null) {
      await postJoin(client, guild, settings.logChannelId, member, { code, vanity, invite });
    }
  }).catch((error) => {
    client.logger.warn({ err: (0, import_errors.toError)(error), guildId: guild.id }, "[INVITES] Could not record how a member joined.");
  });
}
async function postJoin(client, guild, channelId, member, how) {
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if (channel?.isSendable() !== true) {
    client.logger.debug({ guildId: guild.id }, "[INVITES] The invite log channel cannot be posted in.");
    return;
  }
  const inviterId = how.invite?.inviterId ?? null;
  let line = `\u{1F4E8} ${member} (${member.user.username}) joined`;
  if (how.vanity) line += " with the server's own link.";
  else if (inviterId === null) line += ", but I could not tell which invite they used.";
  else {
    const { joins, left } = await (0, import_inviteRepository.standingOf)(guild.id, inviterId);
    line += ` with <@${inviterId}>'s invite \`${how.code ?? ""}\`, which has brought ${(0, import_format.formatNumber)(joins)} (${(0, import_format.formatNumber)(joins - left)} still here).`;
  }
  await channel.send({ content: line, allowedMentions: { parse: [] } }).catch(() => void 0);
}
async function trackLeave(member) {
  const settings = await (0, import_inviteRepository.getInviteSettings)(member.guild.id);
  if (settings?.enabled === true) await (0, import_inviteRepository.markLeft)(member.guild.id, member.id);
}
function clearInviteSnapshots() {
  seen.clear();
  queues.clear();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  canReadInvites,
  clearInviteSnapshots,
  forgetInvite,
  primeInvites,
  rememberInvite,
  trackJoin,
  trackLeave
});
//# sourceMappingURL=inviteTracker.util.js.map