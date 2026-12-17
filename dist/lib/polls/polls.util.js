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
var polls_util_exports = {};
__export(polls_util_exports, {
  parseAnswers: () => parseAnswers,
  pollMessage: () => pollMessage
});
module.exports = __toCommonJS(polls_util_exports);
var import_errors = require("../../core/errors.js");
var import_polls = require("./polls.constants.js");
function parseAnswers(input) {
  const answers = input.split(import_polls.ANSWER_SEPARATOR).map((answer) => answer.trim()).filter((answer) => answer !== "");
  const { minAnswers, maxAnswers, maxAnswer } = import_polls.POLL_LIMITS;
  if (answers.length < minAnswers || answers.length > maxAnswers) {
    throw new import_errors.UserFacingError(
      `Give ${String(minAnswers)} to ${String(maxAnswers)} answers, separated by \`${import_polls.ANSWER_SEPARATOR}\`, like \`Yes ${import_polls.ANSWER_SEPARATOR} No\`.`
    );
  }
  const tooLong = answers.find((answer) => answer.length > maxAnswer);
  if (tooLong !== void 0) {
    throw new import_errors.UserFacingError(`Keep each answer to ${String(maxAnswer)} characters. "${tooLong}" is longer.`);
  }
  const seen = new Set(answers.map((answer) => answer.toLowerCase()));
  if (seen.size !== answers.length) throw new import_errors.UserFacingError("Each answer has to be different.");
  return answers;
}
function pollMessage(request) {
  const question = request.question.trim();
  const { maxQuestion, minHours, maxHours, defaultHours } = import_polls.POLL_LIMITS;
  if (question === "") throw new import_errors.UserFacingError("Ask a question for the poll.");
  if (question.length > maxQuestion) {
    throw new import_errors.UserFacingError(`Keep the question to ${String(maxQuestion)} characters.`);
  }
  const hours = request.hours ?? defaultHours;
  if (!Number.isInteger(hours) || hours < minHours || hours > maxHours) {
    throw new import_errors.UserFacingError(
      `A poll can stay open from ${String(minHours)} hour to ${String(maxHours)} hours (32 days).`
    );
  }
  return {
    poll: {
      question: { text: question },
      answers: parseAnswers(request.answers).map((text) => ({ text })),
      duration: hours,
      allowMultiselect: request.multiple ?? false
    },
    allowedMentions: { parse: [] }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  parseAnswers,
  pollMessage
});
//# sourceMappingURL=polls.util.js.map