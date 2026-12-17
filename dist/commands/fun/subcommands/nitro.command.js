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
var nitro_command_exports = {};
__export(nitro_command_exports, {
  default: () => nitro_command_default
});
module.exports = __toCommonJS(nitro_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function fakeCode(length = 16) {
  let code = "";
  for (let index = 0; index < length; index += 1) code += ALPHABET[(0, import_node_crypto.randomInt)(ALPHABET.length)];
  return code;
}
var nitro_command_default = (0, import_command.defineCommand)({
  name: "nitro",
  description: "Generates a fake Nitro gift link.",
  category: "fun",
  cooldown: 1e4,
  async run(interaction) {
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "fun",
          title: "A wild gift appeared",
          description: `\`\`\`
https://discord.gift/${fakeCode()}
\`\`\`
It is not a real gift \u2014 nobody is getting Nitro today.`
        })
      ]
    });
  }
});
//# sourceMappingURL=nitro.command.js.map