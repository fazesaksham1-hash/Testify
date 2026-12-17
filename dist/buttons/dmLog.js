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
var dmLog_exports = {};
__export(dmLog_exports, {
  default: () => dmLog_default
});
module.exports = __toCommonJS(dmLog_exports);
var import_discord = require("discord.js");
var import_constants = require("../config/constants.js");
var import_button = require("../core/button.js");
var import_errors = require("../core/errors.js");
var import_profileRepository = require("../database/repositories/profileRepository.js");
var import_bot = require("../lib/bot/index.js");
var import_discord2 = require("../lib/discord/index.js");
var import_format = require("../lib/format/index.js");
var import_info = require("../lib/info/index.js");
var dmLog_default = (0, import_button.defineButton)({
  id: import_bot.DM_LOG_ID,
  async run(interaction, context) {
    const { client } = context;
    if (!client.isOwner(interaction.user.id)) throw new import_errors.UserFacingError("Only the bot's owners can use these.");
    const [authorId] = context.args;
    if (authorId === void 0) throw new import_errors.UserFacingError("That button is no longer valid.");
    const author = await client.users.fetch(authorId).catch(() => null);
    if (author === null) throw new import_errors.UserFacingError("I could not find that user any more.");
    switch (context.action) {
      case "info":
        if (!interaction.isButton()) return;
        await interaction.update({ embeds: [(0, import_info.userInfoEmbed)(author, null)], components: (0, import_bot.dmLogRow)(authorId, "user") });
        return;
      case "back": {
        if (!interaction.isButton()) return;
        const dm = await (0, import_profileRepository.findDirectMessage)(interaction.message.id);
        if (dm === null) throw new import_errors.UserFacingError("I no longer have that message on record.");
        await interaction.update(
          (0, import_bot.dmLogMessage)((0, import_bot.loggedUser)(author), {
            content: dm.content,
            sentAt: dm.createdAt,
            attachmentUrls: dm.attachmentUrls
          })
        );
        return;
      }
      case "reply":
        if (!interaction.isButton()) return;
        await interaction.showModal(
          (0, import_discord2.modalForm)({
            id: import_bot.DM_LOG_ID,
            action: "send",
            args: [authorId],
            title: `Reply to ${author.globalName ?? author.username}`,
            fields: [{ id: "text", label: "Your reply, sent as the bot", paragraph: true, maxLength: 2e3 }]
          })
        );
        return;
      case "send": {
        if (!interaction.isModalSubmit()) return;
        const text = interaction.fields.getTextInputValue("text").trim();
        if (text === "") throw new import_errors.UserFacingError("There was nothing to send.");
        try {
          await author.send({ content: text, allowedMentions: { parse: [] } });
        } catch (error) {
          if (error instanceof import_discord.DiscordAPIError && error.code === import_discord.RESTJSONErrorCodes.CannotSendMessagesToThisUser) {
            throw new import_errors.UserFacingError(
              `**@${(0, import_format.escapeMarkdown)(author.username)}** does not accept direct messages from the bot, so nothing was sent.`
            );
          }
          throw error;
        }
        client.logger.info({ userId: author.id, by: interaction.user.id }, "[DM_LOG] Replied to a direct message");
        await interaction.reply({
          content: (0, import_format.truncate)(`Sent to **@${(0, import_format.escapeMarkdown)(author.username)}**:
>>> ${text}`, import_constants.LIMITS.messageContent),
          flags: import_discord.MessageFlags.Ephemeral,
          allowedMentions: { parse: [] }
        });
        return;
      }
      default:
        return;
    }
  }
});
//# sourceMappingURL=dmLog.js.map