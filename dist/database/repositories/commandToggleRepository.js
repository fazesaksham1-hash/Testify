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
var commandToggleRepository_exports = {};
__export(commandToggleRepository_exports, {
  GLOBAL_SCOPE: () => GLOBAL_SCOPE,
  disabledGlobally: () => disabledGlobally,
  disabledInGuild: () => disabledInGuild,
  purgeCommandToggles: () => purgeCommandToggles,
  setDisabled: () => setDisabled
});
module.exports = __toCommonJS(commandToggleRepository_exports);
var import_commandToggles = require("../models/commandToggles.schema.js");
var import_readCache = require("../readCache.util.js");
const GLOBAL_SCOPE = "GLOBAL";
const cache = new import_readCache.ReadCache();
async function read(scope) {
  return cache.read(scope, async () => {
    const record = await import_commandToggles.CommandToggleConfig.findOne({ guildId: scope }).lean().exec();
    return record?.disabled ?? [];
  });
}
async function disabledGlobally() {
  return read(GLOBAL_SCOPE);
}
async function disabledInGuild(guildId) {
  return read(guildId);
}
async function setDisabled(scope, disabled, updatedBy) {
  const unique = [...new Set(disabled)];
  try {
    await import_commandToggles.CommandToggleConfig.findOneAndUpdate(
      { guildId: scope },
      { $set: { disabled: unique, updatedBy } },
      { upsert: true, returnDocument: "after", lean: true, setDefaultsOnInsert: true }
    ).exec();
  } finally {
    cache.forget(scope);
  }
  return unique;
}
async function purgeCommandToggles(guildId) {
  await import_commandToggles.CommandToggleConfig.deleteMany({ guildId }).exec();
  cache.forget(guildId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GLOBAL_SCOPE,
  disabledGlobally,
  disabledInGuild,
  purgeCommandToggles,
  setDisabled
});
//# sourceMappingURL=commandToggleRepository.js.map