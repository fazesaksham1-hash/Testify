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
var prefixRepository_exports = {};
__export(prefixRepository_exports, {
  clearPrefixCache: () => clearPrefixCache,
  getPrefix: () => getPrefix,
  getPrefixConfig: () => getPrefixConfig,
  purgePrefix: () => purgePrefix,
  setPrefix: () => setPrefix,
  setPrefixEnabled: () => setPrefixEnabled
});
module.exports = __toCommonJS(prefixRepository_exports);
var import_instance = require("../../config/instance.js");
var import_prefix = require("../models/prefix.schema.js");
var import_readCache = require("../readCache.util.js");
const UPSERT = {
  upsert: true,
  returnDocument: "after",
  lean: true,
  setDefaultsOnInsert: true
};
const cache = new import_readCache.ReadCache();
async function getPrefixConfig(guildId) {
  return cache.read(guildId, async () => {
    const record = await import_prefix.GuildPrefix.findOne({ guildId }).lean().exec();
    return {
      prefix: record?.prefix ?? (0, import_instance.instanceConfig)().defaultPrefix,
      // A server that has never touched the setting gets prefix commands on.
      isEnabled: record?.isEnabled ?? true
    };
  });
}
async function getPrefix(guildId) {
  return (await getPrefixConfig(guildId)).prefix;
}
async function setPrefix(guildId, prefix) {
  const update = prefix === (0, import_instance.instanceConfig)().defaultPrefix ? { $unset: { prefix: 1 } } : { $set: { prefix } };
  try {
    await import_prefix.GuildPrefix.findOneAndUpdate({ guildId }, update, UPSERT).lean().exec();
  } finally {
    cache.forget(guildId);
  }
  return prefix;
}
async function setPrefixEnabled(guildId, isEnabled) {
  try {
    const record = await import_prefix.GuildPrefix.findOneAndUpdate({ guildId }, { $set: { isEnabled } }, UPSERT).lean().exec();
    return { prefix: record?.prefix ?? (0, import_instance.instanceConfig)().defaultPrefix, isEnabled };
  } finally {
    cache.forget(guildId);
  }
}
function clearPrefixCache() {
  cache.clear();
}
async function purgePrefix(guildId) {
  await import_prefix.GuildPrefix.deleteMany({ guildId }).exec();
  cache.forget(guildId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearPrefixCache,
  getPrefix,
  getPrefixConfig,
  purgePrefix,
  setPrefix,
  setPrefixEnabled
});
//# sourceMappingURL=prefixRepository.js.map