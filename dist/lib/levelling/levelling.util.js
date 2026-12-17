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
var levelling_util_exports = {};
__export(levelling_util_exports, {
  DEFAULT_LEVEL_CONFIG: () => DEFAULT_LEVEL_CONFIG,
  LEVEL_LIMITS: () => import_shared.LEVEL_LIMITS,
  clampMultiplier: () => clampMultiplier,
  earnsXp: () => earnsXp,
  multiplierFor: () => multiplierFor,
  nextMultiplier: () => nextMultiplier,
  normaliseSettings: () => normaliseSettings,
  progressOf: () => progressOf,
  rewardChangeFor: () => rewardChangeFor,
  sortRewards: () => sortRewards,
  withBoost: () => withBoost,
  withReward: () => withReward
});
module.exports = __toCommonJS(levelling_util_exports);
var import_constants = require("../../config/constants.js");
var import_shared = require("@testify/shared");
const DEFAULT_LEVEL_CONFIG = {
  enabled: false,
  boosts: [],
  rewards: [],
  stackRewards: true,
  levelUpChannelId: null,
  announce: true,
  ignoredChannelIds: [],
  ignoredRoleIds: []
};
const CURRENT_CHANNEL = "current";
function normaliseSettings(settings) {
  if (settings === null) return { ...DEFAULT_LEVEL_CONFIG };
  const stored = settings.boosts ?? [];
  const legacy = stored.length === 0 && settings.roleId !== null && settings.multiplier > 1 ? [{ roleId: settings.roleId, multiplier: settings.multiplier }] : [];
  return {
    enabled: !settings.isDisabled,
    boosts: [...stored, ...legacy].map((boost) => ({
      roleId: boost.roleId,
      multiplier: clampMultiplier(boost.multiplier)
    })),
    rewards: sortRewards(settings.rewards ?? []),
    stackRewards: settings.stackRewards ?? true,
    levelUpChannelId: settings.levelUpChannelId === CURRENT_CHANNEL ? null : settings.levelUpChannelId,
    announce: settings.announce ?? true,
    ignoredChannelIds: settings.ignoredChannelIds ?? [],
    ignoredRoleIds: settings.ignoredRoleIds ?? []
  };
}
function clampMultiplier(multiplier) {
  if (!Number.isFinite(multiplier)) return import_shared.LEVEL_LIMITS.minMultiplier;
  return Math.min(import_shared.LEVEL_LIMITS.maxMultiplier, Math.max(import_shared.LEVEL_LIMITS.minMultiplier, Math.round(multiplier)));
}
function sortRewards(rewards) {
  return [...rewards].sort((a, b) => a.level - b.level);
}
function multiplierFor(config, roleIds) {
  const held = config.boosts.filter((boost) => roleIds.includes(boost.roleId));
  if (held.length === 0) return 1;
  return Math.max(...held.map((boost) => clampMultiplier(boost.multiplier)));
}
function earnsXp(config, channelId, roleIds) {
  if (!config.enabled) return false;
  if (config.ignoredChannelIds.includes(channelId)) return false;
  return !roleIds.some((roleId) => config.ignoredRoleIds.includes(roleId));
}
function rewardChangeFor(config, level, held) {
  const earned = config.rewards.filter((reward) => reward.level <= level);
  if (earned.length === 0) return { add: [], remove: [] };
  const highest = Math.max(...earned.map((reward) => reward.level));
  const keep = config.stackRewards ? earned.map((reward) => reward.roleId) : earned.filter((reward) => reward.level === highest).map((reward) => reward.roleId);
  const superseded = config.stackRewards ? [] : earned.filter((reward) => reward.level !== highest).map((reward) => reward.roleId);
  return {
    add: unique(keep.filter((roleId) => !held.includes(roleId))),
    remove: unique(superseded.filter((roleId) => held.includes(roleId) && !keep.includes(roleId)))
  };
}
function unique(values) {
  return [...new Set(values)];
}
function progressOf(xp, level) {
  const floor = import_constants.LEVELLING.xpForLevel(level);
  const ceiling = import_constants.LEVELLING.xpForLevel(level + 1);
  const needed = Math.max(1, ceiling - floor);
  const progress = Math.max(0, Math.min(needed, xp - floor));
  return { level, xp, progress, needed, fraction: progress / needed };
}
function withBoost(boosts, roleId, multiplier) {
  const without = boosts.filter((boost) => boost.roleId !== roleId);
  if (without.length >= import_shared.LEVEL_LIMITS.maxBoosts) return boosts;
  return [...without, { roleId, multiplier: clampMultiplier(multiplier) }];
}
function nextMultiplier(multiplier) {
  const next = clampMultiplier(multiplier) + 1;
  return next > import_shared.LEVEL_LIMITS.maxMultiplier ? import_shared.LEVEL_LIMITS.minMultiplier : next;
}
function withReward(rewards, level, roleId) {
  const without = rewards.filter((reward) => reward.level !== level);
  if (without.length >= import_shared.LEVEL_LIMITS.maxRewards) return rewards;
  return sortRewards([...without, { level, roleId }]);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_LEVEL_CONFIG,
  LEVEL_LIMITS,
  clampMultiplier,
  earnsXp,
  multiplierFor,
  nextMultiplier,
  normaliseSettings,
  progressOf,
  rewardChangeFor,
  sortRewards,
  withBoost,
  withReward
});
//# sourceMappingURL=levelling.util.js.map