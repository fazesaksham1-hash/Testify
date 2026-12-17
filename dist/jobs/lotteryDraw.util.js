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
var lotteryDraw_util_exports = {};
__export(lotteryDraw_util_exports, {
  runLotteryDraws: () => runLotteryDraws
});
module.exports = __toCommonJS(lotteryDraw_util_exports);
var import_node_crypto = require("node:crypto");
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_lotteryRepository = require("../database/repositories/lotteryRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_format = require("../lib/format/index.js");
const DRAWS_PER_RUN = 10;
function ticketsHeld(lottery) {
  const held = /* @__PURE__ */ new Map();
  for (const entry of lottery.entries) {
    if (!(entry.tickets > 0)) continue;
    held.set(entry.userId, { userTag: entry.userTag, tickets: (held.get(entry.userId)?.tickets ?? 0) + entry.tickets });
  }
  return held;
}
function pickWinners(lottery, held) {
  const count = Math.min(lottery.maxWinners, held.size);
  if (count === 0) return [];
  const share = Math.floor(lottery.prizePool / count);
  const left = new Map(held);
  let ticketsLeft = [...left.values()].reduce((total, entry) => total + entry.tickets, 0);
  const winners = [];
  while (winners.length < count) {
    let roll = (0, import_node_crypto.randomInt)(ticketsLeft);
    for (const [userId, entry] of left) {
      if (roll >= entry.tickets) {
        roll -= entry.tickets;
        continue;
      }
      left.delete(userId);
      ticketsLeft -= entry.tickets;
      winners.push({ userId, userTag: entry.userTag, prizeAmount: share });
      break;
    }
  }
  return winners;
}
function drawEmbed(lottery, winners, tickets) {
  const nextDraw = { name: "Next draw", value: `<t:${String(Math.floor(lottery.nextDrawTime.getTime() / 1e3))}:R>` };
  if (winners.length === 0) {
    return (0, import_discord2.embed)({
      category: "economy",
      title: "\u{1F39F}\uFE0F Lottery draw",
      description: "Nobody entered this round, so the prize pool rolls over.",
      fields: [{ ...nextDraw, inline: true }]
    });
  }
  const shared = winners.length === 1 ? "went to one winner" : `was shared between ${String(winners.length)} winners`;
  return (0, import_discord2.embed)({
    category: "economy",
    title: "\u{1F39F}\uFE0F Lottery draw",
    description: `**${(0, import_format.formatNumber)(lottery.prizePool)}** ${shared}.`,
    fields: [
      {
        name: "Winners",
        value: winners.map((winner) => `<@${winner.userId}> \u2014 **${(0, import_format.formatNumber)(winner.prizeAmount)}**`).join("\n")
      },
      { name: "Tickets sold", value: (0, import_format.formatNumber)(tickets), inline: true },
      { ...nextDraw, inline: true }
    ]
  });
}
async function runLotteryDraws(client) {
  for (let processed = 0; processed < DRAWS_PER_RUN; processed += 1) {
    const lottery = await (0, import_lotteryRepository.claimDueDraw)();
    if (!lottery) return;
    const held = ticketsHeld(lottery);
    const tickets = [...held.values()].reduce((total, entry) => total + entry.tickets, 0);
    const winners = pickWinners(lottery, held);
    await (0, import_lotteryRepository.recordDraw)(lottery, {
      drawTime: /* @__PURE__ */ new Date(),
      totalPrizePool: lottery.prizePool,
      totalTickets: tickets,
      winners
    });
    for (const winner of winners) await (0, import_economyRepository.adjustWallet)(lottery.guildId, winner.userId, winner.prizeAmount);
    const channel = await client.channels.fetch(lottery.announcementChannelId).catch(() => null);
    if (channel?.isTextBased() && channel.isSendable()) {
      await channel.send({ embeds: [drawEmbed(lottery, winners, tickets)] });
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  runLotteryDraws
});
//# sourceMappingURL=lotteryDraw.util.js.map