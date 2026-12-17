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
var ready_event_exports = {};
__export(ready_event_exports, {
  default: () => ready_event_default
});
module.exports = __toCommonJS(ready_event_exports);
var import_discord = require("discord.js");
var import_constants = require("../../config/constants.js");
var import_instance = require("../../config/instance.js");
var import_event = require("../../core/event.js");
var import_loader = require("../../core/loader.js");
var import_bot = require("../../lib/bot/index.js");
var ready_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.ClientReady,
  once: true,
  run(client, ready) {
    (0, import_bot.printBanner)(client, ready, (0, import_instance.instanceConfig)().defaultPrefix, (0, import_loader.publishScope)(client), client.loaded);
    ready.user.setStatus("online");
    rotatePresence(client, ready);
    client.timers.every("presence", import_constants.INTERVALS.presenceRotationMs, () => rotatePresence(client, ready));
  }
});
function rotatePresence(client, ready) {
  const members = ready.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0);
  const activities = [
    { type: import_discord.ActivityType.Watching, name: `${client.commands.size} commands` },
    { type: import_discord.ActivityType.Watching, name: `${ready.guilds.cache.size} servers` },
    { type: import_discord.ActivityType.Watching, name: `${members} members` },
    { type: import_discord.ActivityType.Listening, name: "/help" }
  ];
  const activity = activities[Math.floor(Math.random() * activities.length)];
  if (activity) ready.user.setPresence({ activities: [{ name: activity.name, type: activity.type }] });
}
//# sourceMappingURL=ready.event.js.map