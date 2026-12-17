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
var cardTable_util_exports = {};
__export(cardTable_util_exports, {
  TABLE_WIDTH: () => TABLE_WIDTH,
  blackjackTable: () => blackjackTable,
  handLayout: () => handLayout,
  hiloTable: () => hiloTable
});
module.exports = __toCommonJS(cardTable_util_exports);
var import_canvas2 = require("./canvas.util.js");
var import_playingCards = require("./playingCards.util.js");
var import_text = require("./text.util.js");
const TABLE_WIDTH = 560;
const BANNER_FILL = { win: "#1f9d55", lose: "#b3242f", push: "#5b6270" };
const BANNER_TEXT = { size: 22, weight: 700, family: import_text.DISPLAY, colour: "#ffffff" };
const GOLD = "#ffd76a";
function drawBanner(ctx, banner, x, y) {
  const width = (0, import_text.measureText)(ctx, banner.text, BANNER_TEXT) + 56;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 3;
  (0, import_canvas2.roundedRect)(ctx, x - width / 2, y - 23, width, 46, 23);
  ctx.fillStyle = BANNER_FILL[banner.tone];
  ctx.fill();
  ctx.restore();
  (0, import_canvas2.roundedRect)(ctx, x - width / 2, y - 23, width, 46, 23);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.stroke();
  (0, import_text.drawText)(ctx, banner.text, x, y + 1, { ...BANNER_TEXT, align: "center" });
}
function handLayout(count, room, tableWidth = TABLE_WIDTH) {
  const spacing = (0, import_playingCards.handSpacing)(count, room);
  const width = import_playingCards.CARD_WIDTH + spacing * Math.max(count - 1, 0);
  return { x: (tableWidth - width) / 2, spacing };
}
function drawHand(ctx, cards, y, room) {
  const { x, spacing } = handLayout(cards.length, room);
  cards.forEach((card, index) => {
    (0, import_playingCards.drawCard)(ctx, card, x + index * spacing, y);
  });
}
const BLACKJACK = { height: 440, dealerLabel: 34, dealerCards: 58, middle: 222, playerCards: 258, playerLabel: 410 };
const BLACKJACK_RULES = "BLACKJACK PAYS 3 TO 2 \xB7 DEALER STANDS ON 17";
function blackjackTable(table) {
  const { canvas, ctx } = (0, import_playingCards.blankCanvas)(TABLE_WIDTH, BLACKJACK.height);
  (0, import_playingCards.drawFelt)(ctx, TABLE_WIDTH, BLACKJACK.height);
  const room = TABLE_WIDTH - 80;
  const centre = TABLE_WIDTH / 2;
  const dealer = table.dealer.map((card, index) => table.hideHole && index === 1 ? null : card);
  (0, import_playingCards.drawPill)(ctx, "Dealer", table.dealerTotal, centre, BLACKJACK.dealerLabel, { align: "center" });
  drawHand(ctx, dealer, BLACKJACK.dealerCards, room);
  if (table.banner === void 0) {
    (0, import_text.drawText)(ctx, BLACKJACK_RULES, centre, BLACKJACK.middle, {
      size: 13,
      weight: 700,
      colour: "rgba(255, 215, 106, 0.55)",
      align: "center"
    });
  } else {
    drawBanner(ctx, table.banner, centre, BLACKJACK.middle);
  }
  drawHand(ctx, table.player, BLACKJACK.playerCards, room);
  (0, import_playingCards.drawPill)(ctx, "You", table.playerTotal, centre, BLACKJACK.playerLabel, { align: "center" });
  return canvas.toBuffer("image/png");
}
const HILO_HISTORY_SHOWN = 7;
function hiloTable(table) {
  const height = 330;
  const { canvas, ctx } = (0, import_playingCards.blankCanvas)(TABLE_WIDTH, height);
  (0, import_playingCards.drawFelt)(ctx, TABLE_WIDTH, height);
  const scale = 1.25;
  const cardRight = 36 + import_playingCards.CARD_WIDTH * scale;
  (0, import_playingCards.drawCard)(ctx, table.current, 36, 36, import_playingCards.CARD_WIDTH * scale, import_playingCards.CARD_HEIGHT * scale);
  const beside = (cardRight + TABLE_WIDTH - 24) / 2;
  (0, import_playingCards.drawPill)(ctx, "Pot", `\xD7${table.multiplier.toFixed(2)}`, beside, 76, { align: "center", accent: GOLD });
  if (table.banner !== void 0) drawBanner(ctx, table.banner, beside, 146);
  const shown = table.history.slice(-HILO_HISTORY_SHOWN);
  if (shown.length > 0) {
    (0, import_text.drawText)(ctx, "Earlier cards", 36, 236, { size: 14, weight: 600, colour: "rgba(255, 255, 255, 0.75)" });
    shown.forEach((card, index) => {
      (0, import_playingCards.drawCard)(ctx, card, 36 + index * 50, 252, import_playingCards.CARD_WIDTH * 0.48, import_playingCards.CARD_HEIGHT * 0.48);
    });
  }
  return canvas.toBuffer("image/png");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TABLE_WIDTH,
  blackjackTable,
  handLayout,
  hiloTable
});
//# sourceMappingURL=cardTable.util.js.map