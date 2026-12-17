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
var guildModmail_exports = {};
__export(guildModmail_exports, {
  guildModmail: () => guildModmail
});
module.exports = __toCommonJS(guildModmail_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_reach = require("../middleware/reach.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_modmailRepository = require("../../database/repositories/modmailRepository.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_modmail = require("../../lib/modmail/index.js");
var import_shared = require("@testify/shared");
const guildModmail = new import_hono.Hono();
guildModmail.use("*", import_session.requireGuild);
guildModmail.get("/settings", async (context) => context.json(await (0, import_modmail.readModmailSettings)((0, import_context.guildOf)(context))));
guildModmail.patch("/settings", async (context) => {
  const patch = await (0, import_validate.parseBody)(context, import_shared.modmailSettingsPatch);
  const settings = await (0, import_modmail.applyModmailSettings)(
    (0, import_context.guildOf)(context),
    patch,
    context.get("session")?.userId ?? null,
    (0, import_reach.holdsPermission)(context, import_discord.PermissionFlagsBits.MentionEveryone)
  );
  await (0, import_audit.auditChange)(context, {
    action: "modmail.update",
    summary: patch.enabled === void 0 ? "Changed mod mail" : `Turned mod mail ${patch.enabled ? "on" : "off"}`,
    after: settings
  });
  return context.json(settings);
});
async function seesConversations(context) {
  const guild = (0, import_context.guildOf)(context);
  const { channelId } = await (0, import_modmail.readModmailSettings)(guild);
  const channel = channelId === null ? void 0 : guild.channels.cache.get(channelId);
  return channel === void 0 || (0, import_discord2.readerSees)(channel, (0, import_context.readerOf)(context));
}
guildModmail.get("/conversations", async (context) => {
  if (!await seesConversations(context)) return context.json({ visible: false, items: [] });
  const open = await (0, import_modmailRepository.listOpenConversations)((0, import_context.guildOf)(context).id, import_shared.MODMAIL_LIMITS.shown);
  return context.json({ visible: true, items: open.map(import_modmail.toConversationRow) });
});
guildModmail.post(
  "/conversations/:conversationId/close",
  (0, import_reach.requirePermission)(import_discord.PermissionFlagsBits.ManageMessages),
  async (context) => {
    const guild = (0, import_context.guildOf)(context);
    const { conversationId } = (0, import_validate.parseParams)(context, import_shared.modmailParams);
    const actor = (0, import_context.actorOf)(context);
    if (!await seesConversations(context)) {
      throw (0, import_errors.forbidden)("missing_permission", "You need to be able to see the mod mail channel to close a conversation.");
    }
    const closed = await (0, import_modmail.closeModmail)(context.get("client"), guild.id, conversationId, actor, "staff");
    await (0, import_audit.auditChange)(context, {
      action: "modmail.close",
      summary: `Closed ${closed.username}'s mod mail`
    });
    return context.json((0, import_modmail.toConversationRow)(closed));
  }
);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  guildModmail
});
//# sourceMappingURL=guildModmail.js.map