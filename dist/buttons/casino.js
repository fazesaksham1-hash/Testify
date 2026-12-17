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
var casino_exports = {};
__export(casino_exports, {
  default: () => casino_default
});
module.exports = __toCommonJS(casino_exports);
var import_button = require("../core/button.js");
var import_checks = require("../core/checks.js");
var import_errors = require("../core/errors.js");
var import_casinoRepository = require("../database/repositories/casinoRepository.js");
var import_casino = require("../lib/casino/index.js");
var import_shared = require("@testify/shared");
const stale = () => new import_errors.UserFacingError("That button no longer knows what it was for. Start a new game.");
async function admit(client, player, game) {
  const refused = await (0, import_checks.checkCasinoPlay)(client, player, game);
  if (refused !== null) throw new import_errors.UserFacingError((0, import_checks.refusalText)(refused));
}
async function playAgain(interaction, client, player, args) {
  const [game, call, stake] = args;
  if (game === void 0 || call === void 0 || stake === void 0 || !(0, import_shared.isCasinoGame)(game)) return;
  await admit(client, player, game);
  if (game === "roulette") {
    const chip = Number(stake);
    if (!Number.isSafeInteger(chip) || chip <= 0) throw stale();
    const round = await (0, import_casino.openRound)(
      { guildId: player.guildId, channelId: interaction.channelId, messageId: interaction.message.id },
      { userId: player.userId, name: interaction.user.globalName ?? interaction.user.username, private: false },
      chip
    );
    if (round === null) throw new import_errors.UserFacingError("A new round is already starting here.");
    await interaction.update((0, import_casino.roundBettingMessage)(await (0, import_casino.tableView)(round)));
    return;
  }
  if ((0, import_casino.isInstantGame)(game)) {
    await interaction.deferUpdate();
    await (0, import_casino.playInstant)(interaction, client, player, stake, (bet) => {
      const outcome = (0, import_casino.outcomeFor)(game, call, bet);
      if (outcome === null) throw stale();
      return outcome;
    });
    return;
  }
  let hand;
  if (game === "blackjack") {
    const started = await (0, import_casino.startBlackjack)(player, stake);
    hand = started.hand;
    await interaction.update((0, import_casino.blackjackMessage)(started.view, player.userId));
  } else {
    const started = await (0, import_casino.startHiLoHand)(player, stake);
    hand = started.hand;
    await interaction.update((0, import_casino.hiloMessage)(started.view, player.userId));
  }
  if (hand !== null) await (0, import_casinoRepository.attachHandMessage)(hand, interaction.channelId, interaction.message.id);
}
var casino_default = (0, import_button.defineButton)({
  id: import_casino.CASINO_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (interaction.guildId === null) return;
    const player = { guildId: interaction.guildId, userId: interaction.user.id };
    if (!interaction.isButton()) return;
    switch (context.action) {
      case "again":
        await playAgain(interaction, context.client, player, context.args);
        return;
      case "bj-hit":
      case "bj-stand":
      case "bj-double": {
        const action = context.action === "bj-hit" ? "hit" : context.action === "bj-stand" ? "stand" : "double";
        await interaction.update((0, import_casino.blackjackMessage)(await (0, import_casino.playBlackjack)(player, action), player.userId));
        return;
      }
      case "hl-higher":
      case "hl-lower":
        await interaction.update(
          (0, import_casino.hiloMessage)(await (0, import_casino.callHiLo)(player, context.action === "hl-higher" ? "higher" : "lower"), player.userId)
        );
        return;
      case "hl-cash":
        await interaction.update((0, import_casino.hiloMessage)(await (0, import_casino.cashOutHiLo)(player), player.userId));
        return;
      default:
        return;
    }
  }
});
//# sourceMappingURL=casino.js.map