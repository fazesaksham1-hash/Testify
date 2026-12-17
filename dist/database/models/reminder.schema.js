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
var reminder_schema_exports = {};
__export(reminder_schema_exports, {
  Reminder: () => Reminder
});
module.exports = __toCommonJS(reminder_schema_exports);
var import_mongoose = require("mongoose");
const reminderSchema = new import_mongoose.Schema(
  {
    userId: { type: String, required: true },
    guildId: { type: String, default: null },
    channelId: { type: String, default: null },
    text: { type: String, required: true },
    dueAt: { type: Date, required: true },
    deliver: { type: String, enum: ["channel", "dm"], required: true, default: "channel" },
    claimedUntil: { type: Date, default: null }
  },
  { timestamps: true }
);
reminderSchema.index({ dueAt: 1 });
reminderSchema.index({ userId: 1, dueAt: 1 });
const Reminder = (0, import_mongoose.model)("reminders", reminderSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Reminder
});
//# sourceMappingURL=reminder.schema.js.map