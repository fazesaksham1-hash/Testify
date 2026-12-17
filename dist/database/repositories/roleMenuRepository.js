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
var roleMenuRepository_exports = {};
__export(roleMenuRepository_exports, {
  countRoleMenus: () => countRoleMenus,
  createRoleMenu: () => createRoleMenu,
  deleteRoleMenu: () => deleteRoleMenu,
  findRoleMenu: () => findRoleMenu,
  listRoleMenus: () => listRoleMenus,
  purgeRoleMenus: () => purgeRoleMenus,
  setRoleMenuMessage: () => setRoleMenuMessage,
  updateRoleMenu: () => updateRoleMenu
});
module.exports = __toCommonJS(roleMenuRepository_exports);
var import_roleMenu = require("../models/roleMenu.schema.js");
var import_recordFilter = require("../recordFilter.util.js");
function toMenu(row) {
  return {
    id: row._id.toString(),
    guildId: row.guildId,
    channelId: row.channelId,
    messageId: row.messageId ?? null,
    title: row.title,
    description: row.description,
    roleIds: row.roleIds,
    mode: row.mode,
    updatedBy: row.updatedBy ?? null
  };
}
async function listRoleMenus(guildId) {
  const rows = await import_roleMenu.RoleMenu.find({ guildId }).sort({ createdAt: 1 }).lean().exec();
  return rows.map(toMenu);
}
async function countRoleMenus(guildId) {
  return import_roleMenu.RoleMenu.countDocuments({ guildId }).exec();
}
async function findRoleMenu(guildId, menuId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, menuId);
  if (filter === null) return null;
  const row = await import_roleMenu.RoleMenu.findOne(filter).lean().exec();
  return row === null ? null : toMenu(row);
}
async function createRoleMenu(guildId, fields, updatedBy) {
  const doc = await import_roleMenu.RoleMenu.create({ guildId, ...fields, messageId: null, updatedBy });
  return toMenu(doc.toObject());
}
async function updateRoleMenu(guildId, menuId, fields, updatedBy) {
  const filter = (0, import_recordFilter.recordIn)(guildId, menuId);
  if (filter === null) return null;
  const row = await import_roleMenu.RoleMenu.findOneAndUpdate(filter, { $set: { ...fields, updatedBy } }, { returnDocument: "after" }).lean().exec();
  return row === null ? null : toMenu(row);
}
async function setRoleMenuMessage(guildId, menuId, messageId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, menuId);
  if (filter === null) return;
  await import_roleMenu.RoleMenu.updateOne(filter, { $set: { messageId } }).exec();
}
async function deleteRoleMenu(guildId, menuId) {
  const filter = (0, import_recordFilter.recordIn)(guildId, menuId);
  if (filter === null) return null;
  const row = await import_roleMenu.RoleMenu.findOneAndDelete(filter).lean().exec();
  return row === null ? null : toMenu(row);
}
async function purgeRoleMenus(guildId) {
  await import_roleMenu.RoleMenu.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  countRoleMenus,
  createRoleMenu,
  deleteRoleMenu,
  findRoleMenu,
  listRoleMenus,
  purgeRoleMenus,
  setRoleMenuMessage,
  updateRoleMenu
});
//# sourceMappingURL=roleMenuRepository.js.map