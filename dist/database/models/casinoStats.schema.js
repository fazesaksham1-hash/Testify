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
var casinoStats_schema_exports = {};
__export(casinoStats_schema_exports, {
  CasinoStats: () => CasinoStats
});
module.exports = __toCommonJS(casinoStats_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const casinoStatsSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    game: { type: String, required: true, enum: import_shared.CASINO_GAMES },
    plays: { type: Number, required: true, default: 0 },
    wagered: { type: Number, required: true, default: 0 },
    returned: { type: Number, required: true, default: 0 },
    wins: { type: Number, required: true, default: 0 },
    losses: { type: Number, required: true, default: 0 },
    pushes: { type: Number, required: true, default: 0 },
    biggestWin: { type: Number, required: true, default: 0 },
    biggestBet: { type: Number, required: true, default: 0 }
  },
  { timestamps: true }
);
casinoStatsSchema.index({ guildId: 1, game: 1, userId: 1 }, { unique: true });
const CasinoStats = (0, import_mongoose.model)("casinostats", casinoStatsSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CasinoStats
});
//# sourceMappingURL=casinoStats.schema.js.map