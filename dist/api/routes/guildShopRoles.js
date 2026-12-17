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
var guildShopRoles_exports = {};
__export(guildShopRoles_exports, {
  guildShopRoles: () => guildShopRoles
});
module.exports = __toCommonJS(guildShopRoles_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_economy = require("../../lib/economy/index.js");
var import_roles = require("../../lib/roles/index.js");
var import_shared = require("@testify/shared");
const guildShopRoles = new import_hono.Hono();
const manageRoles = (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageRoles);
guildShopRoles.use("*", import_session.requireGuild);
guildShopRoles.get(
  "/",
  async (context) => context.json({
    roles: await (0, import_economy.readShopRoles)((0, import_context.guildOf)(context)),
    canManage: (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.ManageRoles)
  })
);
guildShopRoles.put("/:roleId", manageRoles, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { roleId } = (0, import_validate.parseParams)(context, import_shared.shopRoleParams);
  const { price } = await (0, import_validate.parseBody)(context, import_shared.shopRoleBody);
  (0, import_reach.requireGrantable)(context, [roleId], import_roles.offerProblem);
  const roles = await (0, import_economy.sellShopRole)(guild, (0, import_context.readerOf)(context), roleId, price, context.get("session")?.userId ?? null);
  const name = guild.roles.cache.get(roleId)?.name ?? "a role";
  await (0, import_audit.auditChange)(context, { action: "shopRole.update", summary: `Put ${name} on sale in the shop` });
  return context.json({ roles, canManage: true });
});
guildShopRoles.delete("/:roleId", manageRoles, async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const { roleId } = (0, import_validate.parseParams)(context, import_shared.shopRoleParams);
  const roles = await (0, import_economy.withdrawShopRole)(guild, (0, import_context.readerOf)(context), roleId);
  const name = guild.roles.cache.get(roleId)?.name ?? "a role";
  await (0, import_audit.auditChange)(context, { action: "shopRole.remove", summary: `Took ${name} off sale in the shop` });
  return context.json({ roles, canManage: true });
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  guildShopRoles
});
//# sourceMappingURL=guildShopRoles.js.map