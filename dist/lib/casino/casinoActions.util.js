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
var casinoActions_util_exports = {};
__export(casinoActions_util_exports, {
  payOut: () => payOut,
  playInstant: () => playInstant,
  takeMore: () => takeMore,
  takeStake: () => takeStake
});
module.exports = __toCommonJS(casinoActions_util_exports);
var import_strings = require("../../config/strings.js");
var import_errors = require("../../core/errors.js");
var import_casinoStatsRepository = require("../../database/repositories/casinoStatsRepository.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_casino = require("./casino.constants.js");
var import_casinoPanel = require("./casinoPanel.util.js");
var import_casinoSettings = require("./casinoSettings.util.js");
var import_amount = require("../format/amount.util.js");
async function takeStake(player, amount) {
  const account = await (0, import_economyRepository.requireAccount)(player.guildId, player.userId);
  const bet = (0, import_amount.resolveAmount)(amount, account.wallet);
  const refusal = (0, import_casinoSettings.betLimitRefusal)(await (0, import_casinoSettings.readCasinoSettings)(player.guildId), bet);
  if (refusal !== null) throw new import_errors.UserFacingError(refusal);
  const debited = await (0, import_economyRepository.debitWallet)(player.guildId, player.userId, bet);
  if (debited === null)
    throw new import_errors.UserFacingError(import_strings.strings.economy.insufficientWallet(Math.max(1, bet - account.wallet)));
  await (0, import_economyRepository.incrementCounters)(player.guildId, player.userId, { gambled: 1 });
  return { bet, wallet: debited.wallet };
}
async function takeMore(player, amount) {
  const debited = await (0, import_economyRepository.debitWallet)(player.guildId, player.userId, amount);
  return debited?.wallet ?? null;
}
async function payOut(player, amount) {
  if (amount <= 0) return null;
  return (await (0, import_economyRepository.adjustWallet)(player.guildId, player.userId, amount)).wallet;
}
let reveals = 0;
const drawing = /* @__PURE__ */ new Set();
async function playInstant(responder, client, player, amount, settle) {
  const key = `${player.guildId}:${player.userId}`;
  if (drawing.has(key)) throw new import_errors.UserFacingError("Your last game is still being dealt. Give it a second.");
  const deal = async () => {
    const stake = await takeStake(player, amount);
    const outcome2 = settle(stake.bet);
    const wallet2 = await payOut(player, outcome2.returned) ?? stake.wallet;
    await (0, import_casinoStatsRepository.recordCasinoPlays)([{ ...player, game: outcome2.game, staked: stake.bet, returned: outcome2.returned }]);
    if (!responder.deferred && !responder.replied) await responder.deferReply();
    const spin = outcome2.animate();
    await responder.editReply((0, import_casinoPanel.instantSpinningMessage)(outcome2, stake.bet, spin.gif));
    return { outcome: outcome2, bet: stake.bet, wallet: wallet2, durationMs: spin.durationMs };
  };
  drawing.add(key);
  const dealt = await deal().finally(() => drawing.delete(key));
  const { outcome, bet, wallet } = dealt;
  reveals += 1;
  client.timers.after(`casino-reveal-${reveals}`, dealt.durationMs + import_casino.CASINO_TIMING.revealMarginMs, async () => {
    try {
      await responder.editReply((0, import_casinoPanel.instantSettledMessage)(outcome, bet, wallet, player.userId, outcome.still()));
    } catch (error) {
      client.logger.debug({ err: (0, import_errors.toError)(error) }, "[CASINO] Could not reveal a settled game");
    }
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  payOut,
  playInstant,
  takeMore,
  takeStake
});
//# sourceMappingURL=casinoActions.util.js.map