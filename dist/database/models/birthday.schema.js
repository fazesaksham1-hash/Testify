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
var birthday_schema_exports = {};
__export(birthday_schema_exports, {
  BirthdaySettingsConfig: () => BirthdaySettingsConfig,
  SharedBirthday: () => SharedBirthday
});
module.exports = __toCommonJS(birthday_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const settingsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: false },
    channelId: { type: String, default: null },
    message: { type: String, default: import_shared.DEFAULT_BIRTHDAY_MESSAGE },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
const birthdaySchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    day: { type: Number, required: true, min: 1, max: 31 },
    month: { type: Number, required: true, min: 1, max: 12 },
    postedYear: { type: Number, default: null }
  },
  { timestamps: true }
);
birthdaySchema.index({ guildId: 1, userId: 1 }, { unique: true });
birthdaySchema.index({ month: 1, day: 1 });
const BirthdaySettingsConfig = (0, import_mongoose.model)("birthdaysettings", settingsSchema);
const SharedBirthday = (0, import_mongoose.model)("birthdays", birthdaySchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BirthdaySettingsConfig,
  SharedBirthday
});
//# sourceMappingURL=birthday.schema.js.map