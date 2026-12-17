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
var welcome_schema_exports = {};
__export(welcome_schema_exports, {
  Welcome: () => Welcome
});
module.exports = __toCommonJS(welcome_schema_exports);
var import_mongoose = require("mongoose");
const welcomeBackgroundSchema = new import_mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    name: { type: String, required: true }
  },
  { _id: false }
);
const welcomeSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    channelId: { type: String, required: true },
    message: { type: String, required: true },
    isEmbed: { type: Boolean, required: true, default: false },
    style: { type: String, enum: ["text", "embed", "card"], default: "card" },
    background: { type: welcomeBackgroundSchema, default: null }
  },
  { timestamps: true }
);
const Welcome = (0, import_mongoose.model)("WelcomeMessage", welcomeSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Welcome
});
//# sourceMappingURL=welcome.schema.js.map