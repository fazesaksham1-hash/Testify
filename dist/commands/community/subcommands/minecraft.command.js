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
var minecraft_command_exports = {};
__export(minecraft_command_exports, {
  default: () => minecraft_command_default
});
module.exports = __toCommonJS(minecraft_command_exports);
var import_zod = require("zod");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
var import_infra = require("../../../lib/infra/index.js");
const statusSchema = import_zod.z.object({
  online: import_zod.z.boolean(),
  ip: import_zod.z.string().optional(),
  port: import_zod.z.number().optional(),
  hostname: import_zod.z.string().optional(),
  version: import_zod.z.string().optional(),
  software: import_zod.z.string().optional(),
  players: import_zod.z.object({ online: import_zod.z.number(), max: import_zod.z.number(), list: import_zod.z.array(import_zod.z.object({ name: import_zod.z.string() })).optional() }).optional(),
  motd: import_zod.z.object({ clean: import_zod.z.array(import_zod.z.string()) }).optional(),
  icon: import_zod.z.string().optional()
});
var minecraft_command_default = (0, import_command.defineCommand)({
  name: "minecraft",
  description: "Checks the status of a Minecraft server.",
  category: "community",
  cooldown: 5e3,
  options: [
    { name: "address", description: "The server address.", type: "string", required: true },
    {
      name: "edition",
      description: "Java or Bedrock.",
      type: "string",
      choices: [
        { name: "java", value: "java" },
        { name: "bedrock", value: "bedrock" }
      ]
    }
  ],
  async run(interaction) {
    await interaction.deferReply();
    const address = interaction.options.getString("address", true).trim();
    const edition = interaction.options.getString("edition") ?? "java";
    const base = edition === "bedrock" ? "https://api.mcsrvstat.us/bedrock/3" : "https://api.mcsrvstat.us/3";
    const status = await (0, import_infra.fetchJson)("mcsrvstat", `${base}/${encodeURIComponent(address)}`, statusSchema);
    if (!status.online) throw new import_errors.UserFacingError(`**${address}** appears to be offline or does not exist.`);
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "community",
          title: status.hostname ?? address,
          description: (0, import_format.truncate)(status.motd?.clean.join("\n") ?? "No message of the day.", 500),
          fields: [
            { name: "Status", value: "\u{1F7E2} Online", inline: true },
            {
              name: "Players",
              value: `${(0, import_format.formatNumber)(status.players?.online ?? 0)} / ${(0, import_format.formatNumber)(status.players?.max ?? 0)}`,
              inline: true
            },
            { name: "Version", value: status.version ?? "Unknown", inline: true },
            { name: "Address", value: `${status.ip ?? address}:${status.port ?? 25565}`, inline: true },
            { name: "Software", value: status.software ?? "Unknown", inline: true }
          ],
          footer: `${edition} edition`
        })
      ]
    });
  }
});
//# sourceMappingURL=minecraft.command.js.map