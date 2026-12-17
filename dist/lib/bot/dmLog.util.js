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
var dmLog_util_exports = {};
__export(dmLog_util_exports, {
  DM_LOG_ID: () => DM_LOG_ID,
  attachmentName: () => attachmentName,
  dmLogMessage: () => dmLogMessage,
  dmLogRow: () => dmLogRow
});
module.exports = __toCommonJS(dmLog_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_logFields = require("./logFields.util.js");
var import_components = require("../discord/components.util.js");
var import_embeds = require("../discord/embeds.util.js");
var import_format = require("../format/format.util.js");
const DM_LOG_ID = "dmlog";
function attachmentName(url) {
  const path = url.split("?")[0] ?? url;
  return decodeURIComponent(path.slice(path.lastIndexOf("/") + 1)) || "attachment";
}
function isImage(url) {
  return /\.(?:png|jpe?g|gif|webp)$/i.test(url.split("?")[0] ?? "");
}
function dmLogRow(authorId, view) {
  return [
    (0, import_components.row)(
      view === "message" ? (0, import_components.button)({ id: (0, import_button.customId)(DM_LOG_ID, "info", authorId), label: "User info", style: import_discord.ButtonStyle.Primary }) : (0, import_components.button)({
        id: (0, import_button.customId)(DM_LOG_ID, "back", authorId),
        label: "Back to message",
        emoji: "\u21A9\uFE0F",
        style: import_discord.ButtonStyle.Secondary
      }),
      (0, import_components.button)({ id: (0, import_button.customId)(DM_LOG_ID, "reply", authorId), label: "Reply", style: import_discord.ButtonStyle.Success })
    )
  ];
}
function dmLogMessage(author, dm) {
  const image = dm.attachmentUrls.find(isImage);
  return {
    embeds: [
      (0, import_embeds.embed)({
        category: "info",
        author: (0, import_logFields.logAuthor)(author),
        title: "\u{1F4E8} Direct message received",
        description: (0, import_format.truncate)(dm.content || "*No text content.*", 2e3),
        fields: [
          { name: "From", value: (0, import_logFields.loggedUserText)(author), inline: true },
          {
            name: "Sent",
            value: `${(0, import_format.discordTime)(dm.sentAt, "F")}
-# ${(0, import_format.discordTime)(dm.sentAt, "R")}`,
            inline: true
          },
          ...dm.attachmentUrls.length > 0 ? [
            {
              name: `Attachments (${String(dm.attachmentUrls.length)})`,
              value: dm.attachmentUrls.map((url) => `[${(0, import_format.escapeMarkdown)(attachmentName(url))}](${url})`).join("\n").slice(0, 1024)
            }
          ] : []
        ],
        thumbnail: author.avatarUrl,
        footer: `User ID ${author.id}`,
        ...image !== void 0 ? { image } : {}
      })
    ],
    components: dmLogRow(author.id, "message"),
    allowedMentions: { parse: [] }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DM_LOG_ID,
  attachmentName,
  dmLogMessage,
  dmLogRow
});
//# sourceMappingURL=dmLog.util.js.map