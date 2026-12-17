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
var musicCard_util_exports = {};
__export(musicCard_util_exports, {
  MUSIC_CARD_NAME: () => MUSIC_CARD_NAME,
  fetchArtwork: () => fetchArtwork,
  musicCardText: () => musicCardText,
  renderMusicCard: () => renderMusicCard
});
module.exports = __toCommonJS(musicCard_util_exports);
var import_canvas = require("@napi-rs/canvas");
var import_canvas2 = require("./canvas.util.js");
var import_text = require("./text.util.js");
var import_welcomeCard = require("./welcomeCard.util.js");
var import_format = require("../format/format.util.js");
var import_music = require("../music/music.constants.js");
const WIDTH = 1e3;
const HEIGHT = 300;
const ART = 236;
const PAD = 32;
const TEXT_X = PAD + ART + 36;
const TEXT_WIDTH = WIDTH - TEXT_X - PAD;
const TITLE_Y = PAD + 92;
const TITLE_LEADING = 52;
const PALETTE = {
  from: "#2b2d6e",
  to: "#16161d",
  accent: "#5865f2",
  text: "#ffffff",
  muted: "#d0d3db",
  faint: "#a6a9b3",
  shade: "rgba(8, 8, 14, 0.6)",
  shadeDeep: "rgba(8, 8, 14, 0.85)",
  shadow: "rgba(0, 0, 0, 0.55)"
};
const TYPE = {
  eyebrow: { size: 19, weight: 700, colour: PALETTE.faint },
  title: { size: 44, weight: 700, family: import_text.DISPLAY, colour: PALETTE.text },
  author: { size: 28, colour: PALETTE.muted },
  length: { size: 22, weight: 700, colour: PALETTE.text }
};
const ARTWORK_TIMEOUT_MS = 4e3;
const MUSIC_CARD_NAME = "now-playing.jpg";
function musicCardText(track) {
  const source = import_music.MUSIC_SOURCE_NAMES[track.source];
  const author = track.author?.trim() ?? "";
  return {
    eyebrow: `NOW PLAYING \xB7 ${source.toUpperCase()}`,
    title: track.title.trim() === "" ? "Untitled" : track.title.trim(),
    author: author === "" ? `From ${source}` : author,
    length: track.durationMs === null ? "LIVE" : (0, import_format.formatClock)(track.durationMs)
  };
}
async function fetchArtwork(url) {
  return url === null ? null : (0, import_canvas2.fetchPicture)(url, ARTWORK_TIMEOUT_MS);
}
async function decode(bytes) {
  if (bytes === null) return null;
  try {
    return await (0, import_canvas.loadImage)(bytes);
  } catch {
    return null;
  }
}
function paintBackdrop(ctx, art) {
  if (art === null) {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, PALETTE.from);
    gradient.addColorStop(1, PALETTE.to);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    return;
  }
  const rect = (0, import_welcomeCard.coverRect)(art, { width: WIDTH + 120, height: HEIGHT + 120 });
  ctx.filter = "blur(36px)";
  ctx.drawImage(art, rect.x - 60, rect.y - 60, rect.width, rect.height);
  ctx.filter = "none";
  const shade = ctx.createLinearGradient(0, 0, WIDTH, 0);
  shade.addColorStop(0, PALETTE.shade);
  shade.addColorStop(1, PALETTE.shadeDeep);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}
function paintArtwork(ctx, art) {
  ctx.save();
  ctx.shadowColor = PALETTE.shadow;
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 10;
  (0, import_canvas2.roundedRect)(ctx, PAD, PAD, ART, ART, 20);
  ctx.fillStyle = PALETTE.to;
  ctx.fill();
  ctx.restore();
  ctx.save();
  (0, import_canvas2.roundedRect)(ctx, PAD, PAD, ART, ART, 20);
  ctx.clip();
  if (art === null) {
    const gradient = ctx.createLinearGradient(PAD, PAD, PAD + ART, PAD + ART);
    gradient.addColorStop(0, PALETTE.accent);
    gradient.addColorStop(1, PALETTE.from);
    ctx.fillStyle = gradient;
    ctx.fillRect(PAD, PAD, ART, ART);
    (0, import_text.drawText)(ctx, "\u266A", PAD + ART / 2, PAD + ART / 2 + 6, {
      size: 120,
      weight: 700,
      colour: PALETTE.text,
      align: "center"
    });
  } else {
    const rect = (0, import_welcomeCard.coverRect)(art, { width: ART, height: ART });
    ctx.drawImage(art, PAD + rect.x, PAD + rect.y, rect.width, rect.height);
  }
  ctx.restore();
}
function paintText(ctx, copy) {
  (0, import_text.drawText)(ctx, copy.eyebrow, TEXT_X, PAD + 27, { ...TYPE.eyebrow, maxWidth: TEXT_WIDTH });
  const titleLines = (0, import_text.wrapLines)(ctx, copy.title, TYPE.title, TEXT_WIDTH, 2);
  titleLines.forEach((line, index) => (0, import_text.drawText)(ctx, line, TEXT_X, TITLE_Y - 15 + index * TITLE_LEADING, TYPE.title));
  const authorY = TITLE_Y + (Math.max(titleLines.length, 1) - 1) * TITLE_LEADING + 30;
  (0, import_text.drawText)(ctx, copy.author, TEXT_X, authorY, { ...TYPE.author, maxWidth: TEXT_WIDTH });
  const pill = (0, import_text.measureText)(ctx, copy.length, TYPE.length) + 36;
  const pillY = PAD + ART - 40;
  (0, import_canvas2.roundedRect)(ctx, TEXT_X, pillY, pill, 40, 20);
  ctx.fillStyle = PALETTE.accent;
  ctx.fill();
  (0, import_text.drawText)(ctx, copy.length, TEXT_X + 18, pillY + 20, TYPE.length);
}
async function renderMusicCard(track, artwork) {
  const canvas = (0, import_canvas2.createCanvas)(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");
  const art = await decode(artwork);
  paintBackdrop(ctx, art);
  paintArtwork(ctx, art);
  paintText(ctx, musicCardText(track));
  return canvas.toBuffer("image/jpeg", 88);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MUSIC_CARD_NAME,
  fetchArtwork,
  musicCardText,
  renderMusicCard
});
//# sourceMappingURL=musicCard.util.js.map