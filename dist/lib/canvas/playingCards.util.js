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
var playingCards_util_exports = {};
__export(playingCards_util_exports, {
  CARD_HEIGHT: () => CARD_HEIGHT,
  CARD_WIDTH: () => CARD_WIDTH,
  blankCanvas: () => blankCanvas,
  drawCard: () => drawCard,
  drawFelt: () => drawFelt,
  drawPill: () => drawPill,
  handSpacing: () => handSpacing
});
module.exports = __toCommonJS(playingCards_util_exports);
var import_canvas = require("@napi-rs/canvas");
var import_canvas2 = require("./canvas.util.js");
var import_text = require("./text.util.js");
var import_cards = require("../casino/cards.util.js");
const CARD_WIDTH = 92;
const CARD_HEIGHT = 128;
const RED = "#c8202c";
const BLACK = "#16161c";
function drawSuit(ctx, suit, x, y, size) {
  const s = size / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = suit === "hearts" || suit === "diamonds" ? RED : BLACK;
  ctx.beginPath();
  const heart = (flip) => {
    ctx.moveTo(0, s * 0.85 * flip);
    ctx.bezierCurveTo(-s * 1.1, s * 0.1 * flip, -s * 0.75, -s * 0.85 * flip, 0, -s * 0.35 * flip);
    ctx.bezierCurveTo(s * 0.75, -s * 0.85 * flip, s * 1.1, s * 0.1 * flip, 0, s * 0.85 * flip);
  };
  switch (suit) {
    case "hearts":
      heart(1);
      ctx.fill();
      break;
    case "diamonds":
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.72, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      break;
    case "spades":
      ctx.translate(0, -s * 0.12);
      heart(-1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, s * 0.2);
      ctx.lineTo(s * 0.3, s * 1);
      ctx.lineTo(-s * 0.3, s * 1);
      ctx.closePath();
      ctx.fill();
      break;
    case "clubs":
      for (const [cx, cy] of [
        [0, -s * 0.45],
        [-s * 0.45, s * 0.12],
        [s * 0.45, s * 0.12]
      ]) {
        ctx.moveTo(cx + s * 0.38, cy);
        ctx.arc(cx, cy, s * 0.38, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.28, s * 0.98);
      ctx.lineTo(-s * 0.28, s * 0.98);
      ctx.closePath();
      ctx.fill();
      break;
  }
  ctx.restore();
}
function drawBack(ctx, x, y, width, height) {
  (0, import_canvas2.roundedRect)(ctx, x + 6, y + 6, width - 12, height - 12, 6);
  ctx.fillStyle = "#1e3f8f";
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 2;
  for (let line = -height; line < width + height; line += 10) {
    ctx.beginPath();
    ctx.moveTo(x + line, y);
    ctx.lineTo(x + line + height, y + height);
    ctx.moveTo(x + line + height, y);
    ctx.lineTo(x + line, y + height);
    ctx.stroke();
  }
  ctx.restore();
}
function drawCard(ctx, card, x, y, width = CARD_WIDTH, height = CARD_HEIGHT) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  (0, import_canvas2.roundedRect)(ctx, x, y, width, height, 9);
  ctx.fillStyle = "#fbfaf6";
  ctx.fill();
  ctx.restore();
  (0, import_canvas2.roundedRect)(ctx, x, y, width, height, 9);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#c9c4b8";
  ctx.stroke();
  if (card === null) {
    drawBack(ctx, x, y, width, height);
    return;
  }
  const scale = width / CARD_WIDTH;
  const colour = (0, import_cards.isRed)(card) ? RED : BLACK;
  const corner = (rotate) => {
    ctx.save();
    if (rotate) {
      ctx.translate(x + width, y + height);
      ctx.rotate(Math.PI);
    } else {
      ctx.translate(x, y);
    }
    (0, import_text.drawText)(ctx, card.rank, 17 * scale, 21 * scale, {
      size: Math.round(24 * scale),
      weight: 700,
      colour,
      align: "center",
      maxWidth: 30 * scale,
      minSize: Math.round(16 * scale)
    });
    drawSuit(ctx, card.suit, 17 * scale, 42 * scale, 15 * scale);
    ctx.restore();
  };
  corner(false);
  corner(true);
  const face = card.rank === "J" || card.rank === "Q" || card.rank === "K";
  if (face) {
    (0, import_text.drawText)(ctx, card.rank, x + width / 2, y + height / 2 - 12 * scale, {
      size: Math.round(44 * scale),
      weight: 700,
      colour,
      align: "center"
    });
    drawSuit(ctx, card.suit, x + width / 2, y + height / 2 + 26 * scale, 22 * scale);
  } else {
    drawSuit(ctx, card.suit, x + width / 2, y + height / 2, (card.rank === "A" ? 46 : 38) * scale);
  }
}
function drawFelt(ctx, width, height) {
  const felt = ctx.createRadialGradient(width / 2, height / 2, 30, width / 2, height / 2, width * 0.7);
  felt.addColorStop(0, "#1a6b4a");
  felt.addColorStop(1, "#0b3524");
  ctx.fillStyle = felt;
  ctx.fillRect(0, 0, width, height);
  (0, import_canvas2.roundedRect)(ctx, 8, 8, width - 16, height - 16, 18);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 215, 106, 0.45)";
  ctx.stroke();
}
const PILL = { height: 32, padding: 14, gap: 8 };
const PILL_LABEL = { size: 14, weight: 600, colour: "rgba(255, 255, 255, 0.72)" };
function drawPill(ctx, label, value, x, y, options = {}) {
  const figure = { size: 19, weight: 700, colour: options.accent ?? "#ffffff" };
  const labelWidth = (0, import_text.measureText)(ctx, label, PILL_LABEL);
  const width = PILL.padding * 2 + labelWidth + PILL.gap + (0, import_text.measureText)(ctx, value, figure);
  const left = options.align === "center" ? x - width / 2 : x;
  (0, import_canvas2.roundedRect)(ctx, left, y - PILL.height / 2, width, PILL.height, PILL.height / 2);
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.stroke();
  (0, import_text.drawText)(ctx, label, left + PILL.padding, y, PILL_LABEL);
  (0, import_text.drawText)(ctx, value, left + PILL.padding + labelWidth + PILL.gap, y, figure);
  return width;
}
function handSpacing(count, room, width = CARD_WIDTH) {
  if (count <= 1) return 0;
  return Math.min(width + 12, (room - width) / (count - 1));
}
function blankCanvas(width, height) {
  const canvas = (0, import_canvas.createCanvas)(width, height);
  return { canvas, ctx: canvas.getContext("2d") };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CARD_HEIGHT,
  CARD_WIDTH,
  blankCanvas,
  drawCard,
  drawFelt,
  drawPill,
  handSpacing
});
//# sourceMappingURL=playingCards.util.js.map