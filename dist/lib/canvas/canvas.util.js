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
var canvas_util_exports = {};
__export(canvas_util_exports, {
  MAX_PICTURE_SIDE: () => MAX_PICTURE_SIDE,
  createCanvas: () => import_canvas.createCanvas,
  drawAvatarImage: () => drawAvatarImage,
  drawAvatarOrInitial: () => drawAvatarOrInitial,
  fetchPicture: () => fetchPicture,
  loadAvatar: () => loadAvatar,
  roundedRect: () => roundedRect,
  safeToDecode: () => safeToDecode,
  toAttachment: () => toAttachment
});
module.exports = __toCommonJS(canvas_util_exports);
var import_canvas = require("@napi-rs/canvas");
var import_discord = require("discord.js");
var import_image_size = require("image-size");
var import_text = require("./text.util.js");
const MAX_PICTURE_BYTES = 8 * 1024 * 1024;
const PICTURE_TIMEOUT_MS = 5e3;
const MAX_PICTURE_SIDE = 4096;
const DECODABLE = /* @__PURE__ */ new Set(["png", "jpg", "webp", "gif"]);
function safeToDecode(bytes) {
  try {
    const { width, height, type } = (0, import_image_size.imageSize)(bytes);
    return type !== void 0 && DECODABLE.has(type) && width > 0 && height > 0 && width <= MAX_PICTURE_SIDE && height <= MAX_PICTURE_SIDE;
  } catch {
    return false;
  }
}
async function readUpTo(response, limit) {
  const reader = response.body?.getReader();
  if (reader === void 0) return null;
  const chunks = [];
  let size = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks);
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}
async function fetchPicture(url, timeoutMs = PICTURE_TIMEOUT_MS) {
  if (!/^https:\/\//i.test(url)) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: "error" });
    if (!response.ok || Number(response.headers.get("content-length") ?? 0) > MAX_PICTURE_BYTES) return null;
    const bytes = await readUpTo(response, MAX_PICTURE_BYTES);
    return bytes !== null && safeToDecode(bytes) ? bytes : null;
  } catch {
    return null;
  }
}
function toAttachment(canvas, name) {
  return new import_discord.AttachmentBuilder(canvas.toBuffer("image/png"), { name });
}
function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
function circleClip(ctx, x, y, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
}
async function loadAvatar(url) {
  if (url === null || url === "") return null;
  const bytes = await fetchPicture(url);
  return bytes === null ? null : (0, import_canvas.loadImage)(bytes).catch(() => null);
}
function drawAvatarImage(ctx, image, x, y, size, initial, background = "#5865f2") {
  if (image !== null) {
    circleClip(ctx, x + size / 2, y + size / 2, size / 2);
    ctx.drawImage(image, x, y, size, size);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = background;
  ctx.fill();
  ctx.restore();
  const letter = (0, import_text.clusters)(initial.trim())[0]?.toUpperCase() ?? "?";
  (0, import_text.drawText)(ctx, letter, x + size / 2, y + size / 2, {
    size: Math.round(size * 0.45),
    weight: 700,
    colour: "#ffffff",
    align: "center"
  });
}
async function drawAvatarOrInitial(ctx, url, x, y, size, initial, background = "#5865f2") {
  const image = await loadAvatar(url);
  drawAvatarImage(ctx, image, x, y, size, initial, background);
  return image !== null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_PICTURE_SIDE,
  createCanvas,
  drawAvatarImage,
  drawAvatarOrInitial,
  fetchPicture,
  loadAvatar,
  roundedRect,
  safeToDecode,
  toAttachment
});
//# sourceMappingURL=canvas.util.js.map