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
var welcome_exports = {};
__export(welcome_exports, {
  default: () => welcome_default
});
module.exports = __toCommonJS(welcome_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_welcomeRepository = require("../database/repositories/welcomeRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_settings = require("../lib/settings/index.js");
var import_welcome = require("../lib/welcome/index.js");
async function currentConfig(guildId) {
  return (0, import_welcome.normaliseWelcome)(await (0, import_welcomeRepository.getWelcome)(guildId));
}
var welcome_default = (0, import_settings.recordsSettings)(
  ["welcome.update"],
  (0, import_button.defineButton)({
    id: import_welcome.WELCOME_PANEL_ID,
    ownerOnly: true,
    async run(interaction, context) {
      if (interaction.guild === null) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageGuild) !== true) {
        throw new import_errors.UserFacingError("You need the Manage Server permission to change the welcome messages.");
      }
      const guild = interaction.guild;
      const ownerId = interaction.user.id;
      const config = await currentConfig(guild.id);
      const show = async (next, note) => {
        await (0, import_discord2.redrawPanel)(
          interaction,
          (0, import_welcome.welcomePanel)({ config: next, ...note !== void 0 ? { note } : {} }, ownerId)
        );
      };
      switch (context.action) {
        case "channel": {
          const channelId = await (0, import_discord2.pickedChannelId)(interaction, guild);
          if (channelId === null) return;
          const saved = await (0, import_welcomeRepository.saveWelcome)(guild.id, {
            channelId,
            ...config === null ? { message: import_welcome.DEFAULT_WELCOME_MESSAGE, style: "card" } : {}
          });
          await show((0, import_welcome.normaliseWelcome)(saved), config === null ? "Set up. Press Preview to see it." : void 0);
          return;
        }
        case "style": {
          if (config === null) return;
          const [style] = context.args;
          if (style === void 0 || !(0, import_welcome.isWelcomeStyle)(style)) return;
          await (0, import_welcomeRepository.saveWelcome)(guild.id, { style });
          await show({ ...config, style });
          return;
        }
        case "edit": {
          if (!interaction.isMessageComponent()) return;
          if (config === null) throw new import_errors.UserFacingError("Pick a channel first.");
          await interaction.showModal(
            (0, import_discord2.modalForm)({
              id: import_welcome.WELCOME_PANEL_ID,
              action: "save-message",
              args: [ownerId],
              title: "The welcome message",
              fields: [
                {
                  id: "message",
                  label: "Use {user}, {server} and {count}",
                  paragraph: true,
                  value: config.message,
                  maxLength: import_welcome.WELCOME_LIMITS.maxMessage
                }
              ]
            })
          );
          return;
        }
        case "save-message": {
          if (!interaction.isModalSubmit()) return;
          if (config === null) return;
          const message = interaction.fields.getTextInputValue("message").trim();
          if (message.length === 0) throw new import_errors.UserFacingError("The greeting cannot be empty.");
          await (0, import_welcomeRepository.saveWelcome)(guild.id, { message });
          await show({ ...config, message }, "Message updated.");
          return;
        }
        case "preview": {
          if (config === null) return;
          if (interaction.member === null) return;
          const member = await guild.members.fetch(ownerId).catch(() => null);
          if (member === null) throw new import_errors.UserFacingError("I could not read your member profile to build a preview.");
          const greeting = await (0, import_welcome.greetingFor)(member, config, await (0, import_welcomeRepository.getWelcome)(guild.id));
          await interaction.reply({ ...greeting, flags: import_discord.MessageFlags.Ephemeral });
          return;
        }
        case "clear-bg": {
          if (config === null) return;
          await (0, import_welcomeRepository.saveWelcome)(guild.id, { background: null });
          await show({ ...config, hasBackground: false }, "Background removed. The card uses the default again.");
          return;
        }
        case "off": {
          await (0, import_welcomeRepository.disableWelcome)(guild.id);
          await show(null, "Nobody will be greeted from now on.");
          return;
        }
        default:
          return;
      }
    }
  })
);
//# sourceMappingURL=welcome.js.map