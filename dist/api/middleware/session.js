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
var session_exports = {};
__export(session_exports, {
  loadSession: () => loadSession,
  requireAuth: () => requireAuth,
  requireGuild: () => requireGuild,
  requireOwner: () => requireOwner,
  signedInOwner: () => signedInOwner
});
module.exports = __toCommonJS(session_exports);
var import_discord = require("discord.js");
var import_factory = require("hono/factory");
var import_cookies = require("../cookies.js");
var import_errors = require("../errors.js");
var import_access = require("./access.js");
var import_oauth = require("../oauth.js");
var import_dashboardAccessRepository = require("../../database/repositories/dashboardAccessRepository.js");
var import_dashboardSessionRepository = require("../../database/repositories/dashboardSessionRepository.js");
var import_shared = require("@testify/shared");
const loadSession = (0, import_factory.createMiddleware)(async (context, next) => {
  const id = (0, import_cookies.readCookie)(context, context.get("env"), import_cookies.SESSION_COOKIE);
  if (id !== null && id !== "" && context.get("oauth") !== null) {
    const session = await (0, import_dashboardSessionRepository.findSession)(id);
    if (session !== null) {
      context.set("session", session);
      await (0, import_dashboardSessionRepository.touchSession)(session._id, (0, import_oauth.requireOauth)(context).sessionTtlDays);
    }
  }
  await next();
});
const requireAuth = (0, import_factory.createMiddleware)(async (context, next) => {
  if (context.get("session") === void 0) throw (0, import_errors.unauthorised)();
  await next();
});
const requireGuild = (0, import_factory.createMiddleware)(async (context, next) => {
  const session = context.get("session");
  if (session === void 0) throw (0, import_errors.unauthorised)();
  const guildId = context.req.param("guildId") ?? "";
  if (!/^\d{17,20}$/.test(guildId)) throw (0, import_errors.notFound)("bad_guild_id", "That is not a server ID.");
  const guild = context.get("client").guilds.cache.get(guildId);
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  const isOwner = context.get("client").isOwner(session.userId);
  if (!isOwner) {
    const member = await guild.members.fetch(session.userId).catch(() => null);
    if (member === null) throw (0, import_errors.forbidden)("not_a_member", "You are not in that server.");
    if (!member.permissions.has(import_discord.PermissionFlagsBits.ManageGuild)) {
      const access = await (0, import_dashboardAccessRepository.findAccess)(guildId, session.userId);
      if (access === null) {
        throw (0, import_errors.forbidden)("missing_manage_guild", "You need Manage Server in that server, or access from its admins.");
      }
      const areas = access.areas.filter(import_shared.isAccessArea);
      if (!(0, import_access.accessOpens)(areas, context.req.method, context.req.path, guildId)) {
        throw (0, import_errors.forbidden)("not_granted", "Your access to that server does not include this.");
      }
      context.set("areas", areas);
    }
    context.set("member", member);
  }
  context.set("guild", guild);
  context.set("isOwner", isOwner);
  await next();
});
async function signedInOwner(context) {
  const id = (0, import_cookies.readCookie)(context, context.get("env"), import_cookies.SESSION_COOKIE);
  if (id === null || id === "" || context.get("oauth") === null) return false;
  const session = await (0, import_dashboardSessionRepository.findSession)(id).catch(() => null);
  return session !== null && context.get("client").isOwner(session.userId);
}
const requireOwner = (0, import_factory.createMiddleware)(async (context, next) => {
  const session = context.get("session");
  if (session === void 0) throw (0, import_errors.unauthorised)();
  if (!context.get("client").isOwner(session.userId)) throw (0, import_errors.notFound)();
  await next();
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  loadSession,
  requireAuth,
  requireGuild,
  requireOwner,
  signedInOwner
});
//# sourceMappingURL=session.js.map