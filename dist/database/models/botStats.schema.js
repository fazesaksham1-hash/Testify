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
var botStats_schema_exports = {};
__export(botStats_schema_exports, {
  FixedStats: () => FixedStats
});
module.exports = __toCommonJS(botStats_schema_exports);
var import_mongoose = require("mongoose");
const fixedStatsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true },
    userId: { type: String, required: true }
  },
  { timestamps: true }
);
const FixedStats = (0, import_mongoose.model)("guildChannelSchema", fixedStatsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FixedStats
});
//# sourceMappingURL=botStats.schema.js.map