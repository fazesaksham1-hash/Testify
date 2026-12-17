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
var analyticsChoice_util_exports = {};
__export(analyticsChoice_util_exports, {
  analyticsChoice: () => analyticsChoice,
  chooseAnalytics: () => chooseAnalytics,
  eraseAnalytics: () => eraseAnalytics
});
module.exports = __toCommonJS(analyticsChoice_util_exports);
var import_analyticsOptOutRepository = require("../../database/repositories/analyticsOptOutRepository.js");
async function analyticsChoice(client, userId) {
  const lens = client.shardlens;
  const optedOut = await (0, import_analyticsOptOutRepository.isOptedOut)(userId);
  if (lens === null) return { optedOut, sending: "off" };
  return { optedOut, sending: lens.stats().mode === "audit" ? "identified" : "hashed" };
}
async function chooseAnalytics(client, userId, optedOut) {
  await (0, import_analyticsOptOutRepository.saveOptOut)(userId, optedOut);
  if (optedOut) client.shardlens?.optOut(userId);
  else client.shardlens?.optIn(userId);
}
async function eraseAnalytics(client, userId) {
  await chooseAnalytics(client, userId, true);
  const lens = client.shardlens;
  if (lens === null) return "off";
  return await lens.forgetUser(userId) === void 0 ? "failed" : "erased";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  analyticsChoice,
  chooseAnalytics,
  eraseAnalytics
});
//# sourceMappingURL=analyticsChoice.util.js.map