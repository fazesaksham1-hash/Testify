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
var robbery_util_exports = {};
__export(robbery_util_exports, {
  ROBBERY_SCENES: () => ROBBERY_SCENES,
  planRobbery: () => planRobbery
});
module.exports = __toCommonJS(robbery_util_exports);
var import_node_crypto = require("node:crypto");
var import_constants = require("../../config/constants.js");
const ROBBERY_SCENES = [
  {
    scene: "pickpocket",
    success: true,
    weight: 18,
    take: [0.05, 0.15],
    lines: [
      "You brushed past {target} in the crowd and walked off **{amount}** richer.",
      "A quick hand in {target}'s pocket, and **{amount}** is yours.",
      "{target} never felt a thing. You lifted **{amount}**."
    ]
  },
  {
    scene: "clean",
    success: true,
    weight: 16,
    take: [0.15, 0.3],
    lines: [
      "A clean job. You slipped away from {target} with **{amount}**.",
      "You waited for {target} to look away and took **{amount}**.",
      "In and out before {target} noticed. **{amount}** stolen."
    ]
  },
  {
    scene: "jackpot",
    success: true,
    weight: 4,
    take: [0.3, 0.45],
    lines: [
      "Jackpot! {target} was carrying a fat wallet, and **{amount}** of it is now yours.",
      "{target} left their wallet wide open. You cleared out **{amount}**."
    ]
  },
  {
    scene: "scraps",
    success: true,
    weight: 2,
    take: [0.01, 0.05],
    lines: [
      "You got away, but only with **{amount}** of {target}'s loose change.",
      "{target} spotted you at the last second. You escaped with just **{amount}**."
    ]
  },
  {
    scene: "caught",
    success: false,
    weight: 20,
    fine: import_constants.ECONOMY.robFinePercent,
    lines: [
      "The police caught you going through {target}'s pockets. You were fined **{amount}**.",
      "{target} called for help and a guard grabbed you. That cost you **{amount}** in fines.",
      "Caught on camera robbing {target}. The fine is **{amount}**."
    ]
  },
  {
    scene: "fought",
    success: false,
    weight: 12,
    fine: 0.1,
    toTarget: true,
    lines: [
      "{target} fought back and took **{amount}** off you instead.",
      "You picked the wrong target. {target} turned the tables and robbed you of **{amount}**."
    ]
  },
  {
    scene: "dog",
    success: false,
    weight: 8,
    fine: 0.08,
    lines: [
      "{target}'s guard dog chased you down the street. Patching yourself up cost **{amount}**.",
      "A dog you did not see coming bit you while you went for {target}. The doctor charged **{amount}**."
    ]
  },
  {
    scene: "slipped",
    success: false,
    weight: 12,
    lines: [
      "You tripped over your own feet and {target} walked off. You got nothing, but lost nothing either.",
      "{target} crossed the road before you could get close. Empty-handed this time.",
      "You lost your nerve at the last moment and left {target} alone."
    ]
  },
  {
    scene: "dropped",
    success: false,
    weight: 8,
    lines: [
      "You grabbed {target}'s wallet, then dropped it running away. Nothing gained.",
      "{target}'s wallet was empty apart from receipts. You threw it back."
    ]
  }
];
function pickScene(roll = import_node_crypto.randomInt) {
  const total = ROBBERY_SCENES.reduce((sum, rule) => sum + rule.weight, 0);
  let point = roll(total);
  for (const rule of ROBBERY_SCENES) {
    if (point < rule.weight) return rule;
    point -= rule.weight;
  }
  return ROBBERY_SCENES[0];
}
function planRobbery(wallets, roll = import_node_crypto.randomInt) {
  const rule = pickScene(roll);
  const line = rule.lines[roll(rule.lines.length)];
  if (rule.take !== void 0) {
    const [low, high] = rule.take;
    const least = Math.max(1, Math.floor(wallets.target * low));
    const most = Math.max(least, Math.floor(wallets.target * high));
    return { rule, amount: least + roll(most - least + 1), line };
  }
  return { rule, amount: Math.floor(wallets.robber * (rule.fine ?? 0)), line };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ROBBERY_SCENES,
  planRobbery
});
//# sourceMappingURL=robbery.util.js.map