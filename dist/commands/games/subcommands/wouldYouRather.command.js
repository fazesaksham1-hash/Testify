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
var wouldYouRather_command_exports = {};
__export(wouldYouRather_command_exports, {
  default: () => wouldYouRather_command_default
});
module.exports = __toCommonJS(wouldYouRather_command_exports);
var import_node_crypto = require("node:crypto");
var import_node_fs = require("node:fs");
var import_zod = require("zod");
var import_command = require("../../../core/command.js");
var import_paths = require("../../../core/paths.js");
var import_discord = require("../../../lib/discord/index.js");
let questions;
function pool() {
  questions ??= import_zod.z.array(import_zod.z.string()).parse(JSON.parse((0, import_node_fs.readFileSync)((0, import_paths.dataPath)("wouldYouRather.json"), "utf8")));
  return questions;
}
var wouldYouRather_command_default = (0, import_command.defineCommand)({
  name: "would-you-rather",
  description: "Poses a would-you-rather question.",
  category: "games",
  cooldown: 3e3,
  async run(interaction) {
    const question = pool()[(0, import_node_crypto.randomInt)(pool().length)] ?? "Would you rather?";
    await (0, import_discord.reply)(interaction, {
      embeds: [(0, import_discord.embed)({ category: "games", title: "Would you rather", description: `> ${question}` })]
    });
  }
});
//# sourceMappingURL=wouldYouRather.command.js.map