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
var casinoHand_schema_exports = {};
__export(casinoHand_schema_exports, {
  CasinoHand: () => CasinoHand
});
module.exports = __toCommonJS(casinoHand_schema_exports);
var import_mongoose = require("mongoose");
const casinoHandSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    game: { type: String, required: true, enum: ["blackjack", "hilo"] },
    bet: { type: Number, required: true, min: 1 },
    staked: { type: Number, required: true, min: 1 },
    state: { type: import_mongoose.Schema.Types.Mixed, required: true },
    version: { type: Number, required: true, default: 0 },
    channelId: { type: String, default: null },
    messageId: { type: String, default: null },
    expiresAt: { type: Date, required: true, index: true }
  },
  { timestamps: true, minimize: false }
);
casinoHandSchema.index({ guildId: 1, userId: 1, game: 1 }, { unique: true });
const CasinoHand = (0, import_mongoose.model)("casinohands", casinoHandSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CasinoHand
});
//# sourceMappingURL=casinoHand.schema.js.map