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
var economyActions_util_exports = {};
__export(economyActions_util_exports, {
  USE_OUTCOMES: () => USE_OUTCOMES,
  claimDaily: () => claimDaily,
  dailyReady: () => dailyReady,
  useItem: () => useItem
});
module.exports = __toCommonJS(economyActions_util_exports);
var import_constants = require("../../config/constants.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_tuningRepository = require("../../database/repositories/tuningRepository.js");
var import_shop = require("./shop.util.js");
var import_format = require("../format/format.util.js");
var import_shared = require("@testify/shared");
const alreadyClaimed = (readyAt, now) => ({
  claimed: false,
  message: `You have already claimed today. Come back in **${(0, import_format.formatDuration)(readyAt - now)}**.`
});
async function claimDaily(guildId, userId, now = Date.now()) {
  const account = await (0, import_economyRepository.getOrCreateAccount)(guildId, userId);
  const lastDaily = account.lastDaily ?? null;
  if (lastDaily !== null && now < lastDaily.getTime() + import_constants.ECONOMY_COOLDOWNS.daily) {
    return alreadyClaimed(lastDaily.getTime() + import_constants.ECONOMY_COOLDOWNS.daily, now);
  }
  const continues = lastDaily !== null && now - lastDaily.getTime() < import_constants.ECONOMY_COOLDOWNS.daily * 2;
  const streak = continues ? Math.min(account.dailyStreak + 1, import_constants.ECONOMY.dailyStreakCap) : 1;
  const reward = (0, import_shared.atRate)(import_constants.ECONOMY.dailyBase + streak * import_constants.ECONOMY.dailyStreakBonus, (await (0, import_tuningRepository.getTuning)(guildId)).payRate);
  if (!await (0, import_economyRepository.claimDailySlot)(guildId, userId, lastDaily, new Date(now), streak)) {
    return alreadyClaimed(now + import_constants.ECONOMY_COOLDOWNS.daily, now);
  }
  await (0, import_economyRepository.adjustWallet)(guildId, userId, reward);
  return {
    claimed: true,
    reward,
    streak,
    message: `You collected **${(0, import_format.formatNumber)(reward)}** \u2014 day **${streak}** of your streak.`
  };
}
function dailyReady(lastDaily, now = Date.now()) {
  return lastDaily === null || now >= lastDaily.getTime() + import_constants.ECONOMY_COOLDOWNS.daily;
}
const USE_OUTCOMES = {
  fishing_rod: { verb: "You cast a line and reeled in a decent haul", min: 100, max: 900 },
  hunting_rifle: { verb: "You went hunting and came back with something worth selling", min: 250, max: 1800 },
  bank_upgrade: { verb: "You upgraded your bank and found some forgotten change inside", min: 0, max: 0 }
};
async function useItem(guildId, userId, itemId, roll) {
  const definition = (0, import_shop.findShopItem)(itemId);
  if (!definition) return { used: false, message: `There is no item with the id \`${itemId}\`.` };
  if (!definition.usable) return { used: false, message: `${definition.name} is not something you can use.` };
  const consumed = await (0, import_economyRepository.removeInventoryItem)(guildId, userId, itemId, 1);
  if (!consumed) return { used: false, message: `You do not own a ${definition.name}.` };
  const outcome = USE_OUTCOMES[itemId];
  const reward = outcome && outcome.max > 0 ? roll(outcome.min, outcome.max) : 0;
  if (reward > 0) await (0, import_economyRepository.adjustWallet)(guildId, userId, reward);
  return {
    used: true,
    reward,
    message: outcome && reward > 0 ? `${definition.emoji} ${outcome.verb} \u2014 **${(0, import_format.formatNumber)(reward)}**.` : `${definition.emoji} ${definition.useDescription ?? "Nothing much happened."}`
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  USE_OUTCOMES,
  claimDaily,
  dailyReady,
  useItem
});
//# sourceMappingURL=economyActions.util.js.map