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
var goodbyeRepository_exports = {};
__export(goodbyeRepository_exports, {
  getGoodbyeSettings: () => getGoodbyeSettings,
  purgeGoodbye: () => purgeGoodbye,
  saveGoodbyeSettings: () => saveGoodbyeSettings
});
module.exports = __toCommonJS(goodbyeRepository_exports);
var import_goodbye = require("../models/goodbye.schema.js");
const FIELDS = "enabled channelId message style";
async function getGoodbyeSettings(guildId) {
  return import_goodbye.GoodbyeSettingsConfig.findOne({ guildId }).select(FIELDS).lean().exec();
}
async function saveGoodbyeSettings(guildId, changes, updatedBy) {
  return import_goodbye.GoodbyeSettingsConfig.findOneAndUpdate(
    { guildId },
    { $set: { ...changes, updatedBy } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select(FIELDS).lean().exec();
}
async function purgeGoodbye(guildId) {
  await import_goodbye.GoodbyeSettingsConfig.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getGoodbyeSettings,
  purgeGoodbye,
  saveGoodbyeSettings
});
//# sourceMappingURL=goodbyeRepository.js.map