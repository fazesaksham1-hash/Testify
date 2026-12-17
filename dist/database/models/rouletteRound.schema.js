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
var rouletteRound_schema_exports = {};
__export(rouletteRound_schema_exports, {
  RouletteRound: () => RouletteRound
});
module.exports = __toCommonJS(rouletteRound_schema_exports);
var import_mongoose = require("mongoose");
const rouletteRoundSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    hostId: { type: String, required: true },
    hostName: { type: String, default: "" },
    private: { type: Boolean, default: false },
    chip: { type: Number, required: true, min: 1 },
    status: { type: String, required: true, enum: ["betting", "spinning", "settled"], default: "betting" },
    closesAt: { type: Date, default: null },
    pocket: { type: Number, default: null },
    players: { type: import_mongoose.Schema.Types.Mixed, required: true, default: {} },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true, minimize: false }
);
rouletteRoundSchema.index({ status: 1, closesAt: 1 });
rouletteRoundSchema.index({ channelId: 1, status: 1, updatedAt: -1 });
rouletteRoundSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
rouletteRoundSchema.index(
  { messageId: 1 },
  { unique: true, partialFilterExpression: { status: "betting", messageId: { $type: "string" } } }
);
const RouletteRound = (0, import_mongoose.model)("rouletterounds", rouletteRoundSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RouletteRound
});
//# sourceMappingURL=rouletteRound.schema.js.map