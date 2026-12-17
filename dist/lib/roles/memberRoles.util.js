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
var memberRoles_util_exports = {};
__export(memberRoles_util_exports, {
  grantableRoles: () => grantableRoles,
  memberRoles: () => memberRoles,
  setMemberRoles: () => setMemberRoles
});
module.exports = __toCommonJS(memberRoles_util_exports);
var import_errors = require("../../core/errors.js");
var import_roleReach = require("./roleReach.util.js");
function grantableRoles(guild, reader) {
  return [...guild.roles.cache.values()].filter((role) => (0, import_roleReach.grantProblem)(reader, role.id, guild) === null).sort((a, b) => b.position - a.position);
}
function memberRoles(guild, member, reader) {
  return {
    roles: grantableRoles(guild, reader).map((role) => ({
      id: role.id,
      name: role.name,
      colour: role.hexColor === "#000000" ? null : role.hexColor,
      held: member.roles.cache.has(role.id)
    }))
  };
}
async function setMemberRoles(guild, member, wanted, reader, by) {
  for (const roleId of wanted) {
    const problem = (0, import_roleReach.grantProblem)(reader, roleId, guild);
    if (problem !== null) throw new import_errors.UserFacingError(problem);
  }
  const choosing = new Set(wanted);
  const reachable = grantableRoles(guild, reader).map((role) => role.id);
  const added = [...choosing].filter((roleId) => !member.roles.cache.has(roleId));
  const removed = reachable.filter((roleId) => member.roles.cache.has(roleId) && !choosing.has(roleId));
  let updated = member;
  if (added.length > 0) updated = await updated.roles.add(added, `Added by ${by}`);
  if (removed.length > 0) updated = await updated.roles.remove(removed, `Removed by ${by}`);
  return { added, removed, member: updated };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  grantableRoles,
  memberRoles,
  setMemberRoles
});
//# sourceMappingURL=memberRoles.util.js.map