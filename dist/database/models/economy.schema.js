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
var economy_schema_exports = {};
__export(economy_schema_exports, {
  Economy: () => Economy
});
module.exports = __toCommonJS(economy_schema_exports);
var import_mongoose = require("mongoose");
const inventoryItemSchema = new import_mongoose.Schema(
  {
    itemId: { type: String, required: true },
    name: { type: String, required: true },
    emoji: { type: String, required: true, default: "\u{1F4E6}" },
    quantity: { type: Number, required: true, default: 1 },
    purchasedAt: { type: Date, required: true, default: Date.now }
  },
  { _id: false }
);
const houseSchema = new import_mongoose.Schema(
  {
    houseId: { type: String, required: true },
    name: { type: String, required: true },
    emoji: { type: String, required: true, default: "\u{1F3E0}" },
    value: { type: Number, required: true, default: 0 },
    purchasedAt: { type: Date, required: true, default: Date.now }
  },
  { _id: false }
);
const businessSchema = new import_mongoose.Schema(
  {
    businessId: { type: String, required: true },
    name: { type: String, required: true },
    emoji: { type: String, required: true, default: "\u{1F3E2}" },
    level: { type: Number, required: true, default: 1 },
    income: { type: Number, required: true, default: 0 },
    purchasedAt: { type: Date, required: true, default: Date.now },
    lastCollected: { type: Date, default: null }
  },
  { _id: false }
);
const petSchema = new import_mongoose.Schema(
  {
    petId: { type: String, default: null },
    name: { type: String, default: null },
    type: { type: String, default: null },
    emoji: { type: String, default: null },
    happiness: { type: Number, required: true, default: 100 },
    hunger: { type: Number, required: true, default: 100 },
    purchasedAt: { type: Date, default: null },
    lastFed: { type: Date, default: null },
    lastWalked: { type: Date, default: null }
  },
  { _id: false }
);
const economySchema = new import_mongoose.Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    wallet: { type: Number, required: true, default: 0 },
    bank: { type: Number, required: true, default: 0 },
    worked: { type: Number, required: true, default: 0 },
    gambled: { type: Number, required: true, default: 0 },
    begged: { type: Number, required: true, default: 0 },
    dailyStreak: { type: Number, required: true, default: 0 },
    lastDaily: { type: Date, default: null },
    hoursWorked: { type: Number, required: true, default: 0 },
    lastWorked: { type: Date, default: null },
    commandsRan: { type: Number, required: true, default: 0 },
    moderated: { type: Number, required: true, default: 0 },
    inventory: { type: [inventoryItemSchema], required: true, default: [] },
    job: { type: String, required: true, default: "Unemployed" },
    jobLevel: { type: Number, required: true, default: 0 },
    house: { type: houseSchema, default: null },
    businesses: { type: [businessSchema], required: true, default: [] },
    robberySuccess: { type: Number, required: true, default: 0 },
    robberyFailed: { type: Number, required: true, default: 0 },
    lastRobbed: { type: Date, default: null },
    lastRobbedBy: { type: String, default: null },
    heistSuccess: { type: Number, required: true, default: 0 },
    heistFailed: { type: Number, required: true, default: 0 },
    lastHeist: { type: Date, default: null },
    lastBegged: { type: Date, default: null },
    pet: { type: petSchema, default: null }
  },
  { timestamps: true }
);
economySchema.index({ guildId: 1, userId: 1 }, { unique: true });
economySchema.index({ guildId: 1, wallet: -1 });
economySchema.index({ guildId: 1, bank: -1 });
const Economy = (0, import_mongoose.model)("Economy", economySchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Economy
});
//# sourceMappingURL=economy.schema.js.map