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
var profile_schema_exports = {};
__export(profile_schema_exports, {
  Profile: () => Profile
});
module.exports = __toCommonJS(profile_schema_exports);
var import_mongoose = require("mongoose");
const profileSchema = new import_mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    favouriteSong: { type: String, required: true },
    about: { type: String, required: true },
    birthday: { type: Date, default: null },
    hobbies: { type: String, default: null },
    favouriteGame: { type: String, default: null }
  },
  { timestamps: true }
);
const Profile = (0, import_mongoose.model)("Profile", profileSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Profile
});
//# sourceMappingURL=profile.schema.js.map