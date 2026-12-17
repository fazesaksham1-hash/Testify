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
var rouletteActions_util_exports = {};
__export(rouletteActions_util_exports, {
  changeChip: () => changeChip,
  clearMyBets: () => clearMyBets,
  openRound: () => openRound,
  openingChip: () => openingChip,
  placeBets: () => placeBets,
  refundLine: () => refundLine,
  rememberRoundMessage: () => rememberRoundMessage,
  spinNow: () => spinNow,
  spinOverdueRounds: () => spinOverdueRounds,
  spinRound: () => spinRound,
  tableView: () => tableView
});
module.exports = __toCommonJS(rouletteActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_casinoStatsRepository = require("../../database/repositories/casinoStatsRepository.js");
var import_economyRepository = require("../../database/repositories/economyRepository.js");
var import_rouletteRepository = require("../../database/repositories/rouletteRepository.js");
var import_rouletteWheel = require("../canvas/rouletteWheel.util.js");
var import_casino = require("./casino.constants.js");
var import_casinoActions = require("./casinoActions.util.js");
var import_casinoSettings = require("./casinoSettings.util.js");
var import_roulette = require("./roulette.util.js");
var import_roulettePanel = require("./roulettePanel.util.js");
var import_rouletteRound = require("./rouletteRound.util.js");
var import_amount = require("../format/amount.util.js");
var import_format = require("../format/format.util.js");
const closed = () => new import_errors.UserFacingError("Betting on that round has closed. Wait for the next one.");
async function editRoundMessage(client, round, message) {
  if (round.messageId === null) return;
  try {
    const channel = await client.channels.fetch(round.channelId);
    if (channel?.isTextBased() === true) await channel.messages.edit(round.messageId, message);
  } catch (error) {
    client.logger.debug({ err: (0, import_errors.toError)(error) }, "[CASINO] Could not update a roulette round's message");
  }
}
async function openRound(where, host, chip, now = Date.now()) {
  return (0, import_rouletteRepository.openRound)({
    ...where,
    hostId: host.userId,
    hostName: host.name,
    private: host.private,
    chip,
    closesAt: null,
    expiresAt: new Date(now + import_casino.ROULETTE_ROUND.keepMs)
  });
}
function openingChip(settings) {
  const chip = Math.max(import_casino.ROULETTE_ROUND.defaultChip, settings.minBet);
  return settings.maxBet === null ? chip : Math.min(chip, settings.maxBet);
}
async function startCountdown(client, roundId, now) {
  const closesAt = new Date(now + import_casino.ROULETTE_ROUND.bettingMs);
  const started = await (0, import_rouletteRepository.startClock)(roundId, closesAt, new Date(closesAt.getTime() + import_casino.ROULETTE_ROUND.keepMs));
  if (started) {
    client.timers.after(`roulette-${roundId}`, import_casino.ROULETTE_ROUND.bettingMs, async () => {
      await spinRound(client, roundId);
    });
  }
}
async function tableView(round) {
  return (0, import_rouletteRound.roundView)(round, await (0, import_rouletteRepository.recentPockets)(round.guildId, round.channelId, import_casino.ROULETTE_ROUND.history));
}
async function rememberRoundMessage(roundId, messageId) {
  await (0, import_rouletteRepository.attachRoundMessage)(roundId, messageId);
}
async function openTable(roundId, userId, now) {
  const round = await (0, import_rouletteRepository.findRound)(roundId);
  if (round?.status !== "betting") throw closed();
  if (round.private === true && round.hostId !== userId) {
    const host = round.hostName ? `${(0, import_format.escapeMarkdown)(round.hostName)}'s` : "somebody else's";
    throw new import_errors.UserFacingError(`That is ${host} private table. Open your own with \`/casino roulette\`.`);
  }
  if (round.closesAt !== null && new Date(round.closesAt).getTime() <= now) throw closed();
  return round;
}
async function placeBets(client, seat, roundId, bets, now = Date.now()) {
  const round = await openTable(roundId, seat.userId, now);
  const placed = round.players[seat.userId]?.bets.length ?? 0;
  const room = import_casino.ROULETTE_ROUND.maxBets - placed;
  if (room <= 0) throw new import_errors.UserFacingError(`You already have ${String(import_casino.ROULETTE_ROUND.maxBets)} bets on this round.`);
  if (bets.length > room) {
    throw new import_errors.UserFacingError(`You can place ${String(room)} more ${room === 1 ? "bet" : "bets"} on this round.`);
  }
  const chip = round.players[seat.userId]?.chip ?? round.chip;
  const { wallet } = await (0, import_economyRepository.requireAccount)(seat.guildId, seat.userId);
  if (wallet < chip * bets.length) throw shortOf(chip * bets.length, wallet);
  const { bet: total } = await (0, import_casinoActions.takeStake)(seat, String(chip * bets.length));
  if (round.closesAt === null) await startCountdown(client, roundId, now);
  const updated = await (0, import_rouletteRepository.addBets)(
    roundId,
    { userId: seat.userId, name: seat.name },
    bets.map((bet) => ({ spot: (0, import_roulette.spotKey)(bet), amount: chip })),
    import_casino.ROULETTE_ROUND.maxBets,
    now
  );
  if (updated === null) {
    await (0, import_casinoActions.payOut)(seat, total);
    throw new import_errors.UserFacingError("Betting closed, or your bets filled up, before that one landed. Your chips are back.");
  }
  return updated;
}
function shortOf(needed, wallet) {
  return new import_errors.UserFacingError(
    `That needs **${(0, import_format.formatNumber)(needed)}** and you have **${(0, import_format.formatNumber)(wallet)}** in your wallet. ` + (wallet > 0 ? "Pick a smaller chip with the \u{1FA99} buttons." : "Earn some first, then come back to the table.")
  );
}
async function changeChip(seat, roundId, amount, now = Date.now()) {
  await openTable(roundId, seat.userId, now);
  const { wallet } = await (0, import_economyRepository.requireAccount)(seat.guildId, seat.userId);
  const chip = (0, import_amount.resolveAmount)(amount, wallet);
  if (chip > wallet) {
    throw new import_errors.UserFacingError(
      `A **${(0, import_format.formatNumber)(chip)}** chip is more than you have: your wallet holds **${(0, import_format.formatNumber)(wallet)}**. Pick a smaller one.`
    );
  }
  const refusal = (0, import_casinoSettings.betLimitRefusal)(await (0, import_casinoSettings.readCasinoSettings)(seat.guildId), chip);
  if (refusal !== null) throw new import_errors.UserFacingError(refusal);
  if (await (0, import_rouletteRepository.setSeatChip)(roundId, { userId: seat.userId, name: seat.name }, chip, now) === null) throw closed();
  return { chip, wallet };
}
async function clearMyBets(seat, roundId) {
  const before = await (0, import_rouletteRepository.clearBets)(roundId, seat.userId);
  if (before === null) {
    const round2 = await (0, import_rouletteRepository.findRound)(roundId);
    if (round2?.status !== "betting") throw closed();
    throw new import_errors.UserFacingError("You have no chips on this round.");
  }
  const refunded = (before.players[seat.userId]?.bets ?? []).reduce((sum, placed) => sum + placed.amount, 0);
  await (0, import_casinoActions.payOut)(seat, refunded);
  const round = await (0, import_rouletteRepository.findRound)(roundId);
  if (round === null) throw closed();
  return { round, refunded };
}
function refundLine(refunded) {
  return `Your ${(0, import_format.formatNumber)(refunded)} is back in your wallet.`;
}
async function payEveryone(round, view, pocket) {
  const results = (0, import_rouletteRound.roundResults)(view, pocket);
  for (const result of results) {
    await (0, import_casinoActions.payOut)({ guildId: round.guildId, userId: result.player.userId }, result.returned);
  }
  await (0, import_casinoStatsRepository.recordCasinoPlays)(
    results.map((result) => ({
      guildId: round.guildId,
      userId: result.player.userId,
      game: "roulette",
      staked: result.staked,
      returned: result.returned
    }))
  );
}
async function spinRound(client, roundId, roll) {
  const pocket = (0, import_roulette.spinRoulette)(roll);
  const round = await (0, import_rouletteRepository.claimRound)(roundId, pocket);
  if (round === null) return null;
  const history = await (0, import_rouletteRepository.recentPockets)(round.guildId, round.channelId, import_casino.ROULETTE_ROUND.history);
  const view = (0, import_rouletteRound.roundView)(round, history);
  await payEveryone(round, view, pocket);
  const spun = view.players.some((player) => (0, import_rouletteRound.staked)(player) > 0);
  await (0, import_rouletteRepository.finishRound)(roundId, spun);
  if (!spun) {
    await editRoundMessage(client, round, (0, import_roulettePanel.roundSettledMessage)(view, null));
    return view;
  }
  const spin = (0, import_rouletteWheel.rouletteSpin)(pocket);
  await editRoundMessage(client, round, (0, import_roulettePanel.roundSpinningMessage)(view, spin.gif));
  const landed = { ...view, history: [pocket, ...history].slice(0, import_casino.ROULETTE_ROUND.history) };
  client.timers.after(
    `roulette-reveal-${roundId}`,
    spin.durationMs + import_casino.CASINO_TIMING.revealMarginMs,
    () => editRoundMessage(client, round, (0, import_roulettePanel.roundSettledMessage)(landed, (0, import_rouletteWheel.rouletteStill)(pocket)))
  );
  return view;
}
async function spinNow(client, seat, roundId, roll) {
  const round = await (0, import_rouletteRepository.findRound)(roundId);
  if (round?.status !== "betting") throw closed();
  if (round.private !== true) throw new import_errors.UserFacingError("Only a private table can be spun early.");
  if (round.hostId !== seat.userId) throw new import_errors.UserFacingError("Only whoever opened this table can spin it.");
  if (Object.values(round.players).every((player) => player.bets.length === 0)) {
    throw new import_errors.UserFacingError("Put a chip down first, then spin.");
  }
  client.timers.stop(`roulette-${roundId}`);
  const view = await spinRound(client, roundId, roll);
  if (view === null) throw closed();
  return view;
}
async function spinOverdueRounds(client, now = Date.now()) {
  const rounds = await (0, import_rouletteRepository.overdueRounds)(new Date(now - import_casino.ROULETTE_ROUND.overdueMs), 10);
  for (const round of rounds) {
    const settled = await spinRound(client, String(round._id));
    if (settled !== null) client.logger.debug({ guildId: round.guildId }, "[CASINO] Spun an overdue roulette round");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  changeChip,
  clearMyBets,
  openRound,
  openingChip,
  placeBets,
  refundLine,
  rememberRoundMessage,
  spinNow,
  spinOverdueRounds,
  spinRound,
  tableView
});
//# sourceMappingURL=rouletteActions.util.js.map