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
var blacklistActions_util_exports = {};
__export(blacklistActions_util_exports, {
  assertBlacklistable: () => assertBlacklistable,
  blacklistProblem: () => blacklistProblem
});
module.exports = __toCommonJS(blacklistActions_util_exports);
var import_errors = require("../../core/errors.js");
function blacklistProblem(client, userId) {
  if (client.isOwner(userId)) return "You cannot blacklist a bot owner.";
  if (client.user?.id === userId) return "You cannot blacklist the bot itself.";
  return null;
}
function assertBlacklistable(client, userId) {
  const problem = blacklistProblem(client, userId);
  if (problem !== null) throw new import_errors.UserFacingError(problem);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  assertBlacklistable,
  blacklistProblem
});
//# sourceMappingURL=blacklistActions.util.js.map