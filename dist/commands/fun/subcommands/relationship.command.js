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
var relationship_command_exports = {};
__export(relationship_command_exports, {
  default: () => relationship_command_default
});
module.exports = __toCommonJS(relationship_command_exports);
var import_node_crypto = require("node:crypto");
var import_command = require("../../../core/command.js");
var import_errors = require("../../../core/errors.js");
var import_discord = require("../../../lib/discord/index.js");
var import_format = require("../../../lib/format/index.js");
function compatibility(firstId, secondId) {
  const key = [firstId, secondId].sort().join(":");
  const digest = (0, import_node_crypto.createHash)("sha256").update(key).digest();
  return digest.readUInt8(0) % 101;
}
function verdict(score) {
  if (score >= 90) return "A perfect match. \u{1F49E}";
  if (score >= 70) return "There is real potential here. \u{1F496}";
  if (score >= 50) return "Could work with some effort. \u{1F497}";
  if (score >= 30) return "It would be complicated. \u{1F494}";
  return "Best left as friends. \u{1F643}";
}
var relationship_command_default = (0, import_command.defineCommand)({
  name: "relationship",
  description: "Checks the compatibility between two people.",
  category: "fun",
  guildOnly: true,
  cooldown: 5e3,
  options: [
    { name: "first", description: "The first person.", type: "user", required: true },
    { name: "second", description: "The second person. Defaults to you.", type: "user" }
  ],
  async run(interaction) {
    const first = interaction.options.getUser("first", true);
    const second = interaction.options.getUser("second") ?? interaction.user;
    if (first.id === second.id) throw new import_errors.UserFacingError("Pick two different people.");
    const score = compatibility(first.id, second.id);
    await (0, import_discord.reply)(interaction, {
      embeds: [
        (0, import_discord.embed)({
          category: "fun",
          title: "\u{1F498} Compatibility check",
          description: [
            `**${first.displayName}** \u{1F49E} **${second.displayName}**`,
            "",
            `${(0, import_format.progressBar)(score, 100)} **${score}%**`,
            "",
            verdict(score)
          ].join("\n"),
          thumbnail: first.displayAvatarURL()
        })
      ]
    });
  }
});
//# sourceMappingURL=relationship.command.js.map