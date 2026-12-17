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
var autoRoleRepository_exports = {};
__export(autoRoleRepository_exports, {
  getAutoRoles: () => getAutoRoles,
  purgeAutoRoles: () => purgeAutoRoles,
  setAutoRoles: () => setAutoRoles
});
module.exports = __toCommonJS(autoRoleRepository_exports);
var import_autoRole = require("../models/autoRole.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getAutoRoles(guildId) {
  return import_autoRole.AutoRole.findOne({ guildId }).lean().exec();
}
async function setAutoRoles(guildId, roleIds) {
  return import_autoRole.AutoRole.findOneAndUpdate({ guildId }, { $set: { roleIds } }, UPSERT).exec();
}
async function purgeAutoRoles(guildId) {
  await import_autoRole.AutoRole.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getAutoRoles,
  purgeAutoRoles,
  setAutoRoles
});
//# sourceMappingURL=autoRoleRepository.js.map