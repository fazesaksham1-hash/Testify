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
var categories_exports = {};
__export(categories_exports, {
  ALL_CATEGORIES: () => ALL_CATEGORIES,
  CATEGORIES: () => CATEGORIES,
  HIDDEN_CATEGORIES: () => HIDDEN_CATEGORIES,
  categoryEmoji: () => categoryEmoji,
  categoryLabel: () => categoryLabel,
  isCategory: () => isCategory
});
module.exports = __toCommonJS(categories_exports);
const CATEGORIES = {
  community: { label: "Community", emoji: "\u{1F465}", colour: "Green" },
  economy: { label: "Economy", emoji: "\u{1F4B0}", colour: "Gold" },
  casino: { label: "Casino", emoji: "\u{1F3B0}", colour: "DarkGreen" },
  fun: { label: "Fun", emoji: "\u{1F3AE}", colour: "Yellow" },
  games: { label: "Games", emoji: "\u{1F3AF}", colour: "Orange" },
  info: { label: "Info", emoji: "\u{1F4DA}", colour: "Blurple" },
  levelling: { label: "Levelling", emoji: "\u{1F4C8}", colour: "Fuchsia" },
  moderation: { label: "Moderation", emoji: "\u{1F6E1}\uFE0F", colour: "DarkRed" },
  music: { label: "Music", emoji: "\u{1F3B5}", colour: "LuminousVividPink" },
  settings: { label: "Settings", emoji: "\u2699\uFE0F", colour: "Blue" },
  tickets: { label: "Tickets", emoji: "\u{1F3AB}", colour: "DarkAqua" },
  giveaway: { label: "Giveaways", emoji: "\u{1F381}", colour: "Aqua" },
  developer: { label: "Feedback", emoji: "\u{1F4AC}", colour: "Purple" },
  owner: { label: "Owner", emoji: "\u{1F451}", colour: "DarkGrey" }
};
const ALL_CATEGORIES = Object.keys(CATEGORIES);
const HIDDEN_CATEGORIES = ["owner"];
function isCategory(value) {
  return Object.hasOwn(CATEGORIES, value);
}
function categoryLabel(category) {
  return CATEGORIES[category].label;
}
function categoryEmoji(category) {
  return CATEGORIES[category].emoji;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALL_CATEGORIES,
  CATEGORIES,
  HIDDEN_CATEGORIES,
  categoryEmoji,
  categoryLabel,
  isCategory
});
//# sourceMappingURL=categories.js.map