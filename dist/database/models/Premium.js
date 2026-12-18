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
var Premium_exports = {};
__export(Premium_exports, {
  PremiumModel: () => PremiumModel,
  isPremiumActive: () => isPremiumActive
});
module.exports = __toCommonJS(Premium_exports);
var import_mongoose = require("mongoose");
const premiumSchema = new import_mongoose.Schema({
  targetId: { type: String, required: true, unique: true },
  // Server (Guild) ID ya User ID
  expiresAt: { type: Date, required: true },
  planName: { type: String, default: "Velox Premium" },
  reminded: { type: Boolean, default: false }
});
const PremiumModel = (0, import_mongoose.model)("Premium", premiumSchema);
async function isPremiumActive(targetId) {
  if (!targetId) return false;
  const record = await PremiumModel.findOne({ targetId });
  if (!record) return false;
  if (record.expiresAt.getTime() < Date.now()) {
    await PremiumModel.deleteOne({ targetId });
    return false;
  }
  return true;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PremiumModel,
  isPremiumActive
});
//# sourceMappingURL=Premium.js.map