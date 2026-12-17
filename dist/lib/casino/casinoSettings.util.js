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
var casinoSettings_util_exports = {};
__export(casinoSettings_util_exports, {
  CASINO_GAMES: () => import_shared.CASINO_GAMES,
  CASINO_GAME_EMOJI: () => CASINO_GAME_EMOJI,
  CASINO_GAME_LABELS: () => CASINO_GAME_LABELS,
  CASINO_LIMITS: () => import_shared.CASINO_LIMITS,
  applyCasinoSettings: () => applyCasinoSettings,
  betLimitRefusal: () => betLimitRefusal,
  casinoRefusal: () => casinoRefusal,
  limitsLine: () => limitsLine,
  normaliseCasinoSettings: () => normaliseCasinoSettings,
  readCasinoSettings: () => readCasinoSettings
});
module.exports = __toCommonJS(casinoSettings_util_exports);
var import_casinoRepository = require("../../database/repositories/casinoRepository.js");
var import_format = require("../format/format.util.js");
var import_problemText = require("../format/problemText.util.js");
var import_shared = require("@testify/shared");
const CASINO_GAME_LABELS = {
  roulette: "Roulette",
  blackjack: "Blackjack",
  slots: "Slots",
  hilo: "Hi-Lo",
  coinflip: "Coinflip",
  dice: "Dice"
};
const CASINO_GAME_EMOJI = {
  roulette: "\u{1F3A1}",
  blackjack: "\u{1F0CF}",
  slots: "\u{1F3B0}",
  hilo: "\u{1F53C}",
  coinflip: "\u{1FA99}",
  dice: "\u{1F3B2}"
};
function normaliseCasinoSettings(stored) {
  const disabled = new Set(stored?.disabledGames ?? []);
  return {
    enabled: stored?.enabled ?? true,
    games: Object.fromEntries(import_shared.CASINO_GAMES.map((game) => [game, !disabled.has(game)])),
    minBet: stored?.minBet ?? import_shared.CASINO_LIMITS.minBet,
    maxBet: stored?.maxBet ?? null,
    configured: stored !== null
  };
}
function casinoRefusal(settings, game) {
  if (!settings.enabled) {
    return "The casino is closed in this server. Anybody with Manage Server can open it again with `/casino settings`.";
  }
  if (game !== null && !settings.games[game]) {
    return `${CASINO_GAME_LABELS[game]} is switched off in this server. Try another game at the casino.`;
  }
  return null;
}
function betLimitRefusal(settings, bet) {
  if (bet < settings.minBet) return `The smallest bet at this casino is **${(0, import_format.formatNumber)(settings.minBet)}**.`;
  if (settings.maxBet !== null && bet > settings.maxBet) {
    return `The largest bet at this casino is **${(0, import_format.formatNumber)(settings.maxBet)}**.`;
  }
  return null;
}
function limitsLine(settings) {
  return settings.maxBet === null ? `Bets from **${(0, import_format.formatNumber)(settings.minBet)}**, with no upper limit.` : `Bets from **${(0, import_format.formatNumber)(settings.minBet)}** to **${(0, import_format.formatNumber)(settings.maxBet)}**.`;
}
async function readCasinoSettings(guildId) {
  return normaliseCasinoSettings(await (0, import_casinoRepository.getCasinoSettings)(guildId));
}
async function applyCasinoSettings(guildId, patch, actorId) {
  const current = await readCasinoSettings(guildId);
  const next = {
    enabled: patch.enabled ?? current.enabled,
    games: { ...current.games, ...patch.games },
    minBet: patch.minBet ?? current.minBet,
    maxBet: patch.maxBet === void 0 ? current.maxBet : patch.maxBet,
    configured: true
  };
  const problem = (0, import_shared.casinoProblem)(next);
  if (problem !== null) return { problem: (0, import_problemText.problemText)(problem) };
  await (0, import_casinoRepository.saveCasinoSettings)(
    guildId,
    {
      enabled: next.enabled,
      disabledGames: import_shared.CASINO_GAMES.filter((game) => !next.games[game]),
      minBet: next.minBet,
      maxBet: next.maxBet
    },
    actorId
  );
  return { settings: next };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CASINO_GAMES,
  CASINO_GAME_EMOJI,
  CASINO_GAME_LABELS,
  CASINO_LIMITS,
  applyCasinoSettings,
  betLimitRefusal,
  casinoRefusal,
  limitsLine,
  normaliseCasinoSettings,
  readCasinoSettings
});
//# sourceMappingURL=casinoSettings.util.js.map