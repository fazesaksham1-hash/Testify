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
var voiceCounter_schema_exports = {};
__export(voiceCounter_schema_exports, {
  VoiceCounter: () => VoiceCounter
});
module.exports = __toCommonJS(voiceCounter_schema_exports);
var import_mongoose = require("mongoose");
const voiceCounterSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    memberChannelId: { type: String, default: null },
    botChannelId: { type: String, default: null }
  },
  { timestamps: true }
);
const VoiceCounter = (0, import_mongoose.model)("voiceChannelSchema", voiceCounterSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  VoiceCounter
});
//# sourceMappingURL=voiceCounter.schema.js.map