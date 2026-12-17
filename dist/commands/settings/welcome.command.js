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
var welcome_command_exports = {};
__export(welcome_command_exports, {
  default: () => welcome_command_default
});
module.exports = __toCommonJS(welcome_command_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_errors = require("../../core/errors.js");
var import_welcomeRepository = require("../../database/repositories/welcomeRepository.js");
var import_canvas = require("../../lib/canvas/index.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_settings = require("../../lib/settings/index.js");
var import_welcome = require("../../lib/welcome/index.js");
var welcome_command_default = (0, import_settings.recordsSettings)(
  ["welcome.update"],
  (0, import_command.defineCommand)({
    name: "welcome",
    description: "Greets new members when they join, and says goodbye when they leave.",
    category: "settings",
    private: true,
    aliases: ["welcome-system", "greet"],
    guildOnly: true,
    permissions: [import_discord.PermissionFlagsBits.ManageGuild],
    botPermissions: [import_discord.PermissionFlagsBits.SendMessages, import_discord.PermissionFlagsBits.AttachFiles],
    subcommands: [
      {
        name: "setup",
        description: "Open the welcome panel.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const config = (0, import_welcome.normaliseWelcome)(await (0, import_welcomeRepository.getWelcome)(guild.id));
          await (0, import_discord2.reply)(interaction, (0, import_welcome.welcomePanel)({ config }, interaction.user.id));
        }
      },
      {
        name: "background",
        description: "Upload a background image for the welcome card.",
        options: [
          {
            name: "image",
            description: "A PNG or JPG, ideally 1024x400.",
            type: "attachment",
            required: true
          }
        ],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const config = (0, import_welcome.normaliseWelcome)(await (0, import_welcomeRepository.getWelcome)(guild.id));
          if (config === null) throw new import_errors.UserFacingError("Set the welcome system up first with `/welcome setup`.");
          const file = interaction.options.getAttachment("image", true);
          const verdict = (0, import_welcome.checkBackground)(file);
          if (!verdict.ok) throw new import_errors.UserFacingError(verdict.reason ?? "That image cannot be used.");
          await interaction.deferReply();
          const failed = new import_errors.UserFacingError("I could not download that image. Try uploading it again.");
          const response = await fetch(file.url, { signal: AbortSignal.timeout(import_constants.LIMITS.externalApiTimeoutMs) }).catch(
            () => null
          );
          if (!response?.ok) throw failed;
          const data = Buffer.from(
            await response.arrayBuffer().catch(() => {
              throw failed;
            })
          );
          if (!(0, import_canvas.safeToDecode)(data)) {
            throw new import_errors.UserFacingError(
              `Use a PNG, JPG or WebP no more than ${String(import_canvas.MAX_PICTURE_SIDE)} pixels wide or high.`
            );
          }
          await (0, import_welcomeRepository.saveWelcome)(guild.id, {
            background: {
              data,
              contentType: file.contentType ?? "image/png",
              name: file.name
            },
            style: "card"
          });
          await (0, import_discord2.reply)(interaction, {
            embeds: [(0, import_discord2.successEmbed)("Background saved, and the greeting is now an image card. Try `/welcome test`.")]
          });
        }
      },
      {
        name: "goodbye",
        description: "Open the goodbye panel, for a message when somebody leaves.",
        aliases: ["goodbye"],
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          await (0, import_discord2.reply)(interaction, (0, import_welcome.goodbyePanel)(await (0, import_welcome.readGoodbye)(guild), interaction.user.id));
        }
      },
      {
        name: "test",
        description: "Send yourself the greeting a new member would get.",
        async run(interaction) {
          const guild = (0, import_command.inGuild)(interaction);
          const settings = await (0, import_welcomeRepository.getWelcome)(guild.id);
          const config = (0, import_welcome.normaliseWelcome)(settings);
          if (config === null) throw new import_errors.UserFacingError("The welcome system is not set up. Try `/welcome setup`.");
          await interaction.deferReply();
          const member = await guild.members.fetch(interaction.user.id).catch(() => null);
          if (member === null) throw new import_errors.UserFacingError("I could not read your member profile.");
          await (0, import_discord2.reply)(interaction, await (0, import_welcome.greetingFor)(member, config, settings));
        }
      }
    ],
    async run(interaction) {
      const guild = (0, import_command.inGuild)(interaction);
      const config = (0, import_welcome.normaliseWelcome)(await (0, import_welcomeRepository.getWelcome)(guild.id));
      await (0, import_discord2.reply)(interaction, (0, import_welcome.welcomePanel)({ config }, interaction.user.id));
    }
  })
);
//# sourceMappingURL=welcome.command.js.map