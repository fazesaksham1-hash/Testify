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
var botStats_exports = {};
__export(botStats_exports, {
  botStats: () => botStats
});
module.exports = __toCommonJS(botStats_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_info = require("../../lib/info/index.js");
var import_shared = require("@testify/shared");
const botStats = new import_hono.Hono();
botStats.use("*", import_session.requireGuild);
botStats.get("/", async (context) => context.json(await (0, import_info.readBotStats)((0, import_context.guildOf)(context).id)));
botStats.put("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.botStatsPost);
  const settings = await (0, import_info.postBotStats)(
    context.get("client"),
    guild,
    body.channelId,
    context.get("session")?.userId ?? ""
  );
  await (0, import_audit.auditChange)(context, {
    action: "bot-stats.post",
    summary: `Posted the bot statistics message in <#${body.channelId}>`
  });
  return context.json(settings);
});
botStats.delete("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  if (!await (0, import_info.removeBotStats)(context.get("client"), guild.id)) {
    throw (0, import_errors.notFound)("bot_stats_not_found", "There is no statistics message here.");
  }
  await (0, import_audit.auditChange)(context, { action: "bot-stats.remove", summary: "Removed the bot statistics message" });
  return context.json(await (0, import_info.readBotStats)(guild.id));
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  botStats
});
//# sourceMappingURL=botStats.js.map