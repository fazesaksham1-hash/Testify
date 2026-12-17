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
var advice_command_exports = {};
__export(advice_command_exports, {
  default: () => advice_command_default
});
module.exports = __toCommonJS(advice_command_exports);
var import_zod = require("zod");
var import_command = require("../../../core/command.js");
var import_discord = require("../../../lib/discord/index.js");
var import_infra = require("../../../lib/infra/index.js");
const adviceSchema = import_zod.z.object({ slip: import_zod.z.object({ id: import_zod.z.number(), advice: import_zod.z.string() }) });
var advice_command_default = (0, import_command.defineCommand)({
  name: "advice",
  description: "Gets a piece of random advice.",
  category: "community",
  cooldown: 5e3,
  async run(interaction) {
    await interaction.deferReply();
    const payload = await (0, import_infra.fetchJson)("adviceslip", "https://api.adviceslip.com/advice", adviceSchema);
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: "Advice",
          description: `> ${payload.slip.advice}`,
          footer: `Slip #${payload.slip.id}`
        })
      ]
    });
  }
});
//# sourceMappingURL=advice.command.js.map