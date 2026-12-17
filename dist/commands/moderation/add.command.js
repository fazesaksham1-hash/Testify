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
var add_command_exports = {};
__export(add_command_exports, {
  default: () => add_command_default
});
module.exports = __toCommonJS(add_command_exports);
var import_discord = require("discord.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_discord2 = require("../../lib/discord/index.js");
const CUSTOM_EMOJI = /^<(a)?:\w+:(\d{15,})>$/;
var add_command_default = (0, import_command.defineCommand)({
  name: "add",
  description: "Adds an emoji or sticker to the server.",
  category: "moderation",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageGuildExpressions],
  botPermissions: [import_discord.PermissionFlagsBits.ManageGuildExpressions],
  subcommands: [
    {
      name: "emoji",
      description: "Steal an emoji into this server.",
      options: [
        { name: "emoji", description: "The custom emoji or an image URL.", type: "string", required: true },
        { name: "name", description: "The name for the new emoji.", type: "string", required: true, maxLength: 32 }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const input = interaction.options.getString("emoji", true).trim();
        const name = interaction.options.getString("name", true).replace(/\W/g, "_");
        const match = CUSTOM_EMOJI.exec(input);
        const url = match ? `https://cdn.discordapp.com/emojis/${match[2]}.${match[1] === "a" ? "gif" : "png"}?quality=lossless` : input;
        if (!url.startsWith("https://")) {
          throw new import_errors.UserFacingError(
            "Provide a custom emoji or an `https://` image URL. Default emoji cannot be added."
          );
        }
        const created = await guild.emojis.create({
          attachment: url,
          name,
          reason: `Added by ${interaction.user.username}`
        });
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "moderation",
              title: "Emoji added",
              description: `${created} was added as \`:${created.name}:\`.`,
              thumbnail: created.imageURL()
            })
          ]
        });
      }
    },
    {
      name: "sticker",
      description: "Add a sticker to this server.",
      options: [
        { name: "sticker", description: "The image to upload.", type: "attachment", required: true },
        { name: "name", description: "The name for the sticker.", type: "string", required: true, maxLength: 30 },
        { name: "tags", description: "The related emoji, used as the sticker's tag.", type: "string" }
      ],
      async run(interaction) {
        const guild = (0, import_command.inGuild)(interaction);
        const url = interaction.options.getAttachment("sticker")?.url;
        if (url === void 0) throw new import_errors.UserFacingError("Attach an image to use as the sticker.");
        const created = await guild.stickers.create({
          file: url,
          name: interaction.options.getString("name", true),
          tags: interaction.options.getString("tags") ?? "\u2B50",
          reason: `Added by ${interaction.user.username}`
        });
        await (0, import_discord2.reply)(interaction, {
          embeds: [
            (0, import_discord2.embed)({
              category: "moderation",
              title: "Sticker added",
              description: `**${created.name}** was added to the server.`
            })
          ]
        });
      }
    }
  ]
});
//# sourceMappingURL=add.command.js.map