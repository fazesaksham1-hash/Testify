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
var rankCard_util_exports = {};
__export(rankCard_util_exports, {
  barFill: () => barFill,
  renderRankCard: () => renderRankCard
});
module.exports = __toCommonJS(rankCard_util_exports);
var import_canvas = require("./canvas.util.js");
var import_text = require("./text.util.js");
var import_format = require("../format/format.util.js");
const WIDTH = 934;
const HEIGHT = 282;
const PALETTE = {
  backdropFrom: "#1e1f22",
  backdropTo: "#2b2d31",
  panel: "#111214",
  track: "#3f4147",
  fill: "#5865f2",
  text: "#ffffff",
  muted: "#b5bac1",
  accent: "#fee75c"
};
function rankCardText(data) {
  return {
    name: data.displayName,
    level: `LEVEL ${(0, import_format.formatNumber)(data.level)}`,
    rank: data.rank === null ? "UNRANKED" : `RANK ${(0, import_format.ordinal)(data.rank)}`,
    xp: `${(0, import_format.formatNumber)(data.progress)} / ${(0, import_format.formatNumber)(data.needed)} XP`,
    badge: (data.multiplier ?? 1) > 1 ? `\xD7${data.multiplier} XP` : null
  };
}
function barFill(progress, needed, trackWidth) {
  if (needed <= 0) return trackWidth;
  const fraction = Math.max(0, Math.min(1, progress / needed));
  return Math.round(trackWidth * fraction);
}
async function renderRankCard(data) {
  const canvas = (0, import_canvas.createCanvas)(WIDTH, HEIGHT);
  const draw = canvas.getContext("2d");
  const copy = rankCardText(data);
  const backdrop = draw.createLinearGradient(0, 0, WIDTH, HEIGHT);
  backdrop.addColorStop(0, PALETTE.backdropFrom);
  backdrop.addColorStop(1, PALETTE.backdropTo);
  draw.fillStyle = backdrop;
  draw.fillRect(0, 0, WIDTH, HEIGHT);
  draw.fillStyle = PALETTE.panel;
  (0, import_canvas.roundedRect)(draw, 24, 24, WIDTH - 48, HEIGHT - 48, 24);
  draw.fill();
  const avatarSize = 160;
  const avatarX = 56;
  const avatarY = (HEIGHT - avatarSize) / 2;
  draw.beginPath();
  draw.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 5, 0, Math.PI * 2);
  draw.fillStyle = PALETTE.fill;
  draw.fill();
  await (0, import_canvas.drawAvatarOrInitial)(draw, data.avatarUrl, avatarX, avatarY, avatarSize, data.displayName, PALETTE.fill);
  const textX = avatarX + avatarSize + 44;
  const trackX = textX;
  const trackWidth = WIDTH - textX - 56;
  (0, import_text.drawText)(draw, copy.name, textX, 104, {
    size: 44,
    weight: 700,
    family: import_text.DISPLAY,
    colour: PALETTE.text,
    maxWidth: trackWidth - 220,
    minSize: 26
  });
  (0, import_text.drawText)(draw, copy.rank, WIDTH - 56, 76, { size: 26, colour: PALETTE.muted, align: "right" });
  (0, import_text.drawText)(draw, copy.level, WIDTH - 56, 112, {
    size: 30,
    weight: 700,
    family: import_text.DISPLAY,
    colour: PALETTE.fill,
    align: "right"
  });
  const trackY = 168;
  const trackHeight = 34;
  draw.fillStyle = PALETTE.track;
  (0, import_canvas.roundedRect)(draw, trackX, trackY, trackWidth, trackHeight, trackHeight / 2);
  draw.fill();
  const filled = barFill(data.progress, data.needed, trackWidth);
  if (filled > 0) {
    draw.fillStyle = PALETTE.fill;
    (0, import_canvas.roundedRect)(draw, trackX, trackY, Math.max(filled, trackHeight), trackHeight, trackHeight / 2);
    draw.fill();
  }
  (0, import_text.drawText)(draw, copy.xp, trackX, trackY + trackHeight + 28, { size: 22, colour: PALETTE.muted });
  if (copy.badge !== null) {
    (0, import_text.drawText)(draw, copy.badge, WIDTH - 56, trackY + trackHeight + 28, {
      size: 22,
      weight: 700,
      colour: PALETTE.accent,
      align: "right"
    });
  }
  return (0, import_canvas.toAttachment)(canvas, "rank.png");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  barFill,
  renderRankCard
});
//# sourceMappingURL=rankCard.util.js.map