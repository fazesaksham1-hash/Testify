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
var antiLinkRepository_exports = {};
__export(antiLinkRepository_exports, {
  disableAntiLink: () => disableAntiLink,
  getAntiLink: () => getAntiLink,
  purgeAntiLink: () => purgeAntiLink,
  setAntiLink: () => setAntiLink
});
module.exports = __toCommonJS(antiLinkRepository_exports);
var import_antiLink = require("../models/antiLink.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getAntiLink(guildId) {
  return import_antiLink.AntiLink.findOne({ guildId }).lean().exec();
}
async function setAntiLink(guildId, bypassPermission) {
  return import_antiLink.AntiLink.findOneAndUpdate(
    { guildId },
    { $set: { bypassPermission } },
    UPSERT
  ).exec();
}
async function disableAntiLink(guildId) {
  return (await import_antiLink.AntiLink.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function purgeAntiLink(guildId) {
  await import_antiLink.AntiLink.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  disableAntiLink,
  getAntiLink,
  purgeAntiLink,
  setAntiLink
});
//# sourceMappingURL=antiLinkRepository.js.map