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
var casinoHands_util_exports = {};
__export(casinoHands_util_exports, {
  callHiLo: () => callHiLo,
  cashOutHiLo: () => cashOutHiLo,
  playBlackjack: () => playBlackjack,
  settleAbandoned: () => settleAbandoned,
  startBlackjack: () => startBlackjack,
  startHiLoHand: () => startHiLoHand
});
module.exports = __toCommonJS(casinoHands_util_exports);
var import_errors = require("../../core/errors.js");
var import_casinoRepository = require("../../database/repositories/casinoRepository.js");
var import_casinoStatsRepository = require("../../database/repositories/casinoStatsRepository.js");
var import_blackjack = require("./blackjack.util.js");
var import_casino = require("./casino.constants.js");
var import_casinoActions = require("./casinoActions.util.js");
var import_hilo = require("./hilo.util.js");
var import_format = require("../format/format.util.js");
const GAME_NAMES = { blackjack: "blackjack", hilo: "hi-lo" };
function idleUntil() {
  return new Date(Date.now() + import_casino.CASINO_TIMING.handIdleMs);
}
const alreadyPlayed = () => new import_errors.UserFacingError("That hand has already moved on. Use the buttons on its newest message.");
async function heldHand(player, game) {
  const hand = await (0, import_casinoRepository.findHand)(player.guildId, player.userId, game);
  if (hand === null) throw new import_errors.UserFacingError("That hand has already finished.");
  return hand;
}
async function openHeld(player, game, amount, state) {
  if (await (0, import_casinoRepository.findHand)(player.guildId, player.userId, game) !== null) {
    throw new import_errors.UserFacingError(`You already have a ${GAME_NAMES[game]} hand on the table here. Finish that one first.`);
  }
  const stake = await (0, import_casinoActions.takeStake)(player, amount);
  const hand = await (0, import_casinoRepository.openHand)({
    ...player,
    game,
    bet: stake.bet,
    staked: stake.bet,
    state: state(stake.bet),
    expiresAt: idleUntil()
  });
  if (hand === null) {
    await (0, import_casinoActions.payOut)(player, stake.bet);
    throw new import_errors.UserFacingError(`You already have a ${GAME_NAMES[game]} hand on the table here. Finish that one first.`);
  }
  return { hand, bet: stake.bet };
}
async function settleBlackjack(player, hand, state, staked, extra, auto = false) {
  const finished = (0, import_blackjack.finishBlackjack)(state);
  const claimed = await (0, import_casinoRepository.claimHand)(hand);
  if (claimed === null) {
    await (0, import_casinoActions.payOut)(player, extra);
    throw alreadyPlayed();
  }
  const returned = (0, import_blackjack.blackjackReturn)(finished.verdict, staked);
  const wallet = await (0, import_casinoActions.payOut)(player, returned);
  await (0, import_casinoStatsRepository.recordCasinoPlays)([{ ...player, game: "blackjack", staked, returned }]);
  return { state: finished.state, bet: hand.bet, staked, verdict: finished.verdict, returned, wallet, auto };
}
async function startBlackjack(player, amount, roll) {
  const dealt = (0, import_blackjack.dealBlackjack)(roll);
  const { hand, bet } = await openHeld(player, "blackjack", amount, () => dealt);
  const opening = (0, import_blackjack.openingVerdict)(dealt);
  if (opening === null)
    return { hand, view: { state: dealt, bet, staked: bet, verdict: null, returned: 0, wallet: null } };
  const claimed = await (0, import_casinoRepository.claimHand)(hand);
  if (claimed === null) throw alreadyPlayed();
  const returned = (0, import_blackjack.blackjackReturn)(opening, bet);
  const wallet = await (0, import_casinoActions.payOut)(player, returned);
  await (0, import_casinoStatsRepository.recordCasinoPlays)([{ ...player, game: "blackjack", staked: bet, returned }]);
  return { hand: null, view: { state: dealt, bet, staked: bet, verdict: opening, returned, wallet } };
}
async function playBlackjack(player, action) {
  const hand = await heldHand(player, "blackjack");
  const state = hand.state;
  let extra = 0;
  if (action === "double") {
    if (!(0, import_blackjack.canDouble)(state)) throw new import_errors.UserFacingError("You can only double down on your first two cards.");
    if (await (0, import_casinoActions.takeMore)(player, hand.bet) === null) {
      throw new import_errors.UserFacingError(
        `Doubling down takes another **${(0, import_format.formatNumber)(hand.bet)}**, and your wallet cannot cover it.`
      );
    }
    extra = hand.bet;
  }
  const applied = (0, import_blackjack.applyBlackjack)(state, action);
  const staked = hand.staked + extra;
  if (applied.done) return settleBlackjack(player, hand, applied.state, staked, extra);
  if (!await (0, import_casinoRepository.advanceHand)(hand, { state: applied.state, staked, expiresAt: idleUntil() })) {
    await (0, import_casinoActions.payOut)(player, extra);
    throw alreadyPlayed();
  }
  return { state: applied.state, bet: hand.bet, staked, verdict: null, returned: 0, wallet: null };
}
async function startHiLoHand(player, amount, roll) {
  const state = (0, import_hilo.startHiLo)(roll);
  const { hand, bet } = await openHeld(player, "hilo", amount, () => state);
  return { hand, view: { state, staked: bet, phase: "open", returned: 0, wallet: null, lastCall: null } };
}
async function cashOutHand(player, hand, state, auto = false) {
  if (await (0, import_casinoRepository.claimHand)(hand) === null) throw alreadyPlayed();
  const returned = (0, import_hilo.hiloPayout)(state, hand.staked);
  const wallet = await (0, import_casinoActions.payOut)(player, returned);
  await (0, import_casinoStatsRepository.recordCasinoPlays)([{ ...player, game: "hilo", staked: hand.staked, returned }]);
  return { state, staked: hand.staked, phase: "cashed", returned, wallet, lastCall: true, auto };
}
async function callHiLo(player, guess, roll) {
  const hand = await heldHand(player, "hilo");
  const state = hand.state;
  if ((0, import_hilo.hiloStep)(state.current, guess) === null) {
    throw new import_errors.UserFacingError(`Nothing is ${guess} than ${state.current.rank}. Try the other call, or cash out.`);
  }
  const result = (0, import_hilo.guessHiLo)(state, guess, roll);
  if (!result.won) {
    if (await (0, import_casinoRepository.claimHand)(hand) === null) throw alreadyPlayed();
    await (0, import_casinoStatsRepository.recordCasinoPlays)([{ ...player, game: "hilo", staked: hand.staked, returned: 0 }]);
    return { state: result.state, staked: hand.staked, phase: "lost", returned: 0, wallet: null, lastCall: false };
  }
  if (result.state.multiplier >= import_hilo.HILO_MAX_MULTIPLIER) return cashOutHand(player, hand, result.state);
  if (!await (0, import_casinoRepository.advanceHand)(hand, { state: result.state, expiresAt: idleUntil() })) throw alreadyPlayed();
  return { state: result.state, staked: hand.staked, phase: "open", returned: 0, wallet: null, lastCall: true };
}
async function cashOutHiLo(player) {
  const hand = await heldHand(player, "hilo");
  return cashOutHand(player, hand, hand.state);
}
async function settleAbandoned(hand) {
  const player = { guildId: hand.guildId, userId: hand.userId };
  if (hand.game === "blackjack") {
    return {
      game: "blackjack",
      view: await settleBlackjack(player, hand, hand.state, hand.staked, 0, true)
    };
  }
  return { game: "hilo", view: await cashOutHand(player, hand, hand.state, true) };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  callHiLo,
  cashOutHiLo,
  playBlackjack,
  settleAbandoned,
  startBlackjack,
  startHiLoHand
});
//# sourceMappingURL=casinoHands.util.js.map