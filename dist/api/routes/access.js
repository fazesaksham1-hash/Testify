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
var access_exports = {};
__export(access_exports, {
  access: () => access
});
module.exports = __toCommonJS(access_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_dashboardAccessRepository = require("../../database/repositories/dashboardAccessRepository.js");
var import_dashboardAuditRepository = require("../../database/repositories/dashboardAuditRepository.js");
var import_shared = require("@testify/shared");
const access = new import_hono.Hono();
access.use("*", import_session.requireGuild);
access.use("*", (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.Administrator));
function screens(count) {
  return count === 1 ? "1 screen" : `${String(count)} screens`;
}
async function membersOf(guild, ids) {
  const found = /* @__PURE__ */ new Map();
  for (const id of ids) {
    const member = guild.members.cache.get(id);
    if (member !== void 0) found.set(id, member);
  }
  const missing = ids.filter((id) => !found.has(id));
  if (missing.length > 0) {
    const fetched = await guild.members.fetch({ user: missing }).catch(() => new import_discord.Collection());
    for (const [id, member] of fetched) found.set(id, member);
  }
  return found;
}
function toPerson(row, member, done) {
  return {
    userId: row.userId,
    username: member?.user.username ?? row.username,
    avatarUrl: member?.displayAvatarURL({ size: 64 }) ?? null,
    inServer: member !== void 0,
    areas: row.areas.filter(import_shared.isAccessArea),
    addedBy: { id: row.addedBy, name: row.addedByName },
    addedAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    lastSeenAt: row.lastSeenAt?.toISOString() ?? null,
    lastChangeAt: done?.last.toISOString() ?? null,
    changes: done?.count ?? 0
  };
}
async function peopleOf(guild, rows) {
  const ids = rows.map((row) => row.userId);
  const [members, changes] = await Promise.all([membersOf(guild, ids), (0, import_dashboardAuditRepository.changesBy)(guild.id, ids)]);
  return rows.map((row) => toPerson(row, members.get(row.userId), changes.get(row.userId)));
}
async function personOf(guild, row) {
  const [members, changes] = await Promise.all([membersOf(guild, [row.userId]), (0, import_dashboardAuditRepository.changesBy)(guild.id, [row.userId])]);
  return toPerson(row, members.get(row.userId), changes.get(row.userId));
}
async function onePerson(context) {
  const guild = (0, import_context.guildOf)(context);
  const { userId } = (0, import_validate.parseParams)(context, import_shared.memberParams);
  const row = await (0, import_dashboardAccessRepository.findAccess)(guild.id, userId);
  if (row === null) throw (0, import_errors.notFound)("not_found", "That person has no access to this server's dashboard.");
  return { guild, row };
}
access.get("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = { people: await peopleOf(guild, await (0, import_dashboardAccessRepository.listAccess)(guild.id)) };
  return context.json(body);
});
access.post("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { userId, areas } = await (0, import_validate.parseBody)(context, import_shared.accessGrantBody);
  if (await (0, import_dashboardAccessRepository.countAccess)(guild.id) >= import_shared.ACCESS_LIMITS.maxPeople) {
    throw new import_errors.ApiProblem(409, "too_many", `At most ${String(import_shared.ACCESS_LIMITS.maxPeople)} people can be given access.`);
  }
  const member = await guild.members.fetch(userId).catch(() => null);
  if (member === null) throw new import_errors.ApiProblem(400, "not_a_member", "That person is not in this server.");
  if (member.user.bot) throw new import_errors.ApiProblem(400, "is_bot", "A bot cannot sign in to the dashboard.");
  if (member.permissions.has(import_discord.PermissionFlagsBits.ManageGuild) || context.get("client").isOwner(userId)) {
    throw new import_errors.ApiProblem(409, "already_full", "They already see every screen here.");
  }
  const actor = (0, import_context.actorOf)(context);
  const row = await (0, import_dashboardAccessRepository.addAccess)({
    guildId: guild.id,
    userId,
    username: member.user.username,
    areas,
    addedBy: actor.id,
    addedByName: actor.name
  });
  if (row === null) throw new import_errors.ApiProblem(409, "already_given", "They already have access here. Change it instead.");
  await (0, import_audit.auditChange)(context, {
    action: "access.grant",
    summary: `Gave ${member.user.username} access to ${screens(areas.length)}`,
    after: { userId, areas }
  });
  return context.json(await personOf(guild, row), 201);
});
access.get("/:userId", async (context) => {
  const { guild, row } = await onePerson(context);
  const [person, recent] = await Promise.all([
    personOf(guild, row),
    (0, import_dashboardAuditRepository.auditsBy)(row.userId, 1, import_shared.ACCESS_LIMITS.activityShown, guild.id)
  ]);
  const body = {
    person,
    items: recent.items.map(({ actorTag, action, summary, at }) => ({
      actorTag,
      action,
      summary,
      at: at.toISOString()
    }))
  };
  return context.json(body);
});
access.put("/:userId", async (context) => {
  const { guild, row } = await onePerson(context);
  const { areas } = await (0, import_validate.parseBody)(context, import_shared.accessAreasBody);
  const changed = await (0, import_dashboardAccessRepository.changeAccess)(guild.id, row.userId, areas);
  if (changed === null) throw (0, import_errors.notFound)("not_found", "That person has no access to this server's dashboard.");
  await (0, import_audit.auditChange)(context, {
    action: "access.update",
    summary: `Changed ${row.username}\u2019s access to ${screens(areas.length)}`,
    before: { areas: row.areas },
    after: { areas }
  });
  return context.json(await personOf(guild, changed));
});
access.delete("/:userId", async (context) => {
  const { guild, row } = await onePerson(context);
  await (0, import_dashboardAccessRepository.removeAccess)(guild.id, row.userId);
  await (0, import_audit.auditChange)(context, {
    action: "access.revoke",
    summary: `Took away ${row.username}\u2019s access`,
    before: { areas: row.areas }
  });
  return context.body(null, 204);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  access
});
//# sourceMappingURL=access.js.map