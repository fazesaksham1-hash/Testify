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
var autoResponders_util_exports = {};
__export(autoResponders_util_exports, {
  ANSWER_EVERY_MS: () => ANSWER_EVERY_MS,
  MATCH_LABELS: () => MATCH_LABELS,
  responderFor: () => responderFor,
  responderMatches: () => responderMatches,
  shouldAnswer: () => shouldAnswer
});
module.exports = __toCommonJS(autoResponders_util_exports);
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
const MATCH_LABELS = {
  word: "Anywhere in a message, as whole words",
  exact: "Only the whole message",
  starts: "At the start of a message"
};
const WORD_CHARACTER = /[\p{L}\p{N}]/u;
function isWordCharacter(character) {
  return character !== void 0 && WORD_CHARACTER.test(character);
}
function foundAsWords(text, key) {
  for (let at = text.indexOf(key); at !== -1; at = text.indexOf(key, at + 1)) {
    if (!isWordCharacter(text[at - 1]) && !isWordCharacter(text[at + key.length])) return true;
  }
  return false;
}
function responderMatches(content, responder) {
  const text = (0, import_shared.triggerKey)(content);
  const key = (0, import_shared.triggerKey)(responder.trigger);
  if (key === "") return false;
  switch (responder.match) {
    case "exact":
      return text === key;
    case "starts":
      return text.startsWith(key) && !isWordCharacter(text[key.length]);
    case "word":
      return foundAsWords(text, key);
  }
}
function responderFor(content, responders) {
  return responders.find((responder) => responderMatches(content, responder)) ?? null;
}
const ANSWER_EVERY_MS = import_shared.AUTO_RESPONDER_LIMITS.answerEverySeconds * import_constants.SECOND_MS;
const lastAnswered = /* @__PURE__ */ new Map();
function shouldAnswer(guildId, channelId, responderId, now = Date.now()) {
  const key = `${guildId}:${channelId}:${responderId}`;
  const last = lastAnswered.get(key);
  if (last !== void 0 && now - last < ANSWER_EVERY_MS) return false;
  if (lastAnswered.size > 1e3) {
    for (const [entry, at] of lastAnswered) if (now - at >= ANSWER_EVERY_MS) lastAnswered.delete(entry);
  }
  lastAnswered.set(key, now);
  return true;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ANSWER_EVERY_MS,
  MATCH_LABELS,
  responderFor,
  responderMatches,
  shouldAnswer
});
//# sourceMappingURL=autoResponders.util.js.map