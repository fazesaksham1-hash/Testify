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
var rouletteTable_util_exports = {};
__export(rouletteTable_util_exports, {
  BOARD_WIDTH: () => BOARD_WIDTH,
  HISTORY_BAND: () => HISTORY_BAND,
  LAYOUT: () => LAYOUT,
  chipSpot: () => chipSpot,
  historySpots: () => historySpots,
  rouletteBoard: () => rouletteBoard,
  spotRect: () => spotRect
});
module.exports = __toCommonJS(rouletteTable_util_exports);
var import_canvas2 = require("./canvas.util.js");
var import_playingCards = require("./playingCards.util.js");
var import_text = require("./text.util.js");
var import_casino = require("../casino/casino.constants.js");
var import_roulette = require("../casino/roulette.util.js");
const LAYOUT = {
  margin: 24,
  zeroWidth: 56,
  cell: 54,
  row: 72,
  columnWidth: 64,
  band: 50
};
const GRID_X = LAYOUT.margin + LAYOUT.zeroWidth;
const GRID_Y = LAYOUT.margin;
const GRID_HEIGHT = LAYOUT.row * 3;
const BOARD_WIDTH = GRID_X + LAYOUT.cell * 12 + LAYOUT.columnWidth + LAYOUT.margin;
const BOARD_HEIGHT = GRID_Y + GRID_HEIGHT + LAYOUT.band * 2 + LAYOUT.margin;
const HISTORY_BAND = 64;
function boardHeight(history) {
  return BOARD_HEIGHT + (history.length > 0 ? HISTORY_BAND : 0);
}
const FILL = { red: "#c0262d", black: "#17181c", green: "#16813d" };
const LINE = "rgba(255, 255, 255, 0.55)";
const GOLD = "#ffd76a";
const OUTSIDE_ROW = ["low", "even", "red", "black", "odd", "high"];
const OUTSIDE_LABEL = {
  low: "1\u201318",
  even: "EVEN",
  odd: "ODD",
  high: "19\u201336",
  dozen1: "1st 12",
  dozen2: "2nd 12",
  dozen3: "3rd 12",
  column1: "2 to 1",
  column2: "2 to 1",
  column3: "2 to 1"
};
function spotRect(bet) {
  switch (bet.kind) {
    case "number": {
      const number = bet.number ?? 0;
      if (number === 0) return { x: LAYOUT.margin, y: GRID_Y, width: LAYOUT.zeroWidth, height: GRID_HEIGHT };
      const column = Math.floor((number - 1) / 3);
      const row = 2 - (number - 1) % 3;
      return { x: GRID_X + column * LAYOUT.cell, y: GRID_Y + row * LAYOUT.row, width: LAYOUT.cell, height: LAYOUT.row };
    }
    case "column1":
    case "column2":
    case "column3": {
      const row = 3 - Number(bet.kind.slice(-1));
      return {
        x: GRID_X + LAYOUT.cell * 12,
        y: GRID_Y + row * LAYOUT.row,
        width: LAYOUT.columnWidth,
        height: LAYOUT.row
      };
    }
    case "dozen1":
    case "dozen2":
    case "dozen3": {
      const dozen = Number(bet.kind.slice(-1)) - 1;
      return {
        x: GRID_X + dozen * LAYOUT.cell * 4,
        y: GRID_Y + GRID_HEIGHT,
        width: LAYOUT.cell * 4,
        height: LAYOUT.band
      };
    }
    case "red":
    case "black":
    case "odd":
    case "even":
    case "low":
    case "high": {
      const index = OUTSIDE_ROW.indexOf(bet.kind);
      return {
        x: GRID_X + index * LAYOUT.cell * 2,
        y: GRID_Y + GRID_HEIGHT + LAYOUT.band,
        width: LAYOUT.cell * 2,
        height: LAYOUT.band
      };
    }
  }
}
function chipLabel(amount) {
  const units = [
    [1e12, "T"],
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"]
  ];
  for (const [size, suffix] of units) {
    if (amount >= size) {
      const scaled = amount / size;
      return `${scaled >= 10 ? String(Math.floor(scaled)) : String(Math.floor(scaled * 10) / 10)}${suffix}`;
    }
  }
  return String(amount);
}
function centre(rect) {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}
function drawDiamond(ctx, x, y, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - 13);
  ctx.lineTo(x + 20, y);
  ctx.lineTo(x, y + 13);
  ctx.lineTo(x - 20, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  ctx.stroke();
}
function chipSpot(bet) {
  const rect = spotRect(bet);
  const middle = centre(rect);
  switch (bet.kind) {
    case "number":
      return (bet.number ?? 0) === 0 ? { x: middle.x, y: middle.y + 44, radius: 20 } : { x: middle.x, y: rect.y + rect.height - 23, radius: 18 };
    case "column1":
    case "column2":
    case "column3":
      return { x: middle.x, y: rect.y + rect.height - 23, radius: 18 };
    case "dozen1":
    case "dozen2":
    case "dozen3":
      return { x: middle.x + 66, y: middle.y, radius: 19 };
    case "red":
    case "black":
    case "odd":
    case "even":
    case "low":
    case "high":
      return { x: middle.x + 32, y: middle.y, radius: 19 };
  }
}
function drawSpot(ctx, bet, raised) {
  const rect = spotRect(bet);
  const middle = centre(rect);
  const labelY = raised && chipSpot(bet).y > middle.y ? rect.y + (bet.kind === "number" && bet.number === 0 ? rect.height / 2 - 10 : 18) : middle.y + 1;
  const shift = raised && chipSpot(bet).x > middle.x ? -18 : 0;
  if (bet.kind === "number") {
    const number = bet.number ?? 0;
    ctx.fillStyle = FILL[(0, import_roulette.pocketColour)(number)];
    ctx.fillRect(rect.x + 3, rect.y + 3, rect.width - 6, rect.height - 6);
    (0, import_text.drawText)(ctx, String(number), middle.x, labelY, {
      size: raised ? 18 : 22,
      weight: 700,
      family: import_text.DISPLAY,
      colour: "#ffffff",
      align: "center"
    });
  } else if (bet.kind === "red" || bet.kind === "black") {
    drawDiamond(ctx, middle.x + shift, middle.y, FILL[bet.kind]);
  } else {
    (0, import_text.drawText)(ctx, OUTSIDE_LABEL[bet.kind] ?? "", middle.x + shift, labelY, {
      size: raised && bet.kind.startsWith("column") ? 14 : 17,
      weight: 700,
      colour: "#f4efe3",
      align: "center"
    });
  }
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
}
const HISTORY_LABEL_WIDTH = 118;
function historySpots(count) {
  const y = LAYOUT.margin / 2 + HISTORY_BAND / 2;
  return Array.from({ length: count }, (_, index) => ({
    x: LAYOUT.margin + HISTORY_LABEL_WIDTH + 26 + index * 54,
    y,
    radius: index === 0 ? 23 : 20
  }));
}
function drawHistory(ctx, history) {
  const spots = historySpots(history.length);
  (0, import_text.drawText)(ctx, "LAST SPINS", LAYOUT.margin, spots[0]?.y ?? 0, {
    size: 15,
    weight: 700,
    colour: "#f4efe3"
  });
  history.forEach((pocket, index) => {
    const spot = spots[index];
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
    ctx.fillStyle = FILL[(0, import_roulette.pocketColour)(pocket)];
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = index === 0 ? 3 : 1.5;
    ctx.strokeStyle = index === 0 ? GOLD : LINE;
    ctx.stroke();
    (0, import_text.drawText)(ctx, String(pocket), spot.x, spot.y + 1, {
      size: index === 0 ? 20 : 17,
      weight: 700,
      family: import_text.DISPLAY,
      colour: "#ffffff",
      align: "center"
    });
  });
}
const STACK_SHOWN = 3;
function seatFill(seat) {
  return import_casino.SEAT_COLOURS[seat % import_casino.SEAT_COLOURS.length].fill;
}
function drawChip(ctx, spot, fill, label) {
  const { x, y, radius } = spot;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = 3.5;
  for (let mark = 0; mark < 6; mark += 1) {
    const angle = mark / 6 * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x, y, radius - 2, angle - 0.2, angle + 0.2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, radius - 6, 0, Math.PI * 2);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.stroke();
  if (label !== null) {
    (0, import_text.drawText)(ctx, label, x, y + 1, {
      size: label.length > 3 ? 12 : 14,
      weight: 700,
      colour: "#ffffff",
      align: "center",
      outline: { colour: "rgba(0, 0, 0, 0.75)", width: 3 }
    });
  }
}
function chipStacks(chips) {
  const stacks = /* @__PURE__ */ new Map();
  for (const chip of chips) {
    const key = (0, import_roulette.spotKey)(chip.bet);
    const stack = stacks.get(key) ?? { bet: chip.bet, total: 0, seats: [] };
    stack.total += chip.amount;
    stack.seats.push(chip.seat);
    stacks.set(key, stack);
  }
  return [...stacks.values()];
}
function rouletteBoard(view) {
  const history = view.history ?? [];
  const height = boardHeight(history);
  const { canvas, ctx } = (0, import_playingCards.blankCanvas)(BOARD_WIDTH, height);
  (0, import_playingCards.drawFelt)(ctx, BOARD_WIDTH, height);
  if (history.length > 0) {
    drawHistory(ctx, history);
    ctx.translate(0, HISTORY_BAND);
  }
  const stacks = chipStacks(view.chips);
  const taken = new Set(stacks.map((stack) => (0, import_roulette.spotKey)(stack.bet)));
  for (const spot of import_roulette.ROULETTE_SPOTS) drawSpot(ctx, spot, taken.has((0, import_roulette.spotKey)(spot)));
  const { pocket } = view;
  if (pocket !== void 0) {
    const landed = spotRect({ kind: "number", number: pocket });
    ctx.save();
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    (0, import_canvas2.roundedRect)(ctx, landed.x + 2, landed.y + 2, landed.width - 4, landed.height - 4, 6);
    ctx.stroke();
    ctx.restore();
  }
  for (const stack of stacks) {
    const spot = chipSpot(stack.bet);
    const won = pocket === void 0 ? null : (0, import_roulette.betWins)(stack.bet, pocket);
    const shown = stack.seats.slice(-STACK_SHOWN);
    ctx.save();
    if (won === false) ctx.globalAlpha = 0.4;
    shown.forEach((seat, index) => {
      const depth = shown.length - 1 - index;
      const top = depth === 0;
      drawChip(ctx, { ...spot, x: spot.x - depth * 4 }, seatFill(seat), top ? chipLabel(stack.total) : null);
    });
    ctx.restore();
    if (won === true) {
      ctx.save();
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = 12;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  return canvas.toBuffer("image/png");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BOARD_WIDTH,
  HISTORY_BAND,
  LAYOUT,
  chipSpot,
  historySpots,
  rouletteBoard,
  spotRect
});
//# sourceMappingURL=rouletteTable.util.js.map