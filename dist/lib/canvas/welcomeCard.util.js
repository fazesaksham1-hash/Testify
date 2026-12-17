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
var welcomeCard_util_exports = {};
__export(welcomeCard_util_exports, {
  coverRect: () => coverRect,
  renderWelcomeCard: () => renderWelcomeCard
});
module.exports = __toCommonJS(welcomeCard_util_exports);
var import_canvas = require("@napi-rs/canvas");
var import_canvas2 = require("./canvas.util.js");
var import_text = require("./text.util.js");
var import_format = require("../format/format.util.js");
const WIDTH = 1024;
const HEIGHT = 400;
const PALETTE = {
  from: "#1e1f22",
  to: "#2b2d31",
  accent: "#5865f2",
  text: "#ffffff",
  muted: "#c9ccd1",
  scrim: "rgba(0, 0, 0, 0.55)"
};
function welcomeCardText(data) {
  return {
    heading: `WELCOME TO ${data.serverName.toUpperCase()}`,
    name: data.displayName,
    position: `Member #${(0, import_format.formatNumber)(data.memberCount)}`
  };
}
function coverRect(source, target) {
  if (source.width <= 0 || source.height <= 0) {
    return { x: 0, y: 0, ...target };
  }
  const scale = Math.max(target.width / source.width, target.height / source.height);
  const width = source.width * scale;
  const height = source.height * scale;
  return { x: (target.width - width) / 2, y: (target.height - height) / 2, width, height };
}
async function renderWelcomeCard(data) {
  const canvas = (0, import_canvas2.createCanvas)(WIDTH, HEIGHT);
  const draw = canvas.getContext("2d");
  const copy = welcomeCardText(data);
  let painted = false;
  if (data.background && (0, import_canvas2.safeToDecode)(data.background)) {
    try {
      const image = await (0, import_canvas.loadImage)(data.background);
      const rect = coverRect(image, { width: WIDTH, height: HEIGHT });
      draw.drawImage(image, rect.x, rect.y, rect.width, rect.height);
      draw.fillStyle = PALETTE.scrim;
      draw.fillRect(0, 0, WIDTH, HEIGHT);
      painted = true;
    } catch {
      painted = false;
    }
  }
  if (!painted) {
    const gradient = draw.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, PALETTE.from);
    gradient.addColorStop(1, PALETTE.to);
    draw.fillStyle = gradient;
    draw.fillRect(0, 0, WIDTH, HEIGHT);
  }
  draw.strokeStyle = PALETTE.accent;
  draw.lineWidth = 8;
  (0, import_canvas2.roundedRect)(draw, 4, 4, WIDTH - 8, HEIGHT - 8, 28);
  draw.stroke();
  const avatarSize = 190;
  const avatarX = (WIDTH - avatarSize) / 2;
  const avatarY = 46;
  draw.beginPath();
  draw.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 6, 0, Math.PI * 2);
  draw.fillStyle = PALETTE.accent;
  draw.fill();
  await (0, import_canvas2.drawAvatarOrInitial)(draw, data.avatarUrl, avatarX, avatarY, avatarSize, data.displayName, PALETTE.accent);
  const centre = WIDTH / 2;
  const room = WIDTH - 120;
  (0, import_text.drawText)(draw, copy.heading, centre, avatarY + avatarSize + 42, {
    size: 30,
    weight: 600,
    colour: PALETTE.muted,
    align: "center",
    maxWidth: room,
    minSize: 18
  });
  (0, import_text.drawText)(draw, copy.name, centre, avatarY + avatarSize + 92, {
    size: 52,
    weight: 700,
    family: import_text.DISPLAY,
    colour: PALETTE.text,
    align: "center",
    maxWidth: room,
    minSize: 28
  });
  (0, import_text.drawText)(draw, copy.position, centre, avatarY + avatarSize + 136, {
    size: 26,
    colour: PALETTE.muted,
    align: "center",
    maxWidth: room
  });
  return (0, import_canvas2.toAttachment)(canvas, "welcome.png");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  coverRect,
  renderWelcomeCard
});
//# sourceMappingURL=welcomeCard.util.js.map