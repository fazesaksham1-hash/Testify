"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var ascii_command_exports = {};
__export(ascii_command_exports, {
  default: () => ascii_command_default
});
module.exports = __toCommonJS(ascii_command_exports);
var import_figlet = __toESM(require("figlet"));
var import_strings = require("../../../config/strings.js");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_moderation = require("../../../lib/moderation/index.js");
var ascii_command_default = (0, import_command.defineCommand)({
  name: "ascii",
  description: "Converts text into ASCII art.",
  category: "fun",
  cooldown: 5e3,
  options: [
    {
      name: "text",
      description: "The text to convert.",
      type: "string",
      required: true,
      maxLength: 15
    }
  ],
  async run(interaction) {
    const text = interaction.options.getString("text", true);
    if ((0, import_moderation.containsProfanity)(text)) throw new import_errors.UserFacingError(import_strings.strings.generic.profanity);
    let art;
    try {
      art = import_figlet.default.textSync(text);
    } catch {
      throw new import_errors.UserFacingError("That text could not be rendered.");
    }
    await (0, import_discord.reply)(interaction, { embeds: [(0, import_discord.embed)({ category: "fun", description: `\`\`\`
${art}
\`\`\`` })] });
  }
});
//# sourceMappingURL=ascii.command.js.map