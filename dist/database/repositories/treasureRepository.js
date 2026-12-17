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
var treasureRepository_exports = {};
__export(treasureRepository_exports, {
  getTreasureConfig: () => getTreasureConfig,
  purgeTreasure: () => purgeTreasure,
  saveTreasureConfig: () => saveTreasureConfig
});
module.exports = __toCommonJS(treasureRepository_exports);
var import_treasure = require("../models/treasure.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getTreasureConfig(guildId) {
  return import_treasure.TreasureConfig.findOne({ guildId }).lean().exec();
}
async function saveTreasureConfig(guildId, fields) {
  return import_treasure.TreasureConfig.findOneAndUpdate(
    { guildId },
    { $set: fields, $setOnInsert: { guildId, createdBy: fields.lastModifiedBy } },
    UPSERT
  ).exec();
}
async function purgeTreasure(guildId) {
  await import_treasure.TreasureConfig.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getTreasureConfig,
  purgeTreasure,
  saveTreasureConfig
});
//# sourceMappingURL=treasureRepository.js.map