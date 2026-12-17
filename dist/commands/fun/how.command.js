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
var how_command_exports = {};
__export(how_command_exports, {
  default: () => how_command_default
});
module.exports = __toCommonJS(how_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../core/command.js");
var import_discord = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const METERS = [
  { name: "gay", label: "gay", emoji: "\u{1F308}", description: "Shows how gay someone is." },
  { name: "sus", label: "sus", emoji: "\u{1F928}", description: "Shows how sus someone is." },
  { name: "stupid", label: "stupid", emoji: "\u{1F913}", description: "Shows how stupid someone is." },
  { name: "simp", label: "of a simp", emoji: "\u{1F97A}", description: "Shows how much of a simp someone is." },
  { name: "drunk", label: "drunk", emoji: "\u{1F37A}", description: "Shows how drunk someone is." },
  { name: "high", label: "high", emoji: "\u{1F341}", description: "Shows how high someone is." }
];
async function renderMeter(interaction, meter) {
  const target = interaction.options.getUser("user") ?? interaction.user;
  const percentage = (0, import_node_crypto.randomInt)(0, 101);
  await (0, import_discord.reply)(interaction, {
    embeds: [
      (0, import_discord.embed)({
        category: "fun",
        title: `${meter.emoji} How ${meter.label} is ${target.username}?`,
        description: `${target.toString()} is **${String(percentage)}%** ${meter.label}.
${(0, import_format.progressBar)(percentage, 100)}`
      })
    ]
  });
}
const subcommands = METERS.map((meter) => ({
  name: meter.name,
  description: meter.description,
  options: [{ name: "user", description: "Who to measure. Defaults to you.", type: "user" }],
  run: (interaction) => renderMeter(interaction, meter)
}));
var how_command_default = (0, import_command.defineCommand)({
  name: "how",
  description: "Calculates how much of something you are. Results are definitely accurate.",
  category: "fun",
  subcommands,
  cooldown: 3e3
});
//# sourceMappingURL=how.command.js.map