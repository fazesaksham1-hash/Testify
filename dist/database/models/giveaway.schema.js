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
var giveaway_schema_exports = {};
__export(giveaway_schema_exports, {
  Giveaway: () => Giveaway
});
module.exports = __toCommonJS(giveaway_schema_exports);
var import_mongoose = require("mongoose");
const giveawaySchema = new import_mongoose.Schema(
  {
    messageId: { type: String, required: true },
    channelId: { type: String, required: true },
    guildId: { type: String, required: true },
    startAt: { type: Number, required: true },
    endAt: { type: Number, required: true },
    ended: { type: Boolean, required: true, default: false },
    winnerCount: { type: Number, required: true, default: 1 },
    prize: { type: String, required: true },
    hostedBy: String,
    winnerIds: { type: [String], default: void 0 },
    isDrop: Boolean,
    botsCanWin: Boolean,
    thumbnail: String,
    image: String,
    messages: import_mongoose.SchemaTypes.Mixed,
    extraData: import_mongoose.SchemaTypes.Mixed,
    lastChance: import_mongoose.SchemaTypes.Mixed,
    pauseOptions: import_mongoose.SchemaTypes.Mixed,
    allowedMentions: import_mongoose.SchemaTypes.Mixed,
    embedColor: import_mongoose.SchemaTypes.Mixed,
    embedColorEnd: import_mongoose.SchemaTypes.Mixed,
    reaction: import_mongoose.SchemaTypes.Mixed,
    exemptMembers: String,
    bonusEntries: String,
    exemptPermissions: { type: [import_mongoose.SchemaTypes.Mixed], default: void 0 }
  },
  { id: false }
);
giveawaySchema.index({ messageId: 1 }, { unique: true });
giveawaySchema.index({ guildId: 1, ended: 1 });
const Giveaway = (0, import_mongoose.model)("giveaways_x", giveawaySchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Giveaway
});
//# sourceMappingURL=giveaway.schema.js.map