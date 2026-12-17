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
var gif_util_exports = {};
__export(gif_util_exports, {
  encodeAnimation: () => encodeAnimation,
  onlyChanged: () => onlyChanged
});
module.exports = __toCommonJS(gif_util_exports);
var import_canvas = require("@napi-rs/canvas");
var import_gifenc = require("gifenc");
const TRANSPARENT = 255;
function pixelsOf(ctx, width, height) {
  const { data } = ctx.getImageData(0, 0, width, height);
  return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
}
function onlyChanged(current, previous) {
  if (previous === null) return current;
  const out = new Uint8Array(current.length);
  for (let index = 0; index < current.length; index += 1) {
    out[index] = current[index] === previous[index] ? TRANSPARENT : current[index];
  }
  return out;
}
function encodeAnimation(width, height, frames) {
  if (frames.length === 0) throw new Error("An animation needs at least one frame");
  const canvas = (0, import_canvas.createCanvas)(width, height);
  const ctx = canvas.getContext("2d");
  frames[0].draw(ctx);
  const first = pixelsOf(ctx, width, height);
  frames.at(-1).draw(ctx);
  const last = pixelsOf(ctx, width, height);
  const sample = new Uint8Array(first.length + last.length);
  sample.set(first);
  sample.set(last, first.length);
  const palette = (0, import_gifenc.quantize)(sample, TRANSPARENT);
  while (palette.length <= TRANSPARENT) palette.push([0, 0, 0]);
  const gif = (0, import_gifenc.GIFEncoder)();
  let previous = null;
  frames.forEach((frame, index) => {
    frame.draw(ctx);
    const indexed = (0, import_gifenc.applyPalette)(pixelsOf(ctx, width, height), palette);
    gif.writeFrame(onlyChanged(indexed, previous), width, height, {
      ...index === 0 ? { palette } : {},
      delay: frame.delay,
      repeat: -1,
      transparent: index > 0,
      transparentIndex: TRANSPARENT,
      dispose: 1
    });
    previous = indexed;
  });
  gif.finish();
  return Buffer.from(gif.bytes());
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  encodeAnimation,
  onlyChanged
});
//# sourceMappingURL=gif.util.js.map