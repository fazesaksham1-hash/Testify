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
var autoResponder_schema_exports = {};
__export(autoResponder_schema_exports, {
  AutoResponderEntry: () => AutoResponderEntry
});
module.exports = __toCommonJS(autoResponder_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const autoResponderSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    trigger: { type: String, required: true },
    key: { type: String, required: true },
    match: { type: String, enum: import_shared.AUTO_RESPONDER_MATCHES, default: "word" },
    reply: { type: String, required: true },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
autoResponderSchema.index({ guildId: 1, key: 1 }, { unique: true });
const AutoResponderEntry = (0, import_mongoose.model)("autoresponders", autoResponderSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AutoResponderEntry
});
//# sourceMappingURL=autoResponder.schema.js.map