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
var roleReach_util_exports = {};
__export(roleReach_util_exports, {
  chooserProblem: () => chooserProblem,
  grantProblem: () => grantProblem,
  isPowerful: () => isPowerful,
  offerProblem: () => offerProblem,
  pickProblem: () => pickProblem,
  pingProblem: () => pingProblem
});
module.exports = __toCommonJS(roleReach_util_exports);
var import_discord = require("discord.js");
var import_roles = require("./roles.constants.js");
function botGrantProblem(role, guild) {
  if (role === void 0) return "That role is not in this server.";
  if (role.id === guild.id || role.managed) {
    return `${role.name} is managed by Discord or an integration, so nobody can hand it out.`;
  }
  const ceiling = guild.members.me?.roles.highest.position ?? 0;
  if (role.position >= ceiling)
    return `${role.name} sits at or above the bot's own highest role, so it cannot give it.`;
  return null;
}
function grantProblem(member, roleId, guild) {
  const role = guild.roles.cache.get(roleId);
  const problem = botGrantProblem(role, guild);
  if (problem !== null || role === void 0) return problem;
  if (member !== void 0 && member.id !== guild.ownerId && role.position >= member.roles.highest.position) {
    return `${role.name} sits at or above your own highest role, so you cannot have the bot hand it out.`;
  }
  return null;
}
function chooserProblem(member, roleId, guild, rule = grantProblem) {
  if (!member.permissions.has(import_discord.PermissionFlagsBits.ManageRoles)) {
    return "You need the Manage Roles permission to choose a role the bot hands out.";
  }
  return rule(member, roleId, guild);
}
function isPowerful(role) {
  return role.permissions.any([...import_roles.POWERFUL_PERMISSIONS]);
}
function offerProblem(member, roleId, guild) {
  const problem = grantProblem(member, roleId, guild);
  if (problem !== null) return problem;
  const role = guild.roles.cache.get(roleId);
  if (role !== void 0 && isPowerful(role)) {
    return `${role.name} carries moderation or admin permissions, so members cannot pick it for themselves.`;
  }
  return null;
}
function pickProblem(role, guild) {
  const problem = botGrantProblem(role, guild);
  if (problem !== null || role === void 0) return problem;
  return isPowerful(role) ? `${role.name} now carries moderation or admin permissions.` : null;
}
function pingProblem(role, mentionsEveryRole) {
  if (role.mentionable || mentionsEveryRole) return null;
  return "Members cannot ping that role, so having the bot ping it needs the Mention Everyone permission.";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  chooserProblem,
  grantProblem,
  isPowerful,
  offerProblem,
  pickProblem,
  pingProblem
});
//# sourceMappingURL=roleReach.util.js.map