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
var roleMenus_exports = {};
__export(roleMenus_exports, {
  roleMenus: () => roleMenus
});
module.exports = __toCommonJS(roleMenus_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_roleMenuRepository = require("../../database/repositories/roleMenuRepository.js");
var import_roles = require("../../lib/roles/index.js");
var import_shared = require("@testify/shared");
const roleMenus = new import_hono.Hono();
roleMenus.use("*", import_session.requireGuild);
const manageRoles = (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageRoles);
async function menuOf(context, guild) {
  const { menuId } = (0, import_validate.parseParams)(context, import_shared.roleMenuParams);
  const menu = await (0, import_roleMenuRepository.findRoleMenu)(guild.id, menuId);
  if (menu === null) throw (0, import_errors.notFound)("role_menu_not_found", "There is no role menu with that id in this server.");
  return menu;
}
roleMenus.get("/", async (context) => context.json(await (0, import_roles.readRoleMenus)((0, import_context.guildOf)(context))));
roleMenus.post("/", manageRoles, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.roleMenuBody);
  (0, import_reach.requireGrantable)(context, body.roleIds, import_roles.offerProblem);
  if (await (0, import_roleMenuRepository.countRoleMenus)(guild.id) >= import_shared.ROLE_MENU_LIMITS.maxPerGuild) {
    throw (0, import_errors.badRequest)("That is as many menus as a server can have. Delete one to make another.");
  }
  await (0, import_roleMenuRepository.createRoleMenu)(guild.id, body, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, { action: "roleMenu.create", summary: `Made the role menu ${body.title}` });
  return context.json(await (0, import_roles.readRoleMenus)(guild));
});
roleMenus.put("/:menuId", manageRoles, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const menu = await menuOf(context, guild);
  const body = await (0, import_validate.parseBody)(context, import_shared.roleMenuBody);
  (0, import_reach.requireGrantable)(context, body.roleIds, import_roles.offerProblem);
  const result = await (0, import_roles.changeRoleMenu)(guild, menu, body, context.get("session")?.userId ?? null);
  await (0, import_audit.auditChange)(context, { action: "roleMenu.update", summary: `Changed the role menu ${body.title}` });
  if (result.note !== null) throw (0, import_errors.badRequest)(result.note);
  return context.json(await (0, import_roles.readRoleMenus)(guild));
});
roleMenus.post("/:menuId/publish", manageRoles, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const menu = await menuOf(context, guild);
  await (0, import_roles.publishRoleMenu)(guild, menu);
  await (0, import_audit.auditChange)(context, { action: "roleMenu.publish", summary: `Posted the role menu ${menu.title}` });
  return context.json(await (0, import_roles.readRoleMenus)(guild));
});
roleMenus.delete("/:menuId", manageRoles, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const menu = await menuOf(context, guild);
  await (0, import_roles.takeDownRoleMenu)(guild, menu);
  await (0, import_roleMenuRepository.deleteRoleMenu)(guild.id, menu.id);
  await (0, import_audit.auditChange)(context, { action: "roleMenu.delete", summary: `Deleted the role menu ${menu.title}` });
  return context.json(await (0, import_roles.readRoleMenus)(guild));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  roleMenus
});
//# sourceMappingURL=roleMenus.js.map