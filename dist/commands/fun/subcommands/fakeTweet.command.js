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
var fakeTweet_command_exports = {};
__export(fakeTweet_command_exports, {
  default: () => fakeTweet_command_default
});
module.exports = __toCommonJS(fakeTweet_command_exports);
var import_strings = require("../../../config/strings.js");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_canvas = require("../../../lib/canvas/index.js");
var import_discord = require("../../../lib/discord/index.js");
var import_moderation = require("../../../lib/moderation/index.js");
const WIDTH = 700;
const PADDING = 28;
const BODY = { size: 26, colour: "#ffffff" };
var fakeTweet_command_default = (0, import_command.defineCommand)({
  name: "fake-tweet",
  description: "Renders a fake tweet from a user.",
  category: "fun",
  guildOnly: true,
  cooldown: 8e3,
  options: [
    { name: "tweet", description: "What they said.", type: "string", required: true, maxLength: 240 },
    { name: "user", description: "Who is 'tweeting'.", type: "user" }
  ],
  async run(interaction) {
    const tweet = interaction.options.getString("tweet", true).trim();
    if ((0, import_moderation.containsProfanity)(tweet)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    const user = interaction.options.getUser("user") ?? interaction.user;
    await interaction.deferReply();
    const measuring = (0, import_canvas.createCanvas)(WIDTH, 10).getContext("2d");
    const lines = (0, import_canvas.wrapLines)(measuring, tweet, BODY, WIDTH - PADDING * 2);
    const height = 120 + lines.length * 36 + PADDING;
    const canvas = (0, import_canvas.createCanvas)(WIDTH, height);
    const draw = canvas.getContext("2d");
    draw.fillStyle = "#15202b";
    draw.fillRect(0, 0, WIDTH, height);
    await (0, import_canvas.drawAvatarOrInitial)(
      draw,
      user.displayAvatarURL({ extension: "png", size: 128 }),
      PADDING,
      PADDING,
      64,
      user.displayName
    );
    const nameX = PADDING + 84;
    (0, import_canvas.drawText)(draw, user.displayName, nameX, PADDING + 18, {
      size: 24,
      weight: 700,
      colour: "#ffffff",
      maxWidth: WIDTH - nameX - PADDING
    });
    (0, import_canvas.drawText)(draw, `@${user.username}`, nameX, PADDING + 46, { size: 20, colour: "#8899a6" });
    lines.forEach((line, index) => {
      (0, import_canvas.drawText)(draw, line, PADDING, 129 + index * 36, BODY);
    });
    await (0, import_discord.reply)(interaction, { files: [(0, import_canvas.toAttachment)(canvas, "tweet.png")] });
  }
});
//# sourceMappingURL=fakeTweet.command.js.map