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
var members_exports = {};
__export(members_exports, {
  members: () => members
});
module.exports = __toCommonJS(members_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_memberDirectory = require("./memberDirectory.js");
var import_validate = require("../validate.js");
var import_economy = require("../../lib/economy/index.js");
var import_format = require("../../lib/format/index.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_roles = require("../../lib/roles/index.js");
var import_shared = require("@testify/shared");
const members = new import_hono.Hono();
members.use("*", import_session.requireGuild);
members.route("/", import_memberDirectory.directory);
members.get("/leaderboard", async (context) => {
  const { board, page, sort, scope } = (0, import_validate.parseQuery)(context, import_shared.boardQuery);
  if (context.get("client").featuresOff.has(board === "economy" ? "economy" : "levelling")) throw (0, import_errors.featureOff)();
  const guildIds = [...context.get("client").guilds.cache.keys()];
  return context.json(
    await (0, import_economy.readBoard)((0, import_context.guildOf)(context), board, page, context.get("session")?.userId ?? "", { sort, scope, guildIds })
  );
});
async function scene(context, fresh = false) {
  const guild = (0, import_context.guildOf)(context);
  const { userId } = (0, import_validate.parseParams)(context, import_shared.memberParams);
  const actorId = context.get("session")?.userId ?? "";
  const [member, moderator] = await Promise.all([
    guild.members.fetch({ user: userId, force: fresh }).catch(() => null),
    guild.members.fetch(actorId).catch(() => null)
  ]);
  return { guild, userId, member, moderator };
}
async function detail(context, fresh = false) {
  const { guild, userId, member, moderator } = await scene(context, fresh);
  const found = await (0, import_economy.readMemberDetail)({ guild, userId, member, moderator, botId: context.get("client").user?.id });
  const off = context.get("client").featuresOff;
  return {
    ...found,
    economy: off.has("economy") ? null : found.economy,
    levels: off.has("levelling") ? null : found.levels,
    invite: off.has("invites") ? null : found.invite,
    warnings: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ModerateMembers) && (0, import_context.opensArea)(context, "warnings") ? found.warnings : null,
    softban: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.BanMembers) ? found.softban : null
  };
}
async function actOn(context) {
  const { guild, userId, member, moderator } = await scene(context);
  const current = await (0, import_economy.readMemberDetail)({ guild, userId, member, moderator, botId: context.get("client").user?.id });
  if (current.moderationProblem !== null || member === null) {
    throw (0, import_errors.forbidden)("cannot_moderate", current.moderationProblem ?? "They are no longer in this server.");
  }
  return { current, member };
}
members.get("/search", async (context) => {
  const { q } = (0, import_validate.parseQuery)(context, import_shared.memberSearchQuery);
  const guild = (0, import_context.guildOf)(context);
  const id = (0, import_shared.idFromQuery)(q);
  const found = id === null ? await guild.members.search({ query: q, limit: 10 }).catch(() => null) : await guild.members.fetch(id).then(
    (member) => new import_discord.Collection([[member.id, member]]),
    () => null
  );
  const matches = [...found?.values() ?? []].filter((member) => !member.user.bot).map((member) => ({
    userId: member.id,
    displayName: member.displayName,
    username: member.user.username,
    avatarUrl: member.displayAvatarURL({ size: 64 })
  }));
  return context.json(matches);
});
members.get("/:userId", async (context) => context.json(await detail(context)));
members.patch("/:userId/level", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.Administrator), async (context) => {
  const { current, member } = await actOn(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.levelBody);
  const client = context.get("client");
  const change = body.level === void 0 ? { xp: body.xp ?? 0 } : { level: body.level };
  const result = await (0, import_economy.changeLevel)((0, import_context.guildOf)(context), member, change, client.logger);
  await (0, import_audit.auditChange)(context, {
    action: "member.level",
    summary: body.level === void 0 ? `Gave ${current.username} ${String(body.xp ?? 0)} XP` : `Set ${current.username} to level ${String(body.level)}`,
    after: { level: result.level, xp: result.xp, rolesAdded: result.rewards.added.length }
  });
  return context.json(await detail(context));
});
members.patch("/:userId/money", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.Administrator), async (context) => {
  const { current, member } = await actOn(context);
  const { purse, delta } = await (0, import_validate.parseBody)(context, import_shared.moneyBody);
  const held = purse === "wallet" ? current.economy?.wallet ?? 0 : current.economy?.bank ?? 0;
  const problem = (0, import_shared.moneyProblem)(delta, purse, held);
  if (problem !== null) throw (0, import_errors.badRequest)((0, import_format.problemText)(problem));
  await (0, import_economy.changeMoney)((0, import_context.guildOf)(context).id, member.id, purse, delta);
  await (0, import_audit.auditChange)(context, {
    action: "member.money",
    summary: `${delta > 0 ? "Added" : "Took"} ${(0, import_format.formatNumber)(Math.abs(delta))} ${delta > 0 ? "to" : "from"} ${current.username}'s ${purse}`,
    before: { [purse]: held }
  });
  return context.json(await detail(context));
});
const CONFIRM_REFUSED = "Type their username or their Discord ID exactly to confirm.";
members.post("/:userId/kick", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.KickMembers), async (context) => {
  const { current, member } = await actOn(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.kickBody);
  if (!(0, import_shared.confirmsName)(body.confirm, current.username, current.userId)) throw (0, import_errors.badRequest)(CONFIRM_REFUSED);
  const { notified } = await (0, import_moderation.kickMember)((0, import_context.guildOf)(context), member, (0, import_context.actorOf)(context), body.reason);
  await (0, import_audit.auditChange)(context, {
    action: "member.kick",
    summary: `Kicked ${current.username}`,
    after: { reason: body.reason, notified }
  });
  return context.json(await detail(context));
});
members.post("/:userId/ban", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.BanMembers), async (context) => {
  const { guild, userId, member, moderator } = await scene(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.banBody);
  const client = context.get("client");
  if (member !== null) {
    const problem = moderator === null ? (0, import_moderation.blockText)("notMember") : (0, import_moderation.moderationProblem)(moderator, member, client.user?.id);
    if (problem !== null) throw (0, import_errors.forbidden)("cannot_moderate", problem);
  }
  const user = member?.user ?? await client.users.fetch(userId).catch(() => null);
  if (user === null) throw (0, import_errors.notFound)("user_not_found", "Discord does not know that account.");
  if (!(0, import_shared.confirmsName)(body.confirm, user.username, user.id)) throw (0, import_errors.badRequest)(CONFIRM_REFUSED);
  const { notified } = await (0, import_moderation.banUser)(guild, user, member, (0, import_context.actorOf)(context), body.reason, body.deleteDays);
  await (0, import_audit.auditChange)(context, {
    action: "member.ban",
    summary: `Banned ${user.username}`,
    after: { reason: body.reason, deleteDays: body.deleteDays, notified }
  });
  return context.json(await detail(context));
});
members.delete("/:userId/softban", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.BanMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { userId } = (0, import_validate.parseParams)(context, import_shared.memberParams);
  if (!await (0, import_moderation.revokeSoftban)(guild, userId, (0, import_context.actorOf)(context))) {
    throw (0, import_errors.notFound)("softban_not_found", "There is no active softban for them.");
  }
  await (0, import_audit.auditChange)(context, { action: "member.softban.revoke", summary: "Lifted a softban early" });
  return context.json(await detail(context));
});
members.post("/:userId/timeout", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const { current, member } = await actOn(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.timeoutBody);
  if (!(0, import_shared.confirmsName)(body.confirm, current.username, current.userId)) throw (0, import_errors.badRequest)(CONFIRM_REFUSED);
  const { notified } = await (0, import_moderation.timeoutMember)(
    (0, import_context.guildOf)(context),
    member,
    (0, import_context.actorOf)(context),
    body.minutes * 6e4,
    body.reason
  );
  await (0, import_audit.auditChange)(context, {
    action: "member.timeout",
    summary: `Timed out ${current.username}`,
    after: { minutes: body.minutes, reason: body.reason, notified }
  });
  return context.json(await detail(context, true));
});
members.delete("/:userId/timeout", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const { current, member } = await actOn(context);
  await (0, import_moderation.removeTimeout)((0, import_context.guildOf)(context), member, (0, import_context.actorOf)(context), "Lifted from the dashboard");
  await (0, import_audit.auditChange)(context, { action: "member.timeout.lift", summary: `Lifted ${current.username}'s timeout` });
  return context.json(await detail(context, true));
});
members.patch("/:userId/nickname", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageNicknames), async (context) => {
  const { current, member } = await actOn(context);
  const { nickname } = await (0, import_validate.parseBody)(context, import_shared.nicknameBody);
  if (nickname !== null && (0, import_moderation.containsProfanity)(nickname)) throw (0, import_errors.badRequest)("That nickname is not allowed here.");
  if (!member.manageable)
    throw (0, import_errors.forbidden)("cannot_moderate", "Their highest role is at or above mine, so I cannot rename them.");
  await member.setNickname(nickname, `Changed by ${(0, import_context.actorOf)(context).name}`);
  await (0, import_audit.auditChange)(context, {
    action: "member.nickname",
    summary: nickname === null ? `Cleared ${current.username}'s nickname` : `Renamed ${current.username}`,
    before: { nickname: current.nickname },
    after: { nickname }
  });
  return context.json(await detail(context, true));
});
const manageRoles = (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageRoles);
members.get("/:userId/roles", manageRoles, async (context) => {
  const { guild, member } = await scene(context);
  if (member === null) throw (0, import_errors.notFound)("member_not_found", "They are no longer in this server.");
  return context.json((0, import_roles.memberRoles)(guild, member, (0, import_context.readerOf)(context)));
});
members.put("/:userId/roles", manageRoles, async (context) => {
  const { guild, member } = await scene(context);
  if (member === null) throw (0, import_errors.notFound)("member_not_found", "They are no longer in this server.");
  const { roleIds } = await (0, import_validate.parseBody)(context, import_shared.memberRolesBody);
  const reader = (0, import_context.readerOf)(context);
  const {
    added,
    removed,
    member: updated
  } = await (0, import_roles.setMemberRoles)(guild, member, roleIds, reader, (0, import_context.actorOf)(context).name);
  await (0, import_audit.auditChange)(context, {
    action: "member.roles",
    summary: `Changed ${member.user.username}'s roles`,
    after: { added, removed }
  });
  return context.json((0, import_roles.memberRoles)(guild, updated, reader));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  members
});
//# sourceMappingURL=members.js.map