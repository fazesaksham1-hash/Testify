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
var polls_constants_exports = {};
__export(polls_constants_exports, {
  ANSWER_SEPARATOR: () => ANSWER_SEPARATOR,
  POLL_COMMAND: () => POLL_COMMAND,
  POLL_LIMITS: () => POLL_LIMITS
});
module.exports = __toCommonJS(polls_constants_exports);
const POLL_COMMAND = "poll";
const POLL_LIMITS = {
  maxQuestion: 300,
  maxAnswer: 55,
  minAnswers: 2,
  maxAnswers: 10,
  /** Hours; Discord keeps a poll open for at most 32 days. */
  minHours: 1,
  maxHours: 768,
  defaultHours: 24
};
const ANSWER_SEPARATOR = "|";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ANSWER_SEPARATOR,
  POLL_COMMAND,
  POLL_LIMITS
});
//# sourceMappingURL=polls.constants.js.map