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
var scheduledMessage_schema_exports = {};
__export(scheduledMessage_schema_exports, {
  ScheduledPost: () => ScheduledPost
});
module.exports = __toCommonJS(scheduledMessage_schema_exports);
var import_mongoose = require("mongoose");
var import_shared = require("@testify/shared");
const scheduledMessageSchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    message: { type: String, required: true },
    repeat: { type: String, enum: import_shared.SCHEDULE_REPEATS, required: true, default: "once" },
    nextAt: { type: Date, required: true },
    claimedUntil: { type: Date, default: null },
    updatedBy: { type: String, default: null }
  },
  { timestamps: true }
);
scheduledMessageSchema.index({ nextAt: 1 });
scheduledMessageSchema.index({ guildId: 1, nextAt: 1 });
const ScheduledPost = (0, import_mongoose.model)("scheduledmessages", scheduledMessageSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ScheduledPost
});
//# sourceMappingURL=scheduledMessage.schema.js.map