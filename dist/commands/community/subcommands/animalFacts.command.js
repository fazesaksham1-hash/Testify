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
var animalFacts_command_exports = {};
__export(animalFacts_command_exports, {
  default: () => animalFacts_command_default
});
module.exports = __toCommonJS(animalFacts_command_exports);
var import_zod = require("zod");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
var import_infra = require("../../../lib/infra/index.js");
const factSchema = import_zod.z.object({ fact: import_zod.z.string(), image: import_zod.z.url().optional() });
const SOURCES = {
  dog: { url: "https://some-random-api.com/animal/dog", emoji: "\u{1F436}" },
  cat: { url: "https://some-random-api.com/animal/cat", emoji: "\u{1F431}" },
  panda: { url: "https://some-random-api.com/animal/panda", emoji: "\u{1F43C}" },
  fox: { url: "https://some-random-api.com/animal/fox", emoji: "\u{1F98A}" },
  koala: { url: "https://some-random-api.com/animal/koala", emoji: "\u{1F428}" },
  bird: { url: "https://some-random-api.com/animal/bird", emoji: "\u{1F426}" }
};
function isAnimal(value) {
  return value in SOURCES;
}
var animalFacts_command_default = (0, import_command.defineCommand)({
  name: "animal-fact",
  description: "Shares a fact and a photo of an animal.",
  category: "community",
  cooldown: 5e3,
  options: [
    {
      name: "animal",
      description: "Which animal.",
      type: "string",
      required: true,
      choices: Object.keys(SOURCES).map((animal) => ({ name: (0, import_format.capitalise)(animal), value: animal }))
    }
  ],
  async run(interaction) {
    await interaction.deferReply();
    const animal = interaction.options.getString("animal", true).toLowerCase();
    const source = isAnimal(animal) ? SOURCES[animal] : SOURCES.dog;
    const payload = await (0, import_infra.fetchJson)("some-random-api", source.url, factSchema);
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: `${source.emoji} ${(0, import_format.capitalise)(animal)} fact`,
          description: `> ${payload.fact}`,
          ...payload.image !== void 0 ? { image: payload.image } : {}
        })
      ]
    });
  }
});
//# sourceMappingURL=animalFacts.command.js.map