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
var roleMenuActions_util_exports = {};
__export(roleMenuActions_util_exports, {
  applyRolePicks: () => applyRolePicks,
  changeRoleMenu: () => changeRoleMenu,
  offeredRoles: () => offeredRoles,
  publishRoleMenu: () => publishRoleMenu,
  readRoleMenus: () => readRoleMenus,
  splitOffer: () => splitOffer,
  takeDownRoleMenu: () => takeDownRoleMenu
});
module.exports = __toCommonJS(roleMenuActions_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_roleMenuRepository = require("../../database/repositories/roleMenuRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_roleMenuPanel = require("./roleMenuPanel.util.js");
var import_roleReach = require("./roleReach.util.js");
var import_shared = require("@testify/shared");
const MENU_GONE = "That role menu has been deleted.";
async function readRoleMenus(guild) {
  const menus = await (0, import_roleMenuRepository.listRoleMenus)(guild.id);
  return {
    menus: menus.map((menu) => ({
      id: menu.id,
      channelId: menu.channelId,
      title: menu.title,
      description: menu.description,
      roleIds: menu.roleIds,
      mode: menu.mode,
      posted: menu.messageId !== null,
      canSend: (0, import_channels.canPostIn)(guild, menu.channelId)
    })),
    limit: import_shared.ROLE_MENU_LIMITS.maxPerGuild
  };
}
async function publishRoleMenu(guild, menu) {
  if (menu.roleIds.length === 0) throw new import_errors.UserFacingError("Pick at least one role to offer before posting.");
  const channel = await guild.channels.fetch(menu.channelId).catch(() => null);
  if (channel?.isSendable() !== true) {
    throw new import_errors.UserFacingError("I cannot post in that channel. Pick another one, or let me send messages there.");
  }
  const payload = (0, import_roleMenuPanel.roleMenuPost)(menu);
  if (menu.messageId !== null) {
    const existing = await channel.messages.fetch(menu.messageId).catch(() => null);
    if (existing !== null) {
      await existing.edit(payload);
      return existing.id;
    }
  }
  const sent = await channel.send(payload);
  await (0, import_roleMenuRepository.setRoleMenuMessage)(guild.id, menu.id, sent.id);
  return sent.id;
}
async function takeDownRoleMenu(guild, menu) {
  if (menu.messageId === null) return;
  const channel = await guild.channels.fetch(menu.channelId).catch(() => null);
  if (channel?.isTextBased() === true) {
    await channel.messages.delete(menu.messageId).catch(() => void 0);
  }
  await (0, import_roleMenuRepository.setRoleMenuMessage)(guild.id, menu.id, null);
}
async function changeRoleMenu(guild, menu, fields, updatedBy) {
  const wasPosted = menu.messageId !== null;
  if (wasPosted && fields.channelId !== void 0 && fields.channelId !== menu.channelId) {
    await takeDownRoleMenu(guild, menu);
  }
  const updated = await (0, import_roleMenuRepository.updateRoleMenu)(guild.id, menu.id, fields, updatedBy);
  if (updated === null) throw new import_errors.UserFacingError(MENU_GONE);
  if (!wasPosted || updated.roleIds.length === 0) return { menu: updated, note: null };
  try {
    const messageId = await publishRoleMenu(guild, updated);
    return { menu: { ...updated, messageId }, note: null };
  } catch (error) {
    if (error instanceof import_errors.UserFacingError) {
      return { menu: updated, note: `Saved, but the post was not updated. ${error.message}` };
    }
    throw error;
  }
}
function offeredRoles(guild, menu, member) {
  return menu.roleIds.map((roleId) => {
    const role = guild.roles.cache.get(roleId);
    return {
      id: roleId,
      name: role?.name ?? "Deleted role",
      held: member.roles.cache.has(roleId),
      available: (0, import_roleReach.pickProblem)(role, guild) === null
    };
  });
}
async function applyRolePicks(guild, menu, member, picked) {
  const offered = offeredRoles(guild, menu, member);
  const available = new Set(offered.filter((role) => role.available).map((role) => role.id));
  let wanted = picked.filter((roleId) => menu.roleIds.includes(roleId));
  if (menu.mode === "one") wanted = wanted.slice(0, 1);
  const outcome = {
    added: [],
    removed: [],
    refused: wanted.filter((roleId) => !available.has(roleId))
  };
  for (const role of offered) {
    if (!available.has(role.id)) continue;
    const want = wanted.includes(role.id);
    if (want && !role.held) outcome.added.push(role.id);
    if (!want && role.held) outcome.removed.push(role.id);
  }
  const reason = `Role menu: ${menu.title}`;
  try {
    if (outcome.added.length > 0) await member.roles.add(outcome.added, reason);
    if (outcome.removed.length > 0) await member.roles.remove(outcome.removed, reason);
  } catch (error) {
    if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.MissingPermissions) {
      throw new import_errors.UserFacingError(
        "I need the Manage Roles permission to change your roles. Ask a manager to check mine."
      );
    }
    throw error;
  }
  return outcome;
}
function splitOffer(roleIds, problemOf) {
  const kept = [];
  const refused = [];
  for (const roleId of roleIds) {
    const problem = problemOf(roleId);
    if (problem === null) kept.push(roleId);
    else refused.push(problem);
  }
  return { kept: kept.slice(0, import_shared.ROLE_MENU_LIMITS.maxRoles), refused };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  applyRolePicks,
  changeRoleMenu,
  offeredRoles,
  publishRoleMenu,
  readRoleMenus,
  splitOffer,
  takeDownRoleMenu
});
//# sourceMappingURL=roleMenuActions.util.js.map