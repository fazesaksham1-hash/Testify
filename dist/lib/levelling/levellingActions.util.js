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
var levellingActions_util_exports = {};
__export(levellingActions_util_exports, {
  applyLevelRewards: () => applyLevelRewards
});
module.exports = __toCommonJS(levellingActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_levelling2 = require("./levelling.util.js");
const EMPTY = { added: [], removed: [], skipped: [] };
async function applyLevelRewards(member, config, level, logger) {
  if (config.rewards.length === 0) return { ...EMPTY };
  const change = (0, import_levelling2.rewardChangeFor)(config, level, [...member.roles.cache.keys()]);
  if (change.add.length === 0 && change.remove.length === 0) return { ...EMPTY };
  const me = member.guild.members.me;
  if (me?.permissions.has(import_discord.PermissionFlagsBits.ManageRoles) !== true) {
    logger?.warn(
      { guildId: member.guild.id },
      "[LEVELLING] Cannot hand out level rewards without the Manage Roles permission. Grant it, or clear the rewards."
    );
    return { ...EMPTY, skipped: [...change.add, ...change.remove] };
  }
  const ceiling = me.roles.highest.position;
  const outcome = { added: [], removed: [], skipped: [] };
  const usable = (roleId) => {
    const role = member.guild.roles.cache.get(roleId) ?? null;
    if (role === null || role.managed || role.position >= ceiling) {
      outcome.skipped.push(roleId);
      return null;
    }
    return role;
  };
  for (const roleId of change.add) {
    const role = usable(roleId);
    if (role === null) continue;
    try {
      await member.roles.add(role, `Reached level ${level}`);
      outcome.added.push(roleId);
    } catch (error) {
      logger?.warn({ err: (0, import_errors.toError)(error), roleId }, "[LEVELLING] Failed to add a level reward role");
      outcome.skipped.push(roleId);
    }
  }
  for (const roleId of change.remove) {
    const role = usable(roleId);
    if (role === null) continue;
    try {
      await member.roles.remove(role, `Superseded at level ${level}`);
      outcome.removed.push(roleId);
    } catch (error) {
      logger?.warn({ err: (0, import_errors.toError)(error), roleId }, "[LEVELLING] Failed to remove a superseded reward role");
      outcome.skipped.push(roleId);
    }
  }
  return outcome;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyLevelRewards
});
//# sourceMappingURL=levellingActions.util.js.map