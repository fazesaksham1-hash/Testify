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
var warnings_exports = {};
__export(warnings_exports, {
  warnings: () => warnings
});
module.exports = __toCommonJS(warnings_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_moderationRepository = require("../../database/repositories/moderationRepository.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const warnings = new import_hono.Hono();
warnings.use("*", import_session.requireGuild);
function actor(context) {
  const session = context.get("session");
  return { id: session?.userId ?? "", tag: session?.username ?? "a server manager" };
}
async function mayChange(context, userId) {
  const guild = (0, import_context.guildOf)(context);
  const [member, moderator] = await Promise.all([
    guild.members.fetch(userId).catch(() => null),
    guild.members.fetch(actor(context).id).catch(() => null)
  ]);
  if (member === null) return;
  const problem = moderator === null ? (0, import_moderation.blockText)("notMember") : (0, import_moderation.moderationProblem)(moderator, member, context.get("client").user?.id);
  if (problem !== null) throw (0, import_errors.forbidden)("cannot_moderate", problem);
}
warnings.get("/", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const { page, perPage, q } = (0, import_validate.parseQuery)(context, import_shared.warningsQuery);
  return context.json(
    await (0, import_moderation.readGuildWarnings)((0, import_context.guildOf)(context).id, page, { perPage, ...q === void 0 ? {} : { query: q } })
  );
});
warnings.get("/punishments", async (context) => context.json(await (0, import_moderation.readWarnLadder)((0, import_context.guildOf)(context).id)));
warnings.put("/punishments", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { steps, expireAfterDays } = await (0, import_validate.parseBody)(context, import_shared.warnLadderPut);
  const saved = await (0, import_moderation.writeWarnLadder)(guild.id, steps, actor(context).id, expireAfterDays);
  await (0, import_audit.auditChange)(context, {
    action: "warnings.punishments",
    summary: saved.steps.length === 0 ? "Cleared the warning punishments" : "Changed the warning punishments",
    after: saved
  });
  return context.json(saved);
});
warnings.post("/", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.warningAdd);
  const by = actor(context);
  const [member, moderator] = await Promise.all([
    guild.members.fetch(body.userId).catch(() => null),
    guild.members.fetch(by.id).catch(() => null)
  ]);
  if (member === null) throw (0, import_errors.notFound)("member_not_found", "They are not in this server.");
  if (member.user.bot) throw (0, import_errors.forbidden)("cannot_moderate", "Bots cannot be warned.");
  const problem = moderator === null ? (0, import_moderation.blockText)("notMember") : (0, import_moderation.moderationProblem)(moderator, member, context.get("client").user?.id);
  if (problem !== null) throw (0, import_errors.forbidden)("cannot_moderate", problem);
  const { entry, outcome } = await (0, import_moderation.issueWarning)({
    guild,
    user: member.user,
    member,
    moderator: by,
    reason: body.reason
  });
  await (0, import_audit.auditChange)(context, {
    action: "member.warn",
    summary: `Warned ${member.user.username}`,
    after: { reason: body.reason, count: outcome.count, step: outcome.step }
  });
  const answer = { warning: (0, import_moderation.toGuildWarning)(member.id, member.user.username, entry, null), outcome };
  return context.json(answer);
});
warnings.patch("/:userId/:warnId", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { userId, warnId } = (0, import_validate.parseParams)(context, import_shared.warningParams);
  const { reason } = await (0, import_validate.parseBody)(context, import_shared.warningBody);
  await mayChange(context, userId);
  if (!await (0, import_moderationRepository.editWarning)(guild.id, userId, warnId, reason, actor(context))) {
    throw (0, import_errors.notFound)("warning_not_found", "That warning has already gone.");
  }
  await (0, import_audit.auditChange)(context, { action: "member.warn.edit", summary: "Edited a warning's reason", after: { reason } });
  const record = await (0, import_moderationRepository.getWarnings)(guild.id, userId);
  const edited = record?.warnings.find((warning) => warning.warnId === warnId);
  if (record === null || edited === void 0) throw (0, import_errors.notFound)("warning_not_found", "That warning has already gone.");
  const { expireAfterDays } = await (0, import_moderation.readWarnLadder)(guild.id);
  return context.json((0, import_moderation.toGuildWarning)(userId, record.userTag, edited, expireAfterDays));
});
warnings.delete("/:userId/:warnId", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { userId, warnId } = (0, import_validate.parseParams)(context, import_shared.warningParams);
  await mayChange(context, userId);
  if (!await (0, import_moderationRepository.removeWarning)(guild.id, userId, warnId)) {
    throw (0, import_errors.notFound)("warning_not_found", "That warning has already gone.");
  }
  await (0, import_audit.auditChange)(context, { action: "member.warn.remove", summary: "Removed a warning" });
  return context.body(null, 204);
});
warnings.delete("/:userId", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ModerateMembers), async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { userId } = (0, import_validate.parseParams)(context, import_shared.memberParams);
  await mayChange(context, userId);
  const count = (await (0, import_moderationRepository.getWarnings)(guild.id, userId))?.warnings.length ?? 0;
  if (!await (0, import_moderationRepository.clearWarnings)(guild.id, userId)) throw (0, import_errors.notFound)("warnings_not_found", "They have no warnings to clear.");
  await (0, import_audit.auditChange)(context, {
    action: "member.warn.clear",
    summary: `Cleared ${String(count)} warning${count === 1 ? "" : "s"}`
  });
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  warnings
});
//# sourceMappingURL=warnings.js.map