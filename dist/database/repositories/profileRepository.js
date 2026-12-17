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
var profileRepository_exports = {};
__export(profileRepository_exports, {
  deleteProfile: () => deleteProfile,
  findDirectMessage: () => findDirectMessage,
  getProfile: () => getProfile,
  logDirectMessage: () => logDirectMessage,
  saveProfile: () => saveProfile
});
module.exports = __toCommonJS(profileRepository_exports);
var import_moderation = require("../models/moderation.schema.js");
var import_profile = require("../models/profile.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
async function getProfile(userId) {
  return import_profile.Profile.findOne({ userId }).lean().exec();
}
async function saveProfile(userId, fields) {
  return import_profile.Profile.findOneAndUpdate({ userId }, { $set: fields }, UPSERT).exec();
}
async function deleteProfile(userId) {
  return (await import_profile.Profile.deleteOne({ userId }).exec()).deletedCount > 0;
}
async function logDirectMessage(entry) {
  await import_moderation.DmLog.updateOne(
    { messageId: entry.messageId },
    {
      $set: {
        authorId: entry.authorId,
        content: entry.content,
        hasAttachments: entry.attachmentUrls.length > 0,
        attachmentUrls: entry.attachmentUrls
      }
    },
    { upsert: true, setDefaultsOnInsert: true }
  ).exec();
}
async function findDirectMessage(messageId) {
  return import_moderation.DmLog.findOne({ messageId }, { authorId: 1, content: 1, attachmentUrls: 1, createdAt: 1 }).lean().exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  deleteProfile,
  findDirectMessage,
  getProfile,
  logDirectMessage,
  saveProfile
});
//# sourceMappingURL=profileRepository.js.map