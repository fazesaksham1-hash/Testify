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
var sticky_schema_exports = {};
__export(sticky_schema_exports, {
  Sticky: () => Sticky
});
module.exports = __toCommonJS(sticky_schema_exports);
var import_mongoose = require("mongoose");
const stickySchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    message: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    cap: { type: Number, required: true, default: 5 },
    lastMessageId: { type: String, default: null }
  },
  { timestamps: true }
);
stickySchema.index({ guildId: 1, channelId: 1 }, { unique: true });
const Sticky = (0, import_mongoose.model)("stickyschema", stickySchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Sticky
});
//# sourceMappingURL=sticky.schema.js.map