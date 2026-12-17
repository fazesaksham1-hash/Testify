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
var autoResponderActions_util_exports = {};
__export(autoResponderActions_util_exports, {
  addAutoResponder: () => addAutoResponder,
  editAutoResponder: () => editAutoResponder,
  nextMatch: () => nextMatch,
  readAutoResponder: () => readAutoResponder,
  readAutoResponders: () => readAutoResponders,
  removeAutoResponder: () => removeAutoResponder
});
module.exports = __toCommonJS(autoResponderActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_autoResponderRepository = require("../../database/repositories/autoResponderRepository.js");
var import_problemText = require("../format/problemText.util.js");
var import_shared = require("@testify/shared");
const GONE = "That auto-responder has been deleted.";
async function readAutoResponders(guildId) {
  return { responders: await (0, import_autoResponderRepository.listAutoResponders)(guildId), limit: import_shared.AUTO_RESPONDER_LIMITS.maxPerGuild };
}
async function readAutoResponder(guildId, id) {
  const responder = await (0, import_autoResponderRepository.findAutoResponder)(guildId, id);
  if (responder === null) throw new import_errors.UserFacingError(GONE);
  return responder;
}
function cleaned(input, others) {
  const clean = { trigger: (0, import_shared.sanitiseLine)(input.trigger), match: input.match, reply: (0, import_shared.sanitiseText)(input.reply) };
  const blocked = (0, import_shared.autoResponderBlocked)(clean, others);
  if (blocked !== null) throw new import_errors.UserFacingError((0, import_problemText.problemText)(blocked));
  if (clean.trigger.length > import_shared.AUTO_RESPONDER_LIMITS.maxTrigger) {
    throw new import_errors.UserFacingError(`Keep the words it answers to ${String(import_shared.AUTO_RESPONDER_LIMITS.maxTrigger)} characters.`);
  }
  if (clean.reply.length > import_shared.AUTO_RESPONDER_LIMITS.maxReply) {
    throw new import_errors.UserFacingError(`Keep the reply to ${String(import_shared.AUTO_RESPONDER_LIMITS.maxReply)} characters.`);
  }
  return clean;
}
async function addAutoResponder(guildId, input, updatedBy) {
  const current = await (0, import_autoResponderRepository.listAutoResponders)(guildId);
  if (current.length >= import_shared.AUTO_RESPONDER_LIMITS.maxPerGuild) {
    throw new import_errors.UserFacingError(
      `A server can keep ${String(import_shared.AUTO_RESPONDER_LIMITS.maxPerGuild)} auto-responders. Delete one to add another.`
    );
  }
  const created = await (0, import_autoResponderRepository.createAutoResponder)(guildId, cleaned(input, current), updatedBy);
  if (created === null) throw new import_errors.UserFacingError((0, import_problemText.problemText)((0, import_shared.problem)("autoResponder.duplicate")));
  return created;
}
async function editAutoResponder(guildId, id, input, updatedBy) {
  const others = (await (0, import_autoResponderRepository.listAutoResponders)(guildId)).filter((responder) => responder.id !== id);
  const result = await (0, import_autoResponderRepository.updateAutoResponder)(guildId, id, cleaned(input, others), updatedBy);
  if (result === "missing") throw new import_errors.UserFacingError(GONE);
  if (result === "duplicate") throw new import_errors.UserFacingError((0, import_problemText.problemText)((0, import_shared.problem)("autoResponder.duplicate")));
  return result;
}
async function removeAutoResponder(guildId, id) {
  if (!await (0, import_autoResponderRepository.deleteAutoResponder)(guildId, id)) throw new import_errors.UserFacingError(GONE);
}
function nextMatch(match) {
  return import_shared.AUTO_RESPONDER_MATCHES[(import_shared.AUTO_RESPONDER_MATCHES.indexOf(match) + 1) % import_shared.AUTO_RESPONDER_MATCHES.length] ?? "word";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addAutoResponder,
  editAutoResponder,
  nextMatch,
  readAutoResponder,
  readAutoResponders,
  removeAutoResponder
});
//# sourceMappingURL=autoResponderActions.util.js.map