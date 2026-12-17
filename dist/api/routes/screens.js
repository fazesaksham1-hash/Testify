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
var screens_exports = {};
__export(screens_exports, {
  screens: () => screens
});
module.exports = __toCommonJS(screens_exports);
var import_discord = require("discord.js");
var import_hono = require("hono");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_bot = require("../../lib/bot/index.js");
var import_shared = require("@testify/shared");
const screens = new import_hono.Hono();
screens.use("*", import_session.requireAuth);
screens.post("/", async (context) => {
  const { route, guildId } = await (0, import_validate.parseBody)(context, import_shared.screenView);
  const managed = guildId !== void 0 && await managesGuild(context, guildId) ? guildId : null;
  (0, import_bot.recordScreenView)(context.get("client"), route, managed);
  return context.body(null, 204);
});
async function managesGuild(context, guildId) {
  const userId = context.get("session")?.userId;
  const guild = context.get("client").guilds.cache.get(guildId);
  if (userId === void 0 || guild === void 0) return false;
  const member = await guild.members.fetch(userId).catch(() => null);
  return member?.permissions.has(import_discord.PermissionFlagsBits.ManageGuild) ?? false;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  screens
});
//# sourceMappingURL=screens.js.map