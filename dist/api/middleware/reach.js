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
var reach_exports = {};
__export(reach_exports, {
  demandPermission: () => demandPermission,
  holdsPermission: () => holdsPermission,
  requireGrantable: () => requireGrantable,
  requirePermission: () => requirePermission,
  requireReach: () => requireReach
});
module.exports = __toCommonJS(reach_exports);
var import_discord = require("discord.js");
var import_factory = require("hono/factory");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_format = require("../../lib/format/index.js");
var import_roles = require("../../lib/roles/index.js");
const SNOWFLAKE = /^\d{17,20}$/;
function holdsPermission(context, ...flags) {
  return context.get("isOwner") === true || context.get("member")?.permissions.has(flags) === true;
}
function demandPermission(context, ...flags) {
  if (!holdsPermission(context, ...flags)) {
    const names = new import_discord.PermissionsBitField(flags).toArray().map(import_format.humanisePermission).join(" and ");
    throw (0, import_errors.forbidden)("missing_permission", `You need the ${names} permission in that server to do that.`);
  }
}
function requirePermission(...flags) {
  return (0, import_factory.createMiddleware)(async (context, next) => {
    demandPermission(context, ...flags);
    await next();
  });
}
const MAX_DEPTH = 16;
const NEVER_POSTED = /* @__PURE__ */ new Set(["memberChannelId", "botChannelId", "lobbyChannelId"]);
function collect(value, key, found, depth = 0) {
  if (depth > MAX_DEPTH) throw (0, import_errors.badRequest)("That request is nested too deeply.");
  if (Array.isArray(value)) {
    for (const item of value) collect(item, key, found, depth + 1);
  } else if (typeof value === "object" && value !== null) {
    for (const [inner, child] of Object.entries(value)) collect(child, inner, found, depth + 1);
  } else if (typeof value === "string" && SNOWFLAKE.test(value)) {
    if (/channel|category/i.test(key)) {
      found.channels.push(value);
      if (!key.endsWith("Ids") && !NEVER_POSTED.has(key)) found.targets.push(value);
    } else if (/role/i.test(key)) {
      found.roles.push(value);
    }
  }
  return found;
}
const requireReach = (0, import_factory.createMiddleware)(async (context, next) => {
  if (context.req.method === "GET" || context.req.method === "HEAD") {
    await next();
    return;
  }
  const guild = context.get("guild");
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  let body = null;
  try {
    body = await context.req.json();
  } catch {
  }
  const named = collect(body, "", { channels: [], targets: [], roles: [] });
  const member = (0, import_context.readerOf)(context);
  for (const id of named.channels) {
    const channel = guild.channels.cache.get(id);
    if (channel === void 0) throw (0, import_errors.badRequest)("That channel is not in this server.");
    const allowed = member?.permissionsIn(channel);
    if (allowed !== void 0 && !allowed.has(import_discord.PermissionFlagsBits.ViewChannel)) {
      throw (0, import_errors.forbidden)(
        "channel_out_of_reach",
        "You cannot see that channel yourself, so you cannot point the bot at it."
      );
    }
    const postsHere = named.targets.includes(id) && channel.isTextBased();
    if (allowed !== void 0 && postsHere && !allowed.has(import_discord.PermissionFlagsBits.SendMessages)) {
      throw (0, import_errors.forbidden)(
        "channel_out_of_reach",
        "You cannot post in that channel yourself, so the bot cannot post there for you."
      );
    }
  }
  for (const id of named.roles) {
    if (!guild.roles.cache.has(id)) throw (0, import_errors.badRequest)("That role is not in this server.");
  }
  await next();
});
function requireGrantable(context, roleIds, rule = import_roles.grantProblem) {
  const guild = context.get("guild");
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  const member = (0, import_context.readerOf)(context);
  for (const roleId of roleIds) {
    const problem = rule(member, roleId, guild);
    if (problem !== null) throw (0, import_errors.forbidden)("role_out_of_reach", problem);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  demandPermission,
  holdsPermission,
  requireGrantable,
  requirePermission,
  requireReach
});
//# sourceMappingURL=reach.js.map