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
var translate_command_exports = {};
__export(translate_command_exports, {
  default: () => translate_command_default
});
module.exports = __toCommonJS(translate_command_exports);
var import_zod = require("zod");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
var import_infra = require("../../../lib/infra/index.js");
const responseSchema = import_zod.z.tuple([import_zod.z.array(import_zod.z.array(import_zod.z.string().nullable())), import_zod.z.unknown(), import_zod.z.string()]).rest(import_zod.z.unknown());
const LANGUAGES = [
  { name: "English", value: "en" },
  { name: "Spanish", value: "es" },
  { name: "French", value: "fr" },
  { name: "German", value: "de" },
  { name: "Italian", value: "it" },
  { name: "Portuguese", value: "pt" },
  { name: "Dutch", value: "nl" },
  { name: "Polish", value: "pl" },
  { name: "Russian", value: "ru" },
  { name: "Japanese", value: "ja" },
  { name: "Korean", value: "ko" },
  { name: "Chinese", value: "zh-CN" },
  { name: "Arabic", value: "ar" },
  { name: "Hindi", value: "hi" },
  { name: "Turkish", value: "tr" }
];
var translate_command_default = (0, import_command.defineCommand)({
  name: "translate",
  description: "Translates text into another language.",
  category: "community",
  cooldown: 5e3,
  options: [
    { name: "to", description: "The target language.", type: "string", required: true, choices: LANGUAGES },
    {
      name: "text",
      description: "The text to translate.",
      type: "string",
      required: true,
      maxLength: 900
    }
  ],
  async run(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getString("to", true);
    const text = interaction.options.getString("text", true);
    const payload = await (0, import_infra.fetchJson)(
      "google-translate",
      "https://translate.googleapis.com/translate_a/single",
      responseSchema,
      {
        query: { client: "gtx", sl: "auto", tl: target, dt: "t", q: text }
      }
    );
    const translated = payload[0].map((segment) => segment[0] ?? "").join("").trim();
    if (translated.length === 0) throw new import_errors.UserFacingError("I could not translate that.");
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: "Translation",
          fields: [
            { name: `Original (${payload[2]})`, value: (0, import_format.truncate)(text, 1e3) },
            { name: `Translated (${target})`, value: (0, import_format.truncate)(translated, 1e3) }
          ]
        })
      ]
    });
  }
});
//# sourceMappingURL=translate.command.js.map