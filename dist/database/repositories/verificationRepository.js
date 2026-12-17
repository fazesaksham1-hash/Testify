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
var verificationRepository_exports = {};
__export(verificationRepository_exports, {
  deleteVerifyConfig: () => deleteVerifyConfig,
  getPendingCode: () => getPendingCode,
  getVerifyConfig: () => getVerifyConfig,
  isVerified: () => isVerified,
  issueCode: () => issueCode,
  markVerified: () => markVerified,
  saveVerifyConfig: () => saveVerifyConfig
});
module.exports = __toCommonJS(verificationRepository_exports);
var import_node_crypto = require("node:crypto");
var import_verification = require("../models/verification.schema.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function generateCode(length = 6) {
  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += CODE_ALPHABET[(0, import_node_crypto.randomInt)(CODE_ALPHABET.length)];
  }
  return code;
}
async function getVerifyConfig(guildId) {
  return import_verification.VerifyConfig.findOne({ guildId }).lean().exec();
}
async function saveVerifyConfig(guildId, fields) {
  return import_verification.VerifyConfig.findOneAndUpdate({ guildId }, { $set: fields }, UPSERT).exec();
}
async function deleteVerifyConfig(guildId) {
  await import_verification.PendingVerify.deleteMany({ guildId }).exec();
  return (await import_verification.VerifyConfig.deleteOne({ guildId }).exec()).deletedCount > 0;
}
async function markVerified(guildId, userId) {
  await import_verification.VerifyConfig.updateOne({ guildId }, { $addToSet: { verifiedIds: userId } }).exec();
  await import_verification.PendingVerify.deleteOne({ guildId, userId }).exec();
}
async function isVerified(guildId, userId) {
  return await import_verification.VerifyConfig.exists({ guildId, verifiedIds: userId }) !== null;
}
async function issueCode(guildId, userId) {
  const code = generateCode();
  await import_verification.PendingVerify.findOneAndUpdate({ guildId, userId }, { $set: { code, createdAt: /* @__PURE__ */ new Date() } }, UPSERT).exec();
  return code;
}
async function getPendingCode(guildId, userId) {
  return import_verification.PendingVerify.findOne({ guildId, userId }).lean().exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  deleteVerifyConfig,
  getPendingCode,
  getVerifyConfig,
  isVerified,
  issueCode,
  markVerified,
  saveVerifyConfig
});
//# sourceMappingURL=verificationRepository.js.map