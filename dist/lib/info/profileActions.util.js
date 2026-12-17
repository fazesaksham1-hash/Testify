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
var profileActions_util_exports = {};
__export(profileActions_util_exports, {
  profileProblem: () => profileProblem,
  saveOwnProfile: () => saveOwnProfile,
  toAccountProfile: () => toAccountProfile
});
module.exports = __toCommonJS(profileActions_util_exports);
var import_profileRepository = require("../../database/repositories/profileRepository.js");
var import_contentFilter = require("../moderation/contentFilter.util.js");
var import_shared = require("@testify/shared");
function profileProblem(fields, now = /* @__PURE__ */ new Date()) {
  const words = [fields.about, fields.favouriteSong, fields.favouriteGame, fields.hobbies];
  if (words.some((value) => value !== null && (0, import_contentFilter.containsProfanity)(value))) return "profanity";
  if (fields.birthday !== null && (0, import_shared.birthdayFrom)(fields.birthday, now) === null) return "birthday";
  return null;
}
async function saveOwnProfile(userId, fields) {
  return (0, import_profileRepository.saveProfile)(userId, {
    about: fields.about,
    favouriteSong: fields.favouriteSong,
    favouriteGame: fields.favouriteGame,
    hobbies: fields.hobbies,
    birthday: fields.birthday === null ? null : (0, import_shared.birthdayFrom)(fields.birthday)
  });
}
function toAccountProfile(profile) {
  return {
    about: profile.about,
    favouriteSong: profile.favouriteSong,
    favouriteGame: profile.favouriteGame ?? null,
    hobbies: profile.hobbies ?? null,
    birthday: (0, import_shared.birthdayText)(profile.birthday ?? null),
    updatedAt: profile.updatedAt.toISOString()
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  profileProblem,
  saveOwnProfile,
  toAccountProfile
});
//# sourceMappingURL=profileActions.util.js.map