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
var idea_command_exports = {};
__export(idea_command_exports, {
  default: () => idea_command_default
});
module.exports = __toCommonJS(idea_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_ideas = require("../../lib/ideas/index.js");
var import_shared = require("@testify/shared");
var idea_command_default = (0, import_command.defineCommand)({
  name: import_ideas.IDEA_COMMAND,
  description: "Posts an idea for this server, for members to vote on.",
  category: "community",
  guildOnly: true,
  subcommands: [
    {
      name: "submit",
      description: "Posts your idea to this server's idea board.",
      private: true,
      options: [
        {
          name: "idea",
          description: "What you would like to see.",
          type: "string",
          required: true,
          maxLength: import_shared.IDEA_LIMITS.maxText
        }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const idea = await (0, import_ideas.submitIdea)(
          guild,
          { id: interaction.user.id, username: interaction.user.username },
          interaction.options.getString("idea", true)
        );
        const link = (0, import_ideas.ideaLink)(idea);
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)(`Posted as idea #${String(idea.number)}${link === null ? "." : `: ${link}`}`)]
        });
      }
    },
    {
      name: "settings",
      description: "Turns the idea board on or off, and picks where ideas are posted.",
      private: true,
      permissions: [import_discord.PermissionFlagsBits.ManageGuild],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        await (0, import_discord2.reply)(interaction, (0, import_ideas.ideaSettingsPanel)(await (0, import_ideas.readIdeaSettings)(guild), interaction.user.id));
      }
    }
  ]
});
//# sourceMappingURL=idea.command.js.map