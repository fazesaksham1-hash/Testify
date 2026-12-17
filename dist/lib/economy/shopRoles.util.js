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
var shopRoles_util_exports = {};
__export(shopRoles_util_exports, {
  buyShopRole: () => buyShopRole,
  readShopRoles: () => readShopRoles,
  rolesForSale: () => rolesForSale,
  sellShopRole: () => sellShopRole,
  withdrawShopRole: () => withdrawShopRole
});
module.exports = __toCommonJS(shopRoles_util_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_shopRoleRepository = require("../../database/repositories/shopRoleRepository.js");
var import_format = require("../format/format.util.js");
var import_roleReach = require("../roles/roleReach.util.js");
var import_shared = require("@testify/shared");
async function readShopRoles(guild) {
  const stored = await (0, import_shopRoleRepository.listShopRoles)(guild.id);
  return stored.map((entry) => {
    const role = guild.roles.cache.get(entry.roleId);
    return {
      roleId: entry.roleId,
      name: role?.name ?? null,
      colour: role === void 0 || role.hexColor === "#000000" ? null : role.hexColor,
      price: entry.price,
      problem: (0, import_roleReach.pickProblem)(role, guild)
    };
  });
}
async function rolesForSale(guild, member) {
  const roles = await readShopRoles(guild);
  return roles.filter((role) => role.name !== null).map((role) => ({
    roleId: role.roleId,
    name: role.name ?? "",
    price: role.price,
    held: member?.roles.cache.has(role.roleId) === true,
    problem: role.problem
  }));
}
function assertManagesRoles(actor) {
  if (actor !== void 0 && !actor.permissions.has(import_discord.PermissionFlagsBits.ManageRoles)) {
    throw new import_errors.UserFacingError("Changing which roles the shop sells needs the Manage Roles permission.");
  }
}
async function sellShopRole(guild, actor, roleId, price, updatedBy) {
  assertManagesRoles(actor);
  const problem = (0, import_roleReach.offerProblem)(actor, roleId, guild);
  if (problem !== null) throw new import_errors.UserFacingError(problem);
  if (price < import_shared.SHOP_ROLE_LIMITS.minPrice || price > import_shared.SHOP_ROLE_LIMITS.maxPrice) {
    throw new import_errors.UserFacingError(`A price is between 1 and ${(0, import_format.formatNumber)(import_shared.SHOP_ROLE_LIMITS.maxPrice)}.`);
  }
  if (await (0, import_shopRoleRepository.findShopRole)(guild.id, roleId) === null && await (0, import_shopRoleRepository.countShopRoles)(guild.id) >= import_shared.SHOP_ROLE_LIMITS.max) {
    throw new import_errors.UserFacingError(`The shop already sells ${String(import_shared.SHOP_ROLE_LIMITS.max)} roles. Take one off first.`);
  }
  await (0, import_shopRoleRepository.saveShopRole)(guild.id, roleId, price, updatedBy);
  return readShopRoles(guild);
}
async function withdrawShopRole(guild, actor, roleId) {
  assertManagesRoles(actor);
  if (!await (0, import_shopRoleRepository.removeShopRole)(guild.id, roleId)) throw new import_errors.UserFacingError("That role is not on sale.");
  return readShopRoles(guild);
}
const buying = /* @__PURE__ */ new Set();
async function buyShopRole(guild, member, roleId) {
  const key = `${guild.id}:${member.id}:${roleId}`;
  if (buying.has(key)) throw new import_errors.UserFacingError("That purchase is already going through.");
  buying.add(key);
  try {
    return await chargeForRole(guild, member, roleId);
  } finally {
    buying.delete(key);
  }
}
async function chargeForRole(guild, member, roleId) {
  const entry = await (0, import_shopRoleRepository.findShopRole)(guild.id, roleId);
  if (entry === null) throw new import_errors.UserFacingError("That role is no longer for sale.");
  const role = guild.roles.cache.get(roleId);
  const problem = (0, import_roleReach.pickProblem)(role, guild);
  if (problem !== null || role === void 0) throw new import_errors.UserFacingError(problem ?? "That role is no longer for sale.");
  if (member.roles.cache.has(roleId)) throw new import_errors.UserFacingError("You already have that role.");
  if (!await (0, import_economyRepository.debitWallet)(guild.id, member.id, entry.price)) {
    throw new import_errors.UserFacingError("You cannot afford that any more.");
  }
  try {
    await member.roles.add(role, "Bought in the shop");
  } catch {
    await (0, import_economyRepository.adjustWallet)(guild.id, member.id, entry.price);
    throw new import_errors.UserFacingError("Discord refused the role, so your money has been given back.");
  }
  return `You bought the **${role.name}** role for **${(0, import_format.formatNumber)(entry.price)}**.`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buyShopRole,
  readShopRoles,
  rolesForSale,
  sellShopRole,
  withdrawShopRole
});
//# sourceMappingURL=shopRoles.util.js.map