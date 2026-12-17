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
var announcements_exports = {};
__export(announcements_exports, {
  announcements: () => announcements
});
module.exports = __toCommonJS(announcements_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_moderation = require("../../lib/moderation/index.js");
var import_shared = require("@testify/shared");
const announcements = new import_hono.Hono();
announcements.use("*", import_session.requireGuild);
announcements.post("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.announcementBody);
  const channel = (0, import_moderation.sendableChannel)(guild, body.channelId);
  const reader = (0, import_context.readerOf)(context);
  const problem = (0, import_moderation.mentionProblem)(channel, guild, reader, body.mentions);
  if (problem !== null) throw (0, import_errors.forbidden)("cannot_mention", problem);
  const sent = await channel.send(
    (0, import_moderation.announcementMessage)({
      style: body.style,
      title: body.title,
      message: body.message,
      colour: body.colour,
      mentions: body.mentions,
      by: { name: (0, import_context.actorOf)(context).name, avatarUrl: reader?.displayAvatarURL() ?? null }
    })
  );
  await (0, import_audit.auditChange)(context, {
    action: "announcement.post",
    summary: `Posted ${body.mentions === "none" ? "an announcement" : `an announcement pinging @${body.mentions}`} in #${channel.name}`,
    after: { style: body.style, mentions: body.mentions }
  });
  const answer = { channelId: channel.id, url: sent.url };
  return context.json(answer);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  announcements
});
//# sourceMappingURL=announcements.js.map