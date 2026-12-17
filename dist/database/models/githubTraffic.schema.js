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
var githubTraffic_schema_exports = {};
__export(githubTraffic_schema_exports, {
  GitHubTrafficDay: () => GitHubTrafficDay
});
module.exports = __toCommonJS(githubTraffic_schema_exports);
var import_mongoose = require("mongoose");
const githubTrafficSchema = new import_mongoose.Schema({
  day: { type: String, required: true, unique: true },
  views: { type: Number, required: true, default: 0 },
  uniqueViews: { type: Number, required: true, default: 0 },
  clones: { type: Number, required: true, default: 0 },
  uniqueClones: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true }
});
githubTrafficSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const GitHubTrafficDay = (0, import_mongoose.model)("githubtraffic", githubTrafficSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GitHubTrafficDay
});
//# sourceMappingURL=githubTraffic.schema.js.map