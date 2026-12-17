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
var pepeSign_command_exports = {};
__export(pepeSign_command_exports, {
  default: () => pepeSign_command_default
});
module.exports = __toCommonJS(pepeSign_command_exports);
var import_strings = require("../../../config/strings.js");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_canvas = require("../../../lib/canvas/index.js");
var import_discord = require("../../../lib/discord/index.js");
var import_moderation = require("../../../lib/moderation/index.js");
const WIDTH = 420;
const HEIGHT = 320;
var pepeSign_command_default = (0, import_command.defineCommand)({
  name: "pepe-sign",
  description: "Puts your text on a hand-held sign.",
  category: "fun",
  cooldown: 5e3,
  options: [
    {
      name: "text",
      description: "The text for the sign.",
      type: "string",
      required: true,
      maxLength: 80
    }
  ],
  async run(interaction) {
    const text = interaction.options.getString("text", true).trim();
    if ((0, import_moderation.containsProfanity)(text)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    const canvas = (0, import_canvas.createCanvas)(WIDTH, HEIGHT);
    const draw = canvas.getContext("2d");
    draw.fillStyle = "#2b2d31";
    draw.fillRect(0, 0, WIDTH, HEIGHT);
    draw.fillStyle = "#8b5a2b";
    draw.fillRect(WIDTH / 2 - 12, 190, 24, HEIGHT - 190);
    draw.fillStyle = "#f4e4c1";
    (0, import_canvas.roundedRect)(draw, 40, 40, WIDTH - 80, 160, 12);
    draw.fill();
    draw.lineWidth = 6;
    draw.strokeStyle = "#8b5a2b";
    draw.stroke();
    const room = WIDTH - 120;
    let style = { size: 34, weight: 700, colour: "#1a1a1a" };
    while ((0, import_canvas.wrapLines)(draw, text, style, room).length > 3 && style.size > 20) style = { ...style, size: style.size - 2 };
    const lines = (0, import_canvas.wrapLines)(draw, text, style, room, 3);
    const lineHeight = style.size + 6;
    const startY = 120 - (lines.length - 1) * lineHeight / 2;
    lines.forEach((line, index) => {
      (0, import_canvas.drawText)(draw, line, WIDTH / 2, startY + index * lineHeight, { ...style, align: "center" });
    });
    await (0, import_discord.reply)(interaction, { files: [(0, import_canvas.toAttachment)(canvas, "sign.png")] });
  }
});
//# sourceMappingURL=pepeSign.command.js.map