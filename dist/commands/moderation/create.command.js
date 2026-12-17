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
var create_command_exports = {};
__export(create_command_exports, {
  default: () => create_command_default
});
module.exports = __toCommonJS(create_command_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_language = require("../../core/language.js");
var import_discord2 = require("../../lib/discord/index.js");
const FIELD_OPTIONS = [1, 2, 3].flatMap((index) => [
  {
    name: `field-${index}-name`,
    description: `Name of field ${index}.`,
    type: "string",
    maxLength: import_constants.LIMITS.embedTitle
  },
  {
    name: `field-${index}-value`,
    description: `Value of field ${index}.`,
    type: "string",
    maxLength: import_constants.LIMITS.embedFieldValue
  }
]);
function pictureOption(interaction, name) {
  const url = interaction.options.getString(name)?.trim() ?? null;
  if (url === null || URL.canParse(url) && /^https?:$/.test(new URL(url).protocol)) return url;
  throw new import_errors.UserFacingError(`\`${name}\` has to be a link to a picture, starting with \`https://\`.`);
}
var create_command_default = (0, import_command.defineCommand)({
  name: "create",
  description: "Creates embeds and threads.",
  category: "moderation",
  private: true,
  guildOnly: true,
  permissions: [import_discord.PermissionFlagsBits.ManageMessages],
  subcommands: [
    {
      name: "embed",
      description: "Build and post a custom embed.",
      options: [
        {
          name: "title",
          description: "The embed title.",
          type: "string",
          required: true,
          maxLength: import_constants.LIMITS.embedTitle
        },
        {
          name: "description",
          description: "The embed body.",
          type: "string",
          required: true,
          maxLength: import_constants.LIMITS.embedDescription
        },
        { name: "color", description: "The embed colour.", type: "string", choices: import_discord2.COLOUR_CHOICES },
        { name: "image", description: "A link to a picture to show under the text.", type: "string" },
        { name: "thumbnail", description: "A link to a small picture for the corner.", type: "string" },
        { name: "footer", description: "Footer text.", type: "string", maxLength: import_constants.LIMITS.embedTitle },
        ...FIELD_OPTIONS
      ],
      async run(interaction) {
        const channel = (0, import_command.inTextChannel)(interaction);
        (0, import_discord2.requirePostable)(channel, (0, import_language.readerLanguage)(interaction), [import_discord.PermissionFlagsBits.EmbedLinks]);
        const image = pictureOption(interaction, "image");
        const thumbnail = pictureOption(interaction, "thumbnail");
        const footer = interaction.options.getString("footer");
        const fields = [1, 2, 3].map((index) => ({
          name: interaction.options.getString(`field-${index}-name`),
          value: interaction.options.getString(`field-${index}-value`)
        })).filter((field) => field.name !== null && field.value !== null);
        const built = (0, import_discord2.embed)({
          colour: (0, import_discord2.resolveColour)(interaction.options.getString("color")),
          title: interaction.options.getString("title", true),
          description: interaction.options.getString("description", true),
          fields,
          ...image === null ? {} : { image },
          ...thumbnail === null ? {} : { thumbnail },
          ...footer === null ? {} : { footer }
        });
        await channel.send({ embeds: [built] });
        await (0, import_discord2.reply)(interaction, { embeds: [(0, import_discord2.successEmbed)(`Embed posted in ${channel.toString()}.`)] });
      }
    },
    {
      name: "thread",
      description: "Open a thread in this channel.",
      options: [
        { name: "name", description: "The thread name.", type: "string", maxLength: 100 },
        {
          name: "private",
          description: "Create a private thread instead of a public one.",
          type: "boolean"
        }
      ],
      async run(interaction) {
        const channel = (0, import_command.inTextChannel)(interaction);
        if (!("threads" in channel)) throw new import_errors.UserFacingError("Threads cannot be created in this channel.");
        const isPrivate = interaction.options.getBoolean("private") ?? false;
        const name = interaction.options.getString("name") ?? `Thread by ${interaction.user.username}`;
        const reason = `Created by ${interaction.user.username}`;
        const thread = channel.type === import_discord.ChannelType.GuildAnnouncement ? await channel.threads.create({ name, reason }) : await channel.threads.create({
          name,
          reason,
          type: isPrivate ? import_discord.ChannelType.PrivateThread : import_discord.ChannelType.PublicThread
        });
        await (0, import_discord2.reply)(interaction, {
          embeds: [(0, import_discord2.successEmbed)(`Thread created: ${thread}.`)]
        });
      }
    }
  ]
});
//# sourceMappingURL=create.command.js.map