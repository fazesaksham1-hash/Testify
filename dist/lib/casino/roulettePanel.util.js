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
var roulettePanel_util_exports = {};
__export(roulettePanel_util_exports, {
  chipChosenLine: () => chipChosenLine,
  roundBettingMessage: () => roundBettingMessage,
  roundSettledMessage: () => roundSettledMessage,
  roundSpinningMessage: () => roundSpinningMessage
});
module.exports = __toCommonJS(roulettePanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_rouletteTable = require("../canvas/rouletteTable.util.js");
var import_casino = require("./casino.constants.js");
var import_casinoSettings = require("./casinoSettings.util.js");
var import_roulette = require("./roulette.util.js");
var import_rouletteRound = require("./rouletteRound.util.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
function roundChips(view) {
  return view.players.flatMap((player) => player.bets.map((placed) => ({ ...placed, seat: player.seat })));
}
function seatEmoji(seat) {
  return import_casino.SEAT_COLOURS[seat % import_casino.SEAT_COLOURS.length].emoji;
}
function betName(bet) {
  switch (bet.kind) {
    case "number":
      return String(bet.number ?? 0);
    case "red":
      return "Red";
    case "black":
      return "Black";
    case "odd":
      return "Odd";
    case "even":
      return "Even";
    case "low":
      return "1\u201318";
    case "high":
      return "19\u201336";
    case "dozen1":
      return "1st 12";
    case "dozen2":
      return "2nd 12";
    case "dozen3":
      return "3rd 12";
    case "column1":
      return "Col 1";
    case "column2":
      return "Col 2";
    case "column3":
      return "Col 3";
  }
}
function playerLine(player) {
  const spots = player.bets.map((placed) => betName(placed.bet)).join(", ");
  return `${seatEmoji(player.seat)} **${(0, import_format.escapeMarkdown)(player.name)}** \xB7 ${String(player.bets.length)}/${String(import_casino.ROULETTE_ROUND.maxBets)} bets \xB7 **${(0, import_format.formatNumber)((0, import_rouletteRound.staked)(player))}** \u2014 ${spots}`;
}
function playersText(view) {
  const betting = view.players.filter((player) => player.bets.length > 0);
  return betting.length === 0 ? "*No bets yet. Be the first to put a chip down.*" : betting.map(playerLine).join("\n");
}
function accessLine(view) {
  if (!view.private) return "\u{1F310} **Public table** \xB7 anybody in the channel can join";
  const host = view.hostName === "" ? "the host" : `**${(0, import_format.escapeMarkdown)(view.hostName)}**`;
  return `\u{1F512} **Private table** \xB7 only ${host} can bet`;
}
function tableTotal(view) {
  return view.players.reduce((sum, player) => sum + (0, import_rouletteRound.staked)(player), 0);
}
const BET_ROWS = [
  [
    { bet: { kind: "red" }, style: import_discord.ButtonStyle.Danger },
    { bet: { kind: "black" }, style: import_discord.ButtonStyle.Secondary },
    { bet: { kind: "odd" }, style: import_discord.ButtonStyle.Primary },
    { bet: { kind: "even" }, style: import_discord.ButtonStyle.Primary }
  ],
  [
    { bet: { kind: "low" }, style: import_discord.ButtonStyle.Primary },
    { bet: { kind: "high" }, style: import_discord.ButtonStyle.Primary },
    { bet: { kind: "dozen1" }, style: import_discord.ButtonStyle.Secondary },
    { bet: { kind: "dozen2" }, style: import_discord.ButtonStyle.Secondary },
    { bet: { kind: "dozen3" }, style: import_discord.ButtonStyle.Secondary }
  ],
  [
    { bet: { kind: "column1" }, style: import_discord.ButtonStyle.Secondary },
    { bet: { kind: "column2" }, style: import_discord.ButtonStyle.Secondary },
    { bet: { kind: "column3" }, style: import_discord.ButtonStyle.Secondary }
  ]
];
function chipChosenLine(chip, wallet) {
  const chips = Math.floor(wallet / chip);
  return `Your chips are now worth **${(0, import_format.formatNumber)(chip)}** each on this round. You have **${(0, import_format.formatNumber)(wallet)}** in your wallet, enough for **${(0, import_format.formatNumber)(chips)}** ${chips === 1 ? "chip" : "chips"}.`;
}
function betButton(roundId, bet, style) {
  return (0, import_components.button)({ id: (0, import_button.customId)(import_casino.ROULETTE_ID, "bet", roundId, (0, import_roulette.spotKey)(bet)), label: betName(bet), style });
}
const POCKET_EMOJI = { red: "\u{1F534}", black: "\u26AB", green: "\u{1F7E2}" };
function historyLine(history) {
  if (history.length === 0) return null;
  const spins = history.map((pocket) => `${POCKET_EMOJI[(0, import_roulette.pocketColour)(pocket)]} **${String(pocket)}**`);
  return `-# Last spins, newest first: ${spins.join(" \xB7 ")}`;
}
function historyParts(view) {
  const line = historyLine(view.history);
  return line === null ? [] : [(0, import_containers.text)(line)];
}
function boardFile(view, pocket) {
  const image = (0, import_rouletteTable.rouletteBoard)({
    chips: roundChips(view),
    history: view.history,
    ...pocket === void 0 ? {} : { pocket }
  });
  return new import_discord.AttachmentBuilder(image, { name: "roulette-table.png" });
}
function finish(parts, files) {
  return { ...(0, import_containers.containerMessage)((0, import_containers.container)({ category: "casino", parts })), files, attachments: [] };
}
function roundBettingMessage(view) {
  const [outside, bands, columns] = BET_ROWS;
  const total = tableTotal(view);
  const parts = [
    (0, import_containers.text)(`## ${import_casinoSettings.CASINO_GAME_EMOJI.roulette} Place your bets!
${accessLine(view)}`),
    (0, import_containers.text)(
      (view.closesAt === null ? `Waiting for the first bet. The wheel spins ${String(import_casino.ROULETTE_ROUND.bettingMs / 1e3)} seconds after it lands.` : `The wheel spins ${(0, import_format.discordTime)(view.closesAt, "R")}. **${(0, import_format.formatNumber)(total)}** on the table.`) + (view.private ? " The host can press **Spin now** once a chip is down." : "")
    ),
    (0, import_containers.gallery)("attachment://roulette-table.png", "The roulette table, with every chip placed so far."),
    ...historyParts(view),
    (0, import_containers.text)(playersText(view)),
    (0, import_components.row)(
      ...outside.map((choice) => betButton(view.id, choice.bet, choice.style)),
      (0, import_components.button)({ id: (0, import_button.customId)(import_casino.ROULETTE_ID, "num", view.id), label: "Number\u2026", emoji: "\u{1F3AF}", style: import_discord.ButtonStyle.Success })
    ),
    (0, import_components.row)(...bands.map((choice) => betButton(view.id, choice.bet, choice.style))),
    (0, import_components.row)(
      ...columns.map((choice) => betButton(view.id, choice.bet, choice.style)),
      (0, import_components.button)({
        id: (0, import_button.customId)(import_casino.ROULETTE_ID, "chip", view.id),
        label: "Other\u2026",
        emoji: "\u{1FA99}",
        style: import_discord.ButtonStyle.Secondary
      }),
      (0, import_components.button)({ id: (0, import_button.customId)(import_casino.ROULETTE_ID, "clear", view.id), label: "Clear mine", style: import_discord.ButtonStyle.Danger })
    ),
    (0, import_components.row)(
      ...import_casino.ROULETTE_ROUND.chips.map(
        (amount) => (0, import_components.button)({
          id: (0, import_button.customId)(import_casino.ROULETTE_ID, "chipto", view.id, String(amount)),
          label: (0, import_format.formatNumber)(amount),
          emoji: "\u{1FA99}",
          style: import_discord.ButtonStyle.Secondary
        })
      )
    ),
    ...view.private ? [
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_casino.ROULETTE_ID, "spin", view.id),
          label: "Spin now",
          emoji: import_casinoSettings.CASINO_GAME_EMOJI.roulette,
          style: import_discord.ButtonStyle.Success,
          disabled: roundChips(view).length === 0
        })
      )
    ] : [],
    (0, import_containers.text)(
      `-# Each press puts one chip down, **${(0, import_format.formatNumber)(view.chip)}** unless you pick another size with the \u{1FA99} buttons, and takes it from your wallet as it lands. Up to ${String(import_casino.ROULETTE_ROUND.maxBets)} bets each. A number pays 35 to 1, a dozen or column 2 to 1, the rest evens.`
    )
  ];
  return finish(parts, [boardFile(view)]);
}
function roundSpinningMessage(view, gif) {
  const parts = [
    (0, import_containers.text)(`## ${import_casinoSettings.CASINO_GAME_EMOJI.roulette} No more bets!
${accessLine(view)}`),
    (0, import_containers.gallery)("attachment://roulette.gif", "The wheel spinning."),
    (0, import_containers.gallery)("attachment://roulette-table.png", "The table as betting closed."),
    ...historyParts(view),
    (0, import_containers.text)(playersText(view)),
    (0, import_containers.text)("-# The ball is rolling\u2026")
  ];
  return finish(parts, [new import_discord.AttachmentBuilder(gif, { name: "roulette.gif" }), boardFile(view)]);
}
function winningSpots(pocket) {
  return import_roulette.ROULETTE_SPOTS.filter((spot) => spot.kind !== "number" && (0, import_roulette.betWins)(spot, pocket)).map(betName);
}
function betLines(player, pocket) {
  const spots = /* @__PURE__ */ new Map();
  for (const placed of player.bets) {
    const key = (0, import_roulette.spotKey)(placed.bet);
    const found = spots.get(key);
    spots.set(key, { bet: placed.bet, amount: (found?.amount ?? 0) + placed.amount });
  }
  return [...spots.values()].map(({ bet, amount }) => {
    const pays = (0, import_roulette.rouletteReturn)(bet.kind);
    const spot = `**${betName(bet)}** (${String(pays - 1)} to 1)`;
    return (0, import_roulette.betWins)(bet, pocket) ? `> \u2705 ${spot} \xB7 ${(0, import_format.formatNumber)(amount)} \u2192 **${(0, import_format.formatNumber)(amount * pays)}**` : `> \u274C ${spot} \xB7 ${(0, import_format.formatNumber)(amount)} lost`;
  });
}
function profitOf(result) {
  return result.returned - result.staked;
}
function playerBlock(result, pocket) {
  const { player } = result;
  const name = `${seatEmoji(player.seat)} **${(0, import_format.escapeMarkdown)(player.name)}**`;
  const profit = profitOf(result);
  const headline = profit > 0 ? `${name} won **${(0, import_format.formatNumber)(profit)}** \u{1F389}` : profit < 0 ? `${name} lost **${(0, import_format.formatNumber)(-profit)}**` : `${name} broke even`;
  const spots = new Set(player.bets.map((placed) => (0, import_roulette.spotKey)(placed.bet))).size;
  const collected = result.returned === 0 ? "nothing came back" : `**${(0, import_format.formatNumber)(result.returned)}** came back`;
  return [
    headline,
    `-# Bet ${(0, import_format.formatNumber)(result.staked)} on ${String(spots)} ${spots === 1 ? "spot" : "spots"} \xB7 ${collected}`,
    ...betLines(player, pocket)
  ].join("\n");
}
function fitted(heading, lines, limit = 3900) {
  let body = heading;
  for (const [index, line] of lines.entries()) {
    const gap = index === 0 ? "\n" : "\n\n";
    const rest = lines.length - index;
    if (body.length + line.length + gap.length > limit - 40) return `${body}
-# \u2026and ${String(rest)} more`;
    body += `${gap}${line}`;
  }
  return body;
}
function resultsText(view, pocket) {
  const results = (0, import_rouletteRound.roundResults)(view, pocket);
  const winners = results.filter((result) => profitOf(result) > 0).sort((a, b) => profitOf(b) - profitOf(a));
  const even = results.filter((result) => profitOf(result) === 0);
  const losers = results.filter((result) => profitOf(result) < 0).sort((a, b) => profitOf(a) - profitOf(b));
  const blocks = (list) => list.map((result) => playerBlock(result, pocket));
  const parts = [
    winners.length > 0 ? fitted("### \u{1F3C6} Winners", blocks(winners)) : "### \u{1F3C6} Winners\n*Nobody came out ahead this time. The house takes the table.*"
  ];
  if (even.length > 0) parts.push(fitted("### \u{1F91D} Broke even", blocks(even)));
  if (losers.length > 0) parts.push(fitted("### \u{1F4B8} Losers", blocks(losers)));
  const paid = results.reduce((sum, result) => sum + result.returned, 0);
  const players = results.length === 1 ? "1 player" : `${String(results.length)} players`;
  parts.push(
    `-# ${accessLine(view)} \xB7 ${players} \xB7 ${(0, import_format.formatNumber)(tableTotal(view))} on the table \xB7 ${(0, import_format.formatNumber)(paid)} paid out. Winnings are already in your wallet.`
  );
  return parts;
}
function playAgainRow(view) {
  return (0, import_components.row)(
    (0, import_components.button)({
      id: view.private ? (0, import_button.customId)(import_casino.ROULETTE_ID, "again", String(view.chip), "private", view.hostId) : (0, import_button.customId)(import_casino.ROULETTE_ID, "again", String(view.chip), "public"),
      label: `New round \xB7 ${(0, import_format.formatNumber)(view.chip)} chip`,
      emoji: import_casinoSettings.CASINO_GAME_EMOJI.roulette,
      style: import_discord.ButtonStyle.Primary
    })
  );
}
function roundSettledMessage(view, still) {
  const { pocket } = view;
  if (pocket === null || roundChips(view).length === 0) {
    return finish(
      [
        (0, import_containers.text)(`## ${import_casinoSettings.CASINO_GAME_EMOJI.roulette} Roulette
${accessLine(view)}`),
        (0, import_containers.text)("Nobody placed a bet before the wheel was due, so it did not spin."),
        playAgainRow(view)
      ],
      []
    );
  }
  const files = [boardFile(view, pocket)];
  const also = winningSpots(pocket);
  const parts = [
    (0, import_containers.text)(
      `# \u{1F3AF} ${String(pocket)} ${(0, import_roulette.pocketColour)(pocket)}` + (also.length === 0 ? "\n-# Zero: only a chip on 0 pays." : `
-# Also paid: ${also.join(" \xB7 ")}`)
    )
  ];
  if (still !== null) {
    files.unshift(new import_discord.AttachmentBuilder(still, { name: "roulette.png" }));
    parts.push((0, import_containers.gallery)("attachment://roulette.png", `The ball landed on ${String(pocket)}.`));
  }
  parts.push(
    (0, import_containers.gallery)("attachment://roulette-table.png", "The table, with the winning chips ringed in gold."),
    ...historyParts(view),
    ...resultsText(view, pocket).map((block) => (0, import_containers.text)(block)),
    playAgainRow(view)
  );
  return finish(parts, files);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  chipChosenLine,
  roundBettingMessage,
  roundSettledMessage,
  roundSpinningMessage
});
//# sourceMappingURL=roulettePanel.util.js.map