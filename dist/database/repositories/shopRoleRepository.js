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
var shopRoleRepository_exports = {};
__export(shopRoleRepository_exports, {
  countShopRoles: () => countShopRoles,
  findShopRole: () => findShopRole,
  listShopRoles: () => listShopRoles,
  purgeShopRoles: () => purgeShopRoles,
  removeShopRole: () => removeShopRole,
  saveShopRole: () => saveShopRole
});
module.exports = __toCommonJS(shopRoleRepository_exports);
var import_shopRole = require("../models/shopRole.schema.js");
async function listShopRoles(guildId) {
  return import_shopRole.ShopRoleEntry.find({ guildId }).sort({ price: 1, roleId: 1 }).select("roleId price").lean().exec();
}
async function findShopRole(guildId, roleId) {
  return import_shopRole.ShopRoleEntry.findOne({ guildId, roleId }).select("roleId price").lean().exec();
}
async function saveShopRole(guildId, roleId, price, updatedBy) {
  await import_shopRole.ShopRoleEntry.updateOne({ guildId, roleId }, { $set: { price, updatedBy } }, { upsert: true }).exec();
}
async function removeShopRole(guildId, roleId) {
  const result = await import_shopRole.ShopRoleEntry.deleteOne({ guildId, roleId }).exec();
  return result.deletedCount > 0;
}
async function countShopRoles(guildId) {
  return import_shopRole.ShopRoleEntry.countDocuments({ guildId }).exec();
}
async function purgeShopRoles(guildId) {
  await import_shopRole.ShopRoleEntry.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countShopRoles,
  findShopRole,
  listShopRoles,
  purgeShopRoles,
  removeShopRole,
  saveShopRole
});
//# sourceMappingURL=shopRoleRepository.js.map