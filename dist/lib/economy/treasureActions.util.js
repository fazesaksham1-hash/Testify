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
var treasureActions_util_exports = {};
__export(treasureActions_util_exports, {
  TREASURE_LIMITS: () => import_shared2.TREASURE_LIMITS,
  applyTreasure: () => applyTreasure,
  normaliseTreasure: () => normaliseTreasure,
  readTreasure: () => readTreasure,
  resetTreasure: () => resetTreasure,
  treasureProblem: () => import_shared2.treasureProblem
});
module.exports = __toCommonJS(treasureActions_util_exports);
var import_treasureRepository = require("../../database/repositories/treasureRepository.js");
var import_problemText = require("../format/problemText.util.js");
var import_shared = require("@testify/shared");
var import_shared2 = require("@testify/shared");
function normaliseTreasure(config) {
  return {
    enabled: config?.isEnabled ?? false,
    minMessages: config?.minMessages ?? import_shared.TREASURE_DEFAULTS.minMessages,
    maxMessages: config?.maxMessages ?? import_shared.TREASURE_DEFAULTS.maxMessages,
    minAmount: config?.minAmount ?? import_shared.TREASURE_DEFAULTS.minAmount,
    maxAmount: config?.maxAmount ?? import_shared.TREASURE_DEFAULTS.maxAmount,
    cooldownMs: config?.cooldownMs ?? import_shared.TREASURE_DEFAULTS.cooldownMs,
    configured: config !== null
  };
}
async function readTreasure(guildId) {
  return normaliseTreasure(await (0, import_treasureRepository.getTreasureConfig)(guildId));
}
async function applyTreasure(guildId, patch, actorId) {
  const current = await readTreasure(guildId);
  const next = {
    enabled: patch.enabled ?? current.enabled,
    minMessages: patch.minMessages ?? current.minMessages,
    maxMessages: patch.maxMessages ?? current.maxMessages,
    minAmount: patch.minAmount ?? current.minAmount,
    maxAmount: patch.maxAmount ?? current.maxAmount,
    cooldownMs: patch.cooldownMs ?? current.cooldownMs,
    configured: current.configured
  };
  const problem = (0, import_shared.treasureProblem)(next);
  if (problem !== null) return { problem: (0, import_problemText.problemText)(problem) };
  await (0, import_treasureRepository.saveTreasureConfig)(guildId, {
    isEnabled: next.enabled,
    minMessages: next.minMessages,
    maxMessages: next.maxMessages,
    minAmount: next.minAmount,
    maxAmount: next.maxAmount,
    cooldownMs: next.cooldownMs,
    lastModifiedBy: actorId
  });
  return { settings: { ...next, configured: true } };
}
async function resetTreasure(guildId, actorId) {
  const current = await readTreasure(guildId);
  await (0, import_treasureRepository.saveTreasureConfig)(guildId, { ...import_shared.TREASURE_DEFAULTS, isEnabled: current.enabled, lastModifiedBy: actorId });
  return { ...import_shared.TREASURE_DEFAULTS, enabled: current.enabled, configured: true };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TREASURE_LIMITS,
  applyTreasure,
  normaliseTreasure,
  readTreasure,
  resetTreasure,
  treasureProblem
});
//# sourceMappingURL=treasureActions.util.js.map