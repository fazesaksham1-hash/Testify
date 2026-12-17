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
var welcomeRepository_exports = {};
__export(welcomeRepository_exports, {
  disableWelcome: () => disableWelcome,
  getWelcome: () => getWelcome,
  purgeWelcome: () => purgeWelcome,
  saveWelcome: () => saveWelcome
});
module.exports = __toCommonJS(welcomeRepository_exports);
var import_welcome = require("../models/welcome.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getWelcome(guildId) {
  return import_welcome.Welcome.findOne({ guildId }).lean().exec();
}
async function saveWelcome(guildId, patch) {
  return import_welcome.Welcome.findOneAndUpdate({ guildId }, { $set: patch }, UPSERT).exec();
}
async function disableWelcome(guildId) {
  return (await import_welcome.Welcome.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function purgeWelcome(guildId) {
  await import_welcome.Welcome.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  disableWelcome,
  getWelcome,
  purgeWelcome,
  saveWelcome
});
//# sourceMappingURL=welcomeRepository.js.map