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
var birthdayRepository_exports = {};
__export(birthdayRepository_exports, {
  birthdaysDue: () => birthdaysDue,
  claimBirthday: () => claimBirthday,
  countBirthdays: () => countBirthdays,
  forgetBirthday: () => forgetBirthday,
  getBirthdaySettings: () => getBirthdaySettings,
  listBirthdays: () => listBirthdays,
  purgeBirthdays: () => purgeBirthdays,
  releaseBirthday: () => releaseBirthday,
  saveBirthdaySettings: () => saveBirthdaySettings,
  shareBirthday: () => shareBirthday
});
module.exports = __toCommonJS(birthdayRepository_exports);
var import_birthday = require("../models/birthday.schema.js");
const SETTINGS = "enabled channelId message";
const BIRTHDAY = "guildId userId username day month";
async function getBirthdaySettings(guildId) {
  return import_birthday.BirthdaySettingsConfig.findOne({ guildId }).select(SETTINGS).lean().exec();
}
async function saveBirthdaySettings(guildId, changes, updatedBy) {
  return import_birthday.BirthdaySettingsConfig.findOneAndUpdate(
    { guildId },
    { $set: { ...changes, updatedBy } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select(SETTINGS).lean().exec();
}
async function shareBirthday(guildId, userId, username, day, month) {
  return import_birthday.SharedBirthday.findOneAndUpdate(
    { guildId, userId },
    { $set: { username, day, month } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).select(BIRTHDAY).lean().exec();
}
async function forgetBirthday(guildId, userId) {
  return (await import_birthday.SharedBirthday.deleteOne({ guildId, userId }).exec()).deletedCount > 0;
}
async function listBirthdays(guildId) {
  return import_birthday.SharedBirthday.find({ guildId }).select(BIRTHDAY).lean().exec();
}
async function countBirthdays(guildId) {
  return import_birthday.SharedBirthday.countDocuments({ guildId }).exec();
}
async function birthdaysDue(dates, year) {
  if (dates.length === 0) return [];
  return import_birthday.SharedBirthday.find({ $or: dates.map(({ day, month }) => ({ day, month })), postedYear: { $ne: year } }).select(BIRTHDAY).lean().exec();
}
async function claimBirthday(guildId, userId, year) {
  const { modifiedCount } = await import_birthday.SharedBirthday.updateOne(
    { guildId, userId, postedYear: { $ne: year } },
    { $set: { postedYear: year } }
  ).exec();
  return modifiedCount > 0;
}
async function releaseBirthday(guildId, userId, year) {
  await import_birthday.SharedBirthday.updateOne({ guildId, userId, postedYear: year }, { $set: { postedYear: null } }).exec();
}
async function purgeBirthdays(guildId) {
  await Promise.all([
    import_birthday.BirthdaySettingsConfig.deleteMany({ guildId }).exec(),
    import_birthday.SharedBirthday.deleteMany({ guildId }).exec()
  ]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  birthdaysDue,
  claimBirthday,
  countBirthdays,
  forgetBirthday,
  getBirthdaySettings,
  listBirthdays,
  purgeBirthdays,
  releaseBirthday,
  saveBirthdaySettings,
  shareBirthday
});
//# sourceMappingURL=birthdayRepository.js.map