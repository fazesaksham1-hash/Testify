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
var chanceArt_util_exports = {};
__export(chanceArt_util_exports, {
  PIPS: () => PIPS,
  coinAt: () => coinAt,
  coinStill: () => coinStill,
  coinToss: () => coinToss,
  diceRoll: () => diceRoll,
  diceStill: () => diceStill
});
module.exports = __toCommonJS(chanceArt_util_exports);
var import_canvas2 = require("./canvas.util.js");
var import_gif = require("./gif.util.js");
var import_playingCards = require("./playingCards.util.js");
var import_text = require("./text.util.js");
const COIN_SIZE = 240;
const DICE_WIDTH = 320;
const DICE_HEIGHT = 180;
const TOSS = { frames: 26, frameMs: 45, halfTurns: 9 };
const TUMBLE = { frames: 18, frameMs: 55 };
function coinAt(progress, landed) {
  const eased = 1 - (1 - Math.min(1, Math.max(0, progress))) ** 2;
  const turned = eased * TOSS.halfTurns * Math.PI;
  const flips = Math.floor(turned / Math.PI + 0.5);
  const other = landed === "heads" ? "tails" : "heads";
  return {
    width: Math.abs(Math.cos(turned)),
    side: (TOSS.halfTurns - flips) % 2 === 0 ? landed : other
  };
}
function drawCoin(ctx, width, side, lift) {
  const centre = COIN_SIZE / 2;
  (0, import_playingCards.drawFelt)(ctx, COIN_SIZE, COIN_SIZE);
  ctx.beginPath();
  ctx.ellipse(centre, centre + 78, 60 - lift * 20, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fill();
  const radius = 76;
  const x = Math.max(0.04, width) * radius;
  const y = centre - lift * 26;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(centre, y, x, radius, 0, 0, Math.PI * 2);
  const gold = ctx.createRadialGradient(centre - x * 0.3, y - 30, 10, centre, y, radius);
  gold.addColorStop(0, side === "heads" ? "#ffe89a" : "#e8e8ee");
  gold.addColorStop(1, side === "heads" ? "#c08a1c" : "#8c8f9a");
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = side === "heads" ? "#8a5e10" : "#5c5f69";
  ctx.stroke();
  if (width > 0.35) {
    ctx.translate(centre, y);
    ctx.scale(width, 1);
    (0, import_text.drawText)(ctx, side === "heads" ? "H" : "T", 0, 3, {
      size: 58,
      weight: 700,
      family: import_text.DISPLAY,
      colour: side === "heads" ? "#8a5e10" : "#4d505a",
      align: "center"
    });
  }
  ctx.restore();
}
function coinStill(landed) {
  const { canvas, ctx } = (0, import_playingCards.blankCanvas)(COIN_SIZE, COIN_SIZE);
  drawCoin(ctx, 1, landed, 0);
  return canvas.toBuffer("image/png");
}
function coinToss(landed) {
  const frames = Array.from({ length: TOSS.frames }, (_, index) => {
    const progress = index / (TOSS.frames - 1);
    const coin = coinAt(progress, landed);
    return { draw: (ctx) => drawCoin(ctx, coin.width, coin.side, Math.sin(progress * Math.PI)), delay: TOSS.frameMs };
  });
  frames.push({ draw: (ctx) => drawCoin(ctx, 1, landed, 0), delay: 5e3 });
  return { gif: (0, import_gif.encodeAnimation)(COIN_SIZE, COIN_SIZE, frames), durationMs: TOSS.frames * TOSS.frameMs };
}
const PIPS = {
  1: [[1, 1]],
  2: [
    [0, 0],
    [2, 2]
  ],
  3: [
    [0, 0],
    [1, 1],
    [2, 2]
  ],
  4: [
    [0, 0],
    [2, 0],
    [0, 2],
    [2, 2]
  ],
  5: [
    [0, 0],
    [2, 0],
    [1, 1],
    [0, 2],
    [2, 2]
  ],
  6: [
    [0, 0],
    [2, 0],
    [0, 1],
    [2, 1],
    [0, 2],
    [2, 2]
  ]
};
function drawDie(ctx, face, x, y, size, turn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  (0, import_canvas2.roundedRect)(ctx, -size / 2, -size / 2, size, size, size * 0.18);
  ctx.fillStyle = "#fbfaf6";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = face === 1 ? "#c8202c" : "#16161c";
  for (const [column, row] of PIPS[face] ?? []) {
    ctx.beginPath();
    ctx.arc((column - 1) * size * 0.28, (row - 1) * size * 0.28, size * 0.085, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function diceFrame(ctx, faces, progress) {
  (0, import_playingCards.drawFelt)(ctx, DICE_WIDTH, DICE_HEIGHT);
  const settle = 1 - progress;
  faces.forEach((face, index) => {
    const x = DICE_WIDTH / 2 + (index === 0 ? -60 : 60) + Math.sin(progress * 11 + index) * 18 * settle;
    const y = DICE_HEIGHT / 2 + Math.cos(progress * 9 + index * 2) * 14 * settle;
    drawDie(ctx, face, x, y, 74, settle * (index === 0 ? 5 : -6));
  });
}
function diceStill(dice) {
  const { canvas, ctx } = (0, import_playingCards.blankCanvas)(DICE_WIDTH, DICE_HEIGHT);
  diceFrame(ctx, dice, 1);
  return canvas.toBuffer("image/png");
}
function diceRoll(dice) {
  const frames = Array.from({ length: TUMBLE.frames }, (_, index) => {
    const progress = index / (TUMBLE.frames - 1);
    const faces = index === TUMBLE.frames - 1 ? [dice[0], dice[1]] : [(dice[0] + index * 5) % 6 + 1, (dice[1] + index * 4) % 6 + 1];
    return { draw: (ctx) => diceFrame(ctx, faces, progress), delay: TUMBLE.frameMs };
  });
  frames.push({ draw: (ctx) => diceFrame(ctx, dice, 1), delay: 5e3 });
  return { gif: (0, import_gif.encodeAnimation)(DICE_WIDTH, DICE_HEIGHT, frames), durationMs: TUMBLE.frames * TUMBLE.frameMs };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PIPS,
  coinAt,
  coinStill,
  coinToss,
  diceRoll,
  diceStill
});
//# sourceMappingURL=chanceArt.util.js.map