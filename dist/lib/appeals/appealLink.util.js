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
var appealLink_util_exports = {};
__export(appealLink_util_exports, {
  appealLink: () => appealLink,
  takesAppeals: () => takesAppeals
});
module.exports = __toCommonJS(appealLink_util_exports);
var import_appealRepository = require("../../database/repositories/appealRepository.js");
function takesAppeals(client) {
  return client.env.DASHBOARD_ENABLED && !client.featuresOff.has("appeals");
}
async function appealLink(client, guildId) {
  const base = client.env.DASHBOARD_BASE_URL;
  if (!takesAppeals(client) || base === void 0) return null;
  const settings = await (0, import_appealRepository.getAppealSettings)(guildId);
  return settings?.enabled === true && settings.channelId !== null ? `${base.replace(/\/$/, "")}/appeals` : null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  appealLink,
  takesAppeals
});
//# sourceMappingURL=appealLink.util.js.map