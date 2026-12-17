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
var memberDirectory_exports = {};
__export(memberDirectory_exports, {
  directory: () => directory
});
module.exports = __toCommonJS(memberDirectory_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_validate = require("../validate.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const directory = new import_hono.Hono();
async function moderatorOf(context, guild) {
  const member = context.get("member");
  if (member !== void 0) return member;
  return guild.members.fetch(context.get("session")?.userId ?? "").catch(() => null);
}
directory.get("/", async (context) => {
  const query = (0, import_validate.parseQuery)(context, import_shared.directoryQuery);
  const warnings = (0, import_context.opensArea)(context, "warnings");
  if (query.warned) {
    (0, import_reach.demandPermission)(context, import_discord.PermissionFlagsBits.ModerateMembers);
    if (!warnings) throw (0, import_errors.forbidden)("not_granted", "Your access to that server does not include its warnings.");
  }
  const guild = (0, import_context.guildOf)(context);
  return context.json(
    await (0, import_moderation.readDirectory)(guild, query, {
      moderator: await moderatorOf(context, guild),
      reach: (0, import_context.readerOf)(context),
      botId: context.get("client").user?.id,
      can: {
        roles: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ManageRoles),
        timeout: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ModerateMembers),
        warn: warnings && (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ModerateMembers),
        kick: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.KickMembers),
        ban: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.BanMembers)
      }
    })
  );
});
async function actorFor(context, guild) {
  return {
    readerId: context.get("session")?.userId ?? "",
    moderator: await moderatorOf(context, guild),
    botId: context.get("client").user?.id
  };
}
async function requireConfirmed(guild, action, userIds, typed) {
  const [only] = userIds;
  const username = userIds.length === 1 && only !== void 0 ? (await guild.members.fetch(only).catch(() => null))?.user.username ?? "" : "";
  if (!(0, import_shared.bulkConfirmed)(
    action,
    typed,
    userIds.map((userId) => ({ userId, username }))
  )) {
    throw (0, import_errors.badRequest)(
      userIds.length === 1 ? "Type their username or their Discord ID exactly to confirm." : `Type ${String(userIds.length)}, the number of members, to confirm.`
    );
  }
}
function tally(outcomes) {
  return {
    done: outcomes.filter((o) => o.skipped === null).map(({ userId, username }) => ({ userId, username })),
    skipped: outcomes.flatMap((o) => o.skipped === null ? [] : [{ userId: o.userId, reason: o.skipped }])
  };
}
function members(count) {
  return `${String(count)} ${count === 1 ? "member" : "members"}`;
}
async function answer(context, action, summary, outcomes, detail) {
  const { done, skipped } = tally(outcomes);
  if (done.length > 0) {
    await (0, import_audit.auditChange)(context, { action, summary: summary(done.length), after: { ...detail, done, skipped } });
  }
  const result = { outcomes };
  return context.json(result);
}
directory.post("/bulk/roles", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageRoles), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.bulkRolesBody);
  (0, import_reach.requireGrantable)(context, [body.roleId]);
  const by = (0, import_context.actorOf)(context).name;
  const role = guild.roles.cache.get(body.roleId)?.name ?? "a role";
  const outcomes = await (0, import_moderation.actOnEach)(guild, body.userIds, await actorFor(context, guild), false, async (member) => {
    const held = member.roles.cache.has(body.roleId);
    if (held === body.give) return "already";
    await (body.give ? member.roles.add(body.roleId, `Added by ${by}`) : member.roles.remove(body.roleId, `Removed by ${by}`));
    return "done";
  });
  return answer(
    context,
    "member.roles.bulk",
    (done) => body.give ? `Gave ${role} to ${members(done)}` : `Took ${role} from ${members(done)}`,
    outcomes,
    { roleId: body.roleId, give: body.give }
  );
});
directory.post("/bulk/timeout", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.bulkTimeoutBody);
  await requireConfirmed(guild, "timeout", body.userIds, body.confirm);
  const moderator = (0, import_context.actorOf)(context);
  const outcomes = await (0, import_moderation.actOnEach)(guild, body.userIds, await actorFor(context, guild), true, async (member) => {
    await (0, import_moderation.timeoutMember)(guild, member, moderator, body.minutes * 6e4, body.reason);
    return "done";
  });
  return answer(context, "member.timeout.bulk", (done) => `Timed out ${members(done)}`, outcomes, {
    minutes: body.minutes,
    reason: body.reason
  });
});
directory.post("/bulk/kick", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.KickMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.bulkKickBody);
  await requireConfirmed(guild, "kick", body.userIds, body.confirm);
  const moderator = (0, import_context.actorOf)(context);
  const outcomes = await (0, import_moderation.actOnEach)(guild, body.userIds, await actorFor(context, guild), true, async (member) => {
    await (0, import_moderation.kickMember)(guild, member, moderator, body.reason);
    return "done";
  });
  return answer(context, "member.kick.bulk", (done) => `Kicked ${members(done)}`, outcomes, { reason: body.reason });
});
directory.post("/bulk/ban", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.BanMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.bulkBanBody);
  await requireConfirmed(guild, "ban", body.userIds, body.confirm);
  const moderator = (0, import_context.actorOf)(context);
  const outcomes = await (0, import_moderation.actOnEach)(guild, body.userIds, await actorFor(context, guild), true, async (member) => {
    await (0, import_moderation.banUser)(guild, member.user, member, moderator, body.reason, body.deleteDays);
    return "done";
  });
  return answer(context, "member.ban.bulk", (done) => `Banned ${members(done)}`, outcomes, {
    reason: body.reason,
    deleteDays: body.deleteDays
  });
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  directory
});
//# sourceMappingURL=memberDirectory.js.map