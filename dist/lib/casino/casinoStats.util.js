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
var casinoStats_util_exports = {};
__export(casinoStats_util_exports, {
  casinoStatsEmbed: () => casinoStatsEmbed,
  percent: () => percent
});
module.exports = __toCommonJS(casinoStats_util_exports);
var import_casinoSettings = require("./casinoSettings.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
var import_shared = require("@testify/shared");
function percent(part, whole) {
  return whole === 0 ? "0%" : `${(Math.round(part / whole * 1e3) / 10).toLocaleString("en-GB")}%`;
}
function signed(amount) {
  return amount >= 0 ? `+${(0, import_format.formatNumber)(amount)}` : `\u2212${(0, import_format.formatNumber)(-amount)}`;
}
function houseLine(sums) {
  const take = sums.wagered - sums.returned;
  if (take >= 0) return `**${(0, import_format.formatNumber)(take)}** \xB7 ${percent(take, sums.wagered)} of every bet`;
  return `**${signed(take)}** \xB7 the players are ahead`;
}
function winRate(sums) {
  return `**${percent(sums.wins, sums.plays)}**
-# ${(0, import_format.formatNumber)(sums.wins)} won \xB7 ${(0, import_format.formatNumber)(sums.pushes)} even \xB7 ${(0, import_format.formatNumber)(sums.losses)} lost`;
}
function gameName(game) {
  return `${import_casinoSettings.CASINO_GAME_EMOJI[game]} ${import_casinoSettings.CASINO_GAME_LABELS[game]}`;
}
function who(standout, show, game) {
  if (standout === null) return "*Nobody yet*";
  const where = game && standout.game !== void 0 ? ` at ${import_casinoSettings.CASINO_GAME_LABELS[standout.game]}` : "";
  return `${show(standout.amount)} by <@${standout.userId}>${where}`;
}
function gameRow(row) {
  return `${gameName(row.game)} \xB7 **${(0, import_format.formatNumber)(row.plays)}** ${row.plays === 1 ? "play" : "plays"} \xB7 ${(0, import_format.formatNumber)(row.wagered)} bet \xB7 house ${signed(row.wagered - row.returned)} \xB7 ${percent(row.wins, row.plays)} won`;
}
function mineLine(mine) {
  if (mine === null) return "You have not played here yet.";
  return `**${(0, import_format.formatNumber)(mine.plays)}** ${mine.plays === 1 ? "play" : "plays"} \xB7 ${(0, import_format.formatNumber)(mine.wagered)} bet \xB7 **${signed(mine.returned - mine.wagered)}** overall \xB7 ${percent(mine.wins, mine.plays)} won`;
}
function casinoStatsEmbed(report, options) {
  const { game } = options;
  const title = game === null ? "\u{1F3B0} Casino stats" : `${gameName(game)} stats`;
  const { totals } = report;
  if (totals.plays === 0) {
    const what = game === null ? "the casino" : import_casinoSettings.CASINO_GAME_LABELS[game];
    return (0, import_embeds.embed)({
      category: "casino",
      title,
      description: `Nobody has played ${what} in **${options.guildName}** yet. Every game from now on is counted here.`
    });
  }
  const fields = [
    {
      name: "\u{1F3B2} Games played",
      value: `**${(0, import_format.formatNumber)(totals.plays)}**
-# by ${(0, import_format.formatNumber)(totals.players)} ${totals.players === 1 ? "player" : "players"}`,
      inline: true
    },
    { name: "\u{1F4B0} Wagered", value: `**${(0, import_format.formatNumber)(totals.wagered)}**`, inline: true },
    { name: "\u{1F3E6} Paid out", value: `**${(0, import_format.formatNumber)(totals.returned)}**`, inline: true },
    { name: "\u{1F3E0} House take", value: houseLine(totals), inline: true },
    { name: "\u{1F4C8} Win rate", value: winRate(totals), inline: true },
    { name: "\u{1F501} Paid back", value: `**${percent(totals.returned, totals.wagered)}** of every coin bet`, inline: true },
    {
      name: "\u{1F3C6} Biggest win",
      value: who(report.biggestWin, (amount) => `**${(0, import_format.formatNumber)(amount)}**`, game === null),
      inline: true
    },
    {
      name: "\u{1F48E} Biggest bet",
      value: who(report.biggestBet, (amount) => `**${(0, import_format.formatNumber)(amount)}**`, game === null),
      inline: true
    },
    { name: "\u200B", value: "\u200B", inline: true },
    {
      name: "\u{1F340} Furthest ahead",
      value: who(report.topWinner, (amount) => `**${signed(amount)}**`, false),
      inline: true
    },
    {
      name: "\u{1F4B8} Furthest behind",
      value: who(report.topLoser, (amount) => `**${signed(amount)}**`, false),
      inline: true
    },
    { name: "\u200B", value: "\u200B", inline: true }
  ];
  if (game === null) {
    const played = new Set(report.byGame.map((row) => row.game));
    const unplayed = import_shared.CASINO_GAMES.filter((each) => !played.has(each)).map((each) => import_casinoSettings.CASINO_GAME_LABELS[each]);
    fields.push({
      name: "\u{1F3AE} By game",
      value: report.byGame.map(gameRow).join("\n") + (unplayed.length === 0 ? "" : `
-# Not played yet: ${unplayed.join(", ")}`),
      inline: false
    });
  }
  fields.push({ name: "\u{1F64B} Your record", value: mineLine(report.mine), inline: false });
  const since = totals.since === null ? "" : ` since ${(0, import_format.discordTime)(totals.since.getTime(), "D")}`;
  return (0, import_embeds.embed)({
    category: "casino",
    title,
    description: `Everything played at **${options.guildName}**'s ${game === null ? "casino" : "table"}${since}.`,
    fields
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  casinoStatsEmbed,
  percent
});
//# sourceMappingURL=casinoStats.util.js.map