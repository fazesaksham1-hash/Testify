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
var giveawayActions_util_exports = {};
__export(giveawayActions_util_exports, {
  deleteGiveaway: () => deleteGiveaway,
  endGiveaway: () => endGiveaway,
  findGiveaway: () => findGiveaway,
  listGiveaways: () => listGiveaways,
  rerollGiveaway: () => rerollGiveaway,
  startGiveaway: () => startGiveaway
});
module.exports = __toCommonJS(giveawayActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_giveaway = require("../../database/models/giveaway.schema.js");
var import_channelPick = require("../discord/channelPick.util.js");
var import_giveaways = require("./giveaways.util.js");
var import_shared = require("@testify/shared");
async function startGiveaway(client, guild, draft) {
  await (0, import_channelPick.requireSendable)(guild, draft.channelId);
  const channel = await guild.channels.fetch(draft.channelId);
  if (channel?.isTextBased() !== true) throw new import_errors.UserFacingError("Pick a text channel in this server.");
  await (0, import_giveaways.giveaways)(client).start(channel, {
    prize: draft.prize,
    winnerCount: draft.winnerCount,
    duration: draft.durationMs,
    hostedBy: draft.hostedBy,
    messages: import_shared.GIVEAWAY_POST,
    // The prize is typed by whoever started it, so its win message pings people and never a role or everyone.
    allowedMentions: { parse: ["users"] }
  });
}
function managerFor(client, guildId, messageId, missing) {
  const manager = (0, import_giveaways.giveaways)(client);
  if (!manager.giveaways.some((giveaway) => giveaway.messageId === messageId && giveaway.guildId === guildId)) {
    throw new import_errors.UserFacingError(missing);
  }
  return manager;
}
async function endGiveaway(client, guildId, messageId) {
  const missing = "I could not find a running giveaway with that message id.";
  await managerFor(client, guildId, messageId, missing).end(messageId).catch(() => {
    throw new import_errors.UserFacingError(missing);
  });
}
async function rerollGiveaway(client, guildId, messageId) {
  const missing = "I could not reroll that giveaway. Check the message id.";
  await managerFor(client, guildId, messageId, missing).reroll(messageId).catch(() => {
    throw new import_errors.UserFacingError(missing);
  });
}
async function deleteGiveaway(client, guildId, messageId) {
  const missing = "I could not find a giveaway with that message id.";
  await managerFor(client, guildId, messageId, missing).delete(messageId).catch(() => {
    throw new import_errors.UserFacingError(missing);
  });
}
async function listGiveaways(client, guildId) {
  const rows = await import_giveaway.Giveaway.find({ guildId }).sort({ startAt: -1 }).limit(50).lean().exec();
  return rows.map((record) => toRow(record, client));
}
async function findGiveaway(client, guildId, messageId) {
  const record = await import_giveaway.Giveaway.findOne({ guildId, messageId }).lean().exec();
  return record === null ? null : toRow(record, client);
}
function toRow(record, client) {
  return {
    messageId: record.messageId,
    channelId: record.channelId,
    prize: record.prize,
    winnerCount: record.winnerCount,
    startAt: new Date(record.startAt).toISOString(),
    endAt: new Date(record.endAt).toISOString(),
    ended: record.ended,
    winners: (record.winnerIds ?? []).map((id) => ({ id, tag: client.users.cache.get(id)?.tag ?? null })),
    hostedBy: record.hostedBy ?? null
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  deleteGiveaway,
  endGiveaway,
  findGiveaway,
  listGiveaways,
  rerollGiveaway,
  startGiveaway
});
//# sourceMappingURL=giveawayActions.util.js.map