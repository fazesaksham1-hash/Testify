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
var modmail_exports = {};
__export(modmail_exports, {
  default: () => modmail_default
});
module.exports = __toCommonJS(modmail_exports);
var import_discord = require("discord.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_modmailRepository = require("../database/repositories/modmailRepository.js");
var import_discord2 = require("../lib/discord/index.js");
var import_modmail = require("../lib/modmail/index.js");
var import_shared = require("@testify/shared");
const MESSAGE_FIELD = "message";
const firstMessage = (0, import_shared.plainText)(1, import_shared.MODMAIL_LIMITS.maxText);
var modmail_default = (0, import_button.defineButton)({
  id: import_modmail.MODMAIL_ID,
  async run(interaction, context) {
    const { client } = context;
    const presser = interaction.user;
    if (context.action === "close") {
      const guild = interaction.guild;
      if (guild === null || !interaction.isButton()) return;
      if (interaction.memberPermissions?.has(import_discord.PermissionFlagsBits.ManageMessages) !== true) {
        throw new import_errors.UserFacingError("Only staff with the Manage Messages permission can close mod mail.");
      }
      const [conversationId = ""] = context.args;
      await interaction.deferUpdate();
      await (0, import_modmail.closeModmail)(client, guild.id, conversationId, { id: presser.id, name: presser.username }, "staff");
      return;
    }
    if (context.args.at(-1) !== presser.id) {
      throw new import_errors.UserFacingError("That is not yours to press.");
    }
    if (context.action === "close-own" && interaction.isButton()) {
      const [conversationId = ""] = context.args;
      const open = await (0, import_modmailRepository.openConversationOf)(presser.id);
      if (open?.id !== conversationId) throw new import_errors.UserFacingError("That conversation is already closed.");
      await (0, import_modmail.closeModmail)(client, open.guildId, open.id, { id: presser.id, name: presser.username }, "member");
      await interaction.update((0, import_modmail.closedNotice)());
      return;
    }
    const guildId = context.action === "pick" && interaction.isStringSelectMenu() ? interaction.values[0] : context.args[0];
    if (guildId === void 0) return;
    if ((context.action === "write" || context.action === "pick") && !interaction.isModalSubmit()) {
      const guild = client.guilds.cache.get(guildId);
      if (guild === void 0) throw new import_errors.UserFacingError("I am no longer in that server.");
      await (0, import_modmail.requireModmailAccess)(client, presser.id, guild.id);
      await interaction.showModal(
        (0, import_discord2.modalForm)({
          id: import_modmail.MODMAIL_ID,
          action: "start",
          args: [guildId, presser.id],
          title: `Write to the staff of ${guild.name}`,
          fields: [
            {
              id: MESSAGE_FIELD,
              label: "Your message",
              paragraph: true,
              maxLength: import_shared.MODMAIL_LIMITS.maxText
            }
          ]
        })
      );
      return;
    }
    if (context.action === "start" && interaction.isModalSubmit()) {
      const guild = client.guilds.cache.get(guildId);
      if (guild === void 0) throw new import_errors.UserFacingError("I am no longer in that server.");
      const parsed = firstMessage.safeParse(interaction.fields.getTextInputValue(MESSAGE_FIELD));
      if (!parsed.success) throw new import_errors.UserFacingError("Write a message, without HTML.");
      await interaction.deferReply({ flags: import_discord.MessageFlags.Ephemeral });
      const { told } = await (0, import_modmail.startConversation)(client, guild, presser, parsed.data);
      await interaction.editReply(
        told ? `\u{1F4EC} Sent to the staff of **${guild.name}**. Their replies will come to you in a direct message.` : `\u{1F4EC} Sent to the staff of **${guild.name}**, but I could not message you, so you will not see their replies. Allow direct messages from this server's members, then write to me.`
      );
      return;
    }
  }
});
//# sourceMappingURL=modmail.js.map