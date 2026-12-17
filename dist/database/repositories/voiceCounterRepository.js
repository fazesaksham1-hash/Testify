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
var voiceCounterRepository_exports = {};
__export(voiceCounterRepository_exports, {
  getVoiceCounter: () => getVoiceCounter,
  purgeVoiceCounter: () => purgeVoiceCounter,
  setVoiceCounter: () => setVoiceCounter
});
module.exports = __toCommonJS(voiceCounterRepository_exports);
var import_voiceCounter = require("../models/voiceCounter.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getVoiceCounter(guildId) {
  return import_voiceCounter.VoiceCounter.findOne({ guildId }).lean().exec();
}
async function setVoiceCounter(guildId, fields) {
  return import_voiceCounter.VoiceCounter.findOneAndUpdate({ guildId }, { $set: fields }, UPSERT).exec();
}
async function purgeVoiceCounter(guildId) {
  await import_voiceCounter.VoiceCounter.deleteMany({ guildId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getVoiceCounter,
  purgeVoiceCounter,
  setVoiceCounter
});
//# sourceMappingURL=voiceCounterRepository.js.map