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
var guildCreate_event_exports = {};
__export(guildCreate_event_exports, {
  default: () => guildCreate_event_default
});
module.exports = __toCommonJS(guildCreate_event_exports);
var import_discord = require("discord.js");
var import_event = require("../../core/event.js");
var import_bot = require("../../lib/bot/index.js");
var guildCreate_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.GuildCreate,
  async run(client, guild) {
    await Promise.all([(0, import_bot.announceGuildChange)(client, guild, "joined"), (0, import_bot.greetInviter)(client, guild)]);
  }
});
//# sourceMappingURL=guildCreate.event.js.map