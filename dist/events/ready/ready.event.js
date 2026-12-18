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
var import_Premium = require("../../database/models/Premium.js");
var import_discord2 = require("../../lib/discord/index.js");
var import_format = require("../../lib/format/index.js");
const TWELVE_HOURS_MS = 12 * 60 * 60 * 1e3;
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1e3;
var ready_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.ClientReady,
  once: true,
  run(client, ready) {
    (0, import_discord2.printBanner)(client, ready, (0, import_instance.instanceConfig)().defaultPrefix, (0, import_loader.publishScope)(client), client.loaded);
    ready.user.setStatus("online");
    rotatePresence(client, ready);
    client.timers.every("presence", import_constants.INTERVALS.presenceRotationMs, () => rotatePresence(client, ready));
    void checkExpiringSubscriptions(ready);
    client.timers.every("premium-expiry-check", TWELVE_HOURS_MS, () => {
      void checkExpiringSubscriptions(ready);
    });
  }
});
let statusIndex = 0;
function rotatePresence(client, ready) {
  const members = ready.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0);
  const activities = [
    {
      type: import_discord.ActivityType.Streaming,
      name: "\u{1F451} /premium \u2022 \u20B949/mo",
      url: "https://twitch.tv"
    },
    {
      type: import_discord.ActivityType.Listening,
      name: `\u26A1 /help \u2022 ${client.commands.size}+ Commands`
    },
    {
      type: import_discord.ActivityType.Watching,
      name: `\u{1F6E1}\uFE0F ${ready.guilds.cache.size} Servers & ${members} Members`
    },
    {
      type: import_discord.ActivityType.Playing,
      name: "\u{1F310} Velox Web Dashboard"
    }
  ];
  const activity = activities[statusIndex % activities.length];
  statusIndex += 1;
  if (activity) {
    ready.user.setPresence({
      activities: [
        "url" in activity ? { name: activity.name, type: activity.type, url: activity.url } : { name: activity.name, type: activity.type }
      ]
    });
  }
}
async function checkExpiringSubscriptions(ready) {
  try {
    const now = /* @__PURE__ */ new Date();
    const threshold = new Date(now.getTime() + TWO_DAYS_MS);
    const expiringSoon = await import_Premium.PremiumModel.find({
      expiresAt: { $gt: now, $lte: threshold },
      reminded: { $ne: true }
    });
    for (const sub of expiringSoon) {
      const guild = ready.guilds.cache.get(sub.targetId);
      if (!guild) continue;
      const owner = await guild.fetchOwner().catch(() => null);
      if (owner) {
        await owner.send({
          embeds: [
            (0, import_discord2.embed)({
              category: "info",
              title: "\u23F3 Velox Premium Expiring Soon!",
              description: [
                `Hello **${owner.user.username}**, your **Velox Premium** subscription for **${guild.name}** will expire ${(0, import_format.discordTime)(sub.expiresAt, "R")}!`,
                "",
                "Renew now to keep **Audit Logs**, **Leveling**, **Anti-Raid**, and **AutoMod** active without interruption.",
                "\u{1F449} Run **`/premium`** in your server or visit our [Support Server](https://discord.gg) to renew for **\u20B949/mo**!"
              ].join("\n")
            })
          ]
        }).catch(() => null);
      }
      sub.reminded = true;
      await sub.save();
    }
  } catch {
  }
}
//# sourceMappingURL=ready.event.js.map