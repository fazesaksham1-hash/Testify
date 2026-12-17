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
var contentFilter_util_exports = {};
__export(contentFilter_util_exports, {
  containsLink: () => containsLink,
  containsProfanity: () => containsProfanity
});
module.exports = __toCommonJS(contentFilter_util_exports);
var import_node_fs = require("node:fs");
var import_zod = require("zod");
var import_paths = require("../../core/paths.js");
const filterFileSchema = import_zod.z.object({ words: import_zod.z.array(import_zod.z.string()) });
const LEET_MAP = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
  "+": "t"
};
function normalise(word) {
  return word.toLowerCase().split("").map((char) => LEET_MAP[char] ?? char).join("").replace(/[^a-z]/g, "");
}
let blocked;
function words() {
  if (blocked) return blocked;
  const raw = JSON.parse((0, import_node_fs.readFileSync)((0, import_paths.dataPath)("filter.json"), "utf8"));
  const parsed = filterFileSchema.parse(raw);
  blocked = new Set(parsed.words.map(normalise).filter((word) => word.length > 2));
  return blocked;
}
function tokenise(text) {
  return text.split(/[\s.,!?;:"'()[\]{}<>/\\|@#*_~`-]+/).map(normalise).filter(Boolean);
}
function containsProfanity(text) {
  const list = words();
  return tokenise(text).some((token) => list.has(token));
}
const LINK = /https?:\/\/|www\.|discord\.gg\/|[a-z0-9]-*\.(?:com|net|org|io|gg|xyz|co)\b/i;
function containsLink(text) {
  return LINK.test(text);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  containsLink,
  containsProfanity
});
//# sourceMappingURL=contentFilter.util.js.map