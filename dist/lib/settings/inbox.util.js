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
var inbox_util_exports = {};
__export(inbox_util_exports, {
  channelProblems: () => channelProblems,
  missingPermissions: () => missingPermissions,
  readInbox: () => readInbox
});
module.exports = __toCommonJS(inbox_util_exports);
var import_discord = require("discord.js");
var import_ideaRepository = require("../../database/repositories/ideaRepository.js");
var import_ticketRepository = require("../../database/repositories/ticketRepository.js");
var import_channels = require("../discord/channels.util.js");
var import_featureStatus = require("./featureStatus.util.js");
var import_openTickets = require("../tickets/openTickets.util.js");
var import_shared = require("@testify/shared");
const POSTS = ["posts", "logs", "panel"];
function missingPermissions(guild) {
  const me = guild.members.me;
  if (me === null) return [];
  return import_shared.WATCHED_PERMISSIONS.filter((flag) => !me.permissions.has(import_discord.PermissionFlagsBits[flag]));
}
function channelProblems(guild, features) {
  return features.filter((feature) => feature.enabled).flatMap((feature) => {
    const ids = new Set(feature.places.filter((place) => POSTS.includes(place.role)).map((place) => place.channelId));
    return [...ids].flatMap((channelId) => {
      const channel = guild.channels.cache.get(channelId);
      const at = { feature: feature.key, label: feature.label, channelId };
      if (channel === void 0) return [{ ...at, problem: "missing" }];
      return (0, import_channels.canPostInChannel)(guild, channel) ? [] : [{ ...at, problem: "cannotPost" }];
    });
  });
}
async function readInbox(client, guild, off = import_shared.NONE_OFF) {
  const [features, open, ideas] = await Promise.all([
    (0, import_featureStatus.placesOf)(guild, off),
    off.has("tickets") ? [] : (0, import_ticketRepository.listOpenTickets)(guild.id),
    off.has("ideas") ? { total: 0, items: [] } : (0, import_ideaRepository.listIdeas)(guild.id, "open", { skip: 0, limit: import_shared.INBOX_LIMITS.shown })
  ]);
  const waiting = open.filter((ticket) => ticket.claimedById === null);
  return {
    tickets: {
      total: waiting.length,
      items: await Promise.all(
        waiting.slice(0, import_shared.INBOX_LIMITS.shown).map(async (ticket) => ({
          channelId: ticket.channelId,
          ticketId: ticket.ticketId,
          ownerName: await (0, import_openTickets.nameOf)(client, guild, ticket.ownerId),
          openedAt: ticket.createdAt.toISOString()
        }))
      )
    },
    ideas: {
      total: ideas.total,
      items: ideas.items.map((idea) => ({
        id: idea.id,
        number: idea.number,
        text: idea.text,
        authorName: idea.authorName,
        up: idea.upVoters.length,
        down: idea.downVoters.length,
        createdAt: idea.createdAt.toISOString()
      }))
    },
    permissions: missingPermissions(guild),
    channels: channelProblems(guild, features)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  channelProblems,
  missingPermissions,
  readInbox
});
//# sourceMappingURL=inbox.util.js.map