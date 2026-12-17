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
var casinoPanel_util_exports = {};
__export(casinoPanel_util_exports, {
  blackjackMessage: () => blackjackMessage,
  hiloMessage: () => hiloMessage,
  instantSettledMessage: () => instantSettledMessage,
  instantSpinningMessage: () => instantSpinningMessage
});
module.exports = __toCommonJS(casinoPanel_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_cardTable = require("../canvas/cardTable.util.js");
var import_blackjack = require("./blackjack.util.js");
var import_cards = require("./cards.util.js");
var import_casino = require("./casino.constants.js");
var import_casinoSettings = require("./casinoSettings.util.js");
var import_hilo = require("./hilo.util.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
const TONE_COLOUR = {
  win: import_theme.theme.colours.success,
  even: import_theme.theme.colours.warning,
  lose: import_theme.theme.colours.error
};
function withFile(parts, file, tone) {
  const box = (0, import_containers.container)({ category: "casino", ...tone === void 0 ? {} : { accent: TONE_COLOUR[tone] }, parts });
  return { ...(0, import_containers.containerMessage)(box), files: Array.isArray(file) ? file : [file], attachments: [] };
}
function heading(game) {
  return `## ${import_casinoSettings.CASINO_GAME_EMOJI[game]} ${import_casinoSettings.CASINO_GAME_LABELS[game]}`;
}
function gameLine(game, bet) {
  return `${import_casinoSettings.CASINO_GAME_EMOJI[game]} **${import_casinoSettings.CASINO_GAME_LABELS[game]}** \xB7 ${bet}`;
}
function resultTone(staked, returned) {
  if (returned > staked) return "win";
  return returned === staked ? "even" : "lose";
}
function resultHeadline(staked, returned) {
  switch (resultTone(staked, returned)) {
    case "win":
      return `# ${import_theme.theme.emoji.confetti} Congratulations, you won ${(0, import_format.formatNumber)(returned - staked)}!`;
    case "even":
      return `# \u{1F91D} Your ${(0, import_format.formatNumber)(staked)} came back`;
    case "lose":
      return `# \u{1F4B8} You lost ${(0, import_format.formatNumber)(staked - returned)}`;
  }
}
function payoutLine(staked, returned) {
  if (returned === 0 || returned === staked) return null;
  if (returned < staked) return `**${(0, import_format.formatNumber)(returned)}** of your **${(0, import_format.formatNumber)(staked)}** came back.`;
  return `**${(0, import_format.formatNumber)(returned)}** paid on a **${(0, import_format.formatNumber)(staked)}** bet.`;
}
function detail(line, staked, returned) {
  const payout = payoutLine(staked, returned);
  return payout === null ? line : `${line}
${payout}`;
}
function walletLine(wallet) {
  return wallet === null ? null : `-# Wallet: ${(0, import_format.formatNumber)(wallet)}`;
}
function againRow(game, call, stake, userId) {
  return (0, import_components.row)(
    (0, import_components.button)({
      id: (0, import_button.customId)(import_casino.CASINO_ID, "again", game, call, String(stake), userId),
      label: `Play again \xB7 ${(0, import_format.formatNumber)(stake)}`,
      emoji: import_casinoSettings.CASINO_GAME_EMOJI[game],
      style: import_discord.ButtonStyle.Primary
    })
  );
}
function instantSpinningMessage(outcome, stake, gif) {
  const file = new import_discord.AttachmentBuilder(gif, { name: `${outcome.file}.gif` });
  return withFile(
    [
      (0, import_containers.text)(heading(outcome.game)),
      (0, import_containers.text)(`Bet **${(0, import_format.formatNumber)(stake)}** on **${outcome.betLine}**`),
      (0, import_containers.gallery)(`attachment://${outcome.file}.gif`),
      (0, import_containers.text)("-# Good luck\u2026")
    ],
    file
  );
}
function instantSettledMessage(outcome, stake, wallet, userId, still) {
  const files = [new import_discord.AttachmentBuilder(still, { name: `${outcome.file}.png` })];
  const parts = [
    (0, import_containers.text)(resultHeadline(stake, outcome.returned)),
    (0, import_containers.text)(gameLine(outcome.game, `Bet **${(0, import_format.formatNumber)(stake)}** on **${outcome.betLine}**`)),
    (0, import_containers.gallery)(`attachment://${outcome.file}.png`)
  ];
  parts.push((0, import_containers.text)(detail(outcome.result, stake, outcome.returned)));
  const walletText = walletLine(wallet);
  if (walletText !== null) parts.push((0, import_containers.text)(walletText));
  parts.push(againRow(outcome.game, outcome.again, stake, userId));
  return withFile(parts, files, resultTone(stake, outcome.returned));
}
const VERDICT_TEXT = {
  blackjack: "**Blackjack!** A natural pays 3 to 2.",
  win: "**You win.**",
  push: "**Push.** Neither hand beats the other.",
  lose: "**The dealer wins.**",
  bust: "**Bust.** Over 21.",
  "dealer-blackjack": "**The dealer has blackjack.**"
};
const VERDICT_BANNER = {
  blackjack: { text: "Blackjack!", tone: "win" },
  win: { text: "You win", tone: "win" },
  push: { text: "Push", tone: "push" },
  lose: { text: "Dealer wins", tone: "lose" },
  bust: { text: "Bust", tone: "lose" },
  "dealer-blackjack": { text: "Dealer blackjack", tone: "lose" }
};
function blackjackMessage(view, userId) {
  const playing = view.verdict === null;
  const image = (0, import_cardTable.blackjackTable)({
    dealer: view.state.dealer,
    player: view.state.player,
    hideHole: playing,
    dealerTotal: String((0, import_blackjack.handValue)(playing ? view.state.dealer.slice(0, 1) : view.state.dealer)),
    playerTotal: String((0, import_blackjack.handValue)(view.state.player)),
    ...view.verdict === null ? {} : { banner: VERDICT_BANNER[view.verdict] }
  });
  const bet = view.state.doubled ? `Bet **${(0, import_format.formatNumber)(view.bet)}**, doubled to **${(0, import_format.formatNumber)(view.staked)}**` : `Bet **${(0, import_format.formatNumber)(view.staked)}**`;
  const parts = [
    ...view.verdict === null ? [(0, import_containers.text)(heading("blackjack")), (0, import_containers.text)(bet)] : [(0, import_containers.text)(resultHeadline(view.staked, view.returned)), (0, import_containers.text)(gameLine("blackjack", bet))],
    (0, import_containers.gallery)("attachment://blackjack.png", `You hold ${view.state.player.map(import_cards.cardLabel).join(" ")}.`)
  ];
  if (view.verdict === null) {
    parts.push(
      (0, import_components.row)(
        (0, import_components.button)({ id: (0, import_button.customId)(import_casino.CASINO_ID, "bj-hit", userId), label: "Hit", style: import_discord.ButtonStyle.Primary }),
        (0, import_components.button)({ id: (0, import_button.customId)(import_casino.CASINO_ID, "bj-stand", userId), label: "Stand", style: import_discord.ButtonStyle.Secondary }),
        (0, import_components.button)({
          id: (0, import_button.customId)(import_casino.CASINO_ID, "bj-double", userId),
          label: `Double \xB7 ${(0, import_format.formatNumber)(view.bet)}`,
          style: import_discord.ButtonStyle.Success,
          disabled: !(0, import_blackjack.canDouble)(view.state)
        })
      ),
      (0, import_containers.text)(
        `-# Left alone for ${(0, import_format.formatDurationLong)(import_casino.CASINO_TIMING.handIdleMs)}, the hand stands on its own and is paid.`
      )
    );
  } else {
    parts.push((0, import_containers.divider)(), (0, import_containers.text)(detail(VERDICT_TEXT[view.verdict], view.staked, view.returned)));
    if (view.auto === true) parts.push((0, import_containers.text)("-# You left the hand alone, so it stood for you."));
    const walletText = walletLine(view.wallet);
    if (walletText !== null) parts.push((0, import_containers.text)(walletText));
    parts.push(againRow("blackjack", "deal", view.bet, userId));
  }
  return withFile(
    parts,
    new import_discord.AttachmentBuilder(image, { name: "blackjack.png" }),
    view.verdict === null ? void 0 : resultTone(view.staked, view.returned)
  );
}
function stepLabel(step) {
  return step === null ? "\u2014" : `\xD7${step.toFixed(2)}`;
}
function hiloMessage(view, userId) {
  const pot = (0, import_hilo.hiloPayout)(view.state, view.staked);
  const banner = view.phase === "lost" ? { text: "Wrong call", tone: "lose" } : view.phase === "cashed" ? { text: `Cashed out ${(0, import_format.formatNumber)(view.returned)}`, tone: "win" } : view.lastCall === true ? { text: "Correct!", tone: "win" } : void 0;
  const image = (0, import_cardTable.hiloTable)({
    current: view.state.current,
    history: view.state.history,
    multiplier: view.state.multiplier,
    ...banner === void 0 ? {} : { banner }
  });
  const open = view.phase === "open";
  const returned = view.phase === "lost" ? 0 : view.returned;
  const parts = [
    ...open ? [(0, import_containers.text)(heading("hilo")), (0, import_containers.text)(`Bet **${(0, import_format.formatNumber)(view.staked)}** \xB7 Pot **${(0, import_format.formatNumber)(pot)}**`)] : [(0, import_containers.text)(resultHeadline(view.staked, returned)), (0, import_containers.text)(gameLine("hilo", `Bet **${(0, import_format.formatNumber)(view.staked)}**`))],
    (0, import_containers.gallery)("attachment://hilo.png", `The card showing is ${(0, import_cards.cardLabel)(view.state.current)}.`)
  ];
  if (open) {
    const higher = (0, import_hilo.hiloStep)(view.state.current, "higher");
    const lower = (0, import_hilo.hiloStep)(view.state.current, "lower");
    parts.push(
      (0, import_containers.text)("Will the next card be **higher** or **lower**? A tie loses, and aces are high."),
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_casino.CASINO_ID, "hl-higher", userId),
          label: `Higher ${stepLabel(higher)}`,
          emoji: "\u2B06\uFE0F",
          style: import_discord.ButtonStyle.Primary,
          disabled: higher === null
        }),
        (0, import_components.button)({
          id: (0, import_button.customId)(import_casino.CASINO_ID, "hl-lower", userId),
          label: `Lower ${stepLabel(lower)}`,
          emoji: "\u2B07\uFE0F",
          style: import_discord.ButtonStyle.Primary,
          disabled: lower === null
        }),
        (0, import_components.button)({
          id: (0, import_button.customId)(import_casino.CASINO_ID, "hl-cash", userId),
          label: `Cash out \xB7 ${(0, import_format.formatNumber)(pot)}`,
          emoji: "\u{1F4B0}",
          style: import_discord.ButtonStyle.Success
        })
      ),
      (0, import_containers.text)(`-# Left alone for ${(0, import_format.formatDurationLong)(import_casino.CASINO_TIMING.handIdleMs)}, the pot is cashed out for you.`)
    );
  } else {
    parts.push(
      (0, import_containers.divider)(),
      (0, import_containers.text)(
        view.phase === "lost" ? `The next card was **${(0, import_cards.cardLabel)(view.state.current)}**. The pot is gone.` : detail(
          `You cashed out after **${view.state.rounds}** ${view.state.rounds === 1 ? "call" : "calls"}.`,
          view.staked,
          view.returned
        )
      )
    );
    if (view.auto === true) parts.push((0, import_containers.text)("-# You left the table, so the pot was cashed out for you."));
    const walletText = walletLine(view.wallet);
    if (walletText !== null) parts.push((0, import_containers.text)(walletText));
    parts.push(againRow("hilo", "deal", view.staked, userId));
  }
  return withFile(
    parts,
    new import_discord.AttachmentBuilder(image, { name: "hilo.png" }),
    open ? void 0 : resultTone(view.staked, returned)
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  blackjackMessage,
  hiloMessage,
  instantSettledMessage,
  instantSpinningMessage
});
//# sourceMappingURL=casinoPanel.util.js.map