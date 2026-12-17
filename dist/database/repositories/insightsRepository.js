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
var insightsRepository_exports = {};
__export(insightsRepository_exports, {
  dayKey: () => dayKey,
  readInsightRows: () => readInsightRows,
  recentMoves: () => recentMoves,
  recordMove: () => recordMove,
  saveActivity: () => saveActivity,
  since: () => since
});
module.exports = __toCommonJS(insightsRepository_exports);
var import_constants = require("../../config/constants.js");
var import_insights = require("../models/insights.schema.js");
var import_shared = require("@testify/shared");
function dayKey(at = /* @__PURE__ */ new Date()) {
  return at.toISOString().slice(0, 10);
}
function since(days, now = /* @__PURE__ */ new Date()) {
  return dayKey(new Date(now.getTime() - (days - 1) * import_constants.DAY_MS));
}
function expiry(now) {
  return new Date(now.getTime() + (import_shared.INSIGHTS_LIMITS.retentionDays + 1) * import_constants.DAY_MS);
}
async function saveActivity(batch, now = /* @__PURE__ */ new Date()) {
  const expiresAt = expiry(now);
  const writes = [];
  if (batch.servers.length > 0) {
    writes.push(
      import_insights.ServerDays.bulkWrite(
        batch.servers.map((row) => ({
          updateOne: {
            filter: { guildId: row.guildId, day: row.day },
            update: {
              $inc: {
                messages: row.messages,
                ...Object.fromEntries(Object.entries(row.hours).map(([hour, count]) => [`hours.${hour}`, count]))
              },
              $setOnInsert: { expiresAt }
            },
            upsert: true
          }
        })),
        { ordered: false }
      )
    );
  }
  if (batch.channels.length > 0) {
    writes.push(
      import_insights.ChannelDays.bulkWrite(
        batch.channels.map((row) => ({
          updateOne: {
            filter: { guildId: row.guildId, day: row.day, channelId: row.channelId },
            update: { $inc: { messages: row.messages }, $setOnInsert: { expiresAt } },
            upsert: true
          }
        })),
        { ordered: false }
      )
    );
  }
  if (batch.members.length > 0) {
    writes.push(
      import_insights.MemberDays.bulkWrite(
        batch.members.map((row) => ({
          updateOne: {
            filter: { guildId: row.guildId, day: row.day, userId: row.userId },
            update: { $inc: { messages: row.messages }, $setOnInsert: { expiresAt } },
            upsert: true
          }
        })),
        { ordered: false }
      )
    );
  }
  await Promise.all(writes);
}
async function recordMove(move, now = /* @__PURE__ */ new Date()) {
  const expiresAt = expiry(now);
  await Promise.all([
    import_insights.MemberMoves.create({ ...move, at: now, expiresAt }),
    import_insights.ServerDays.updateOne(
      { guildId: move.guildId, day: dayKey(now) },
      { $inc: { [move.kind === "join" ? "joins" : "leaves"]: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true }
    ).exec()
  ]);
}
async function readInsightRows(guildId, sinceDay) {
  const match = { guildId, day: { $gte: sinceDay } };
  const [days, channels, members, first] = await Promise.all([
    import_insights.ServerDays.find(match).sort({ day: 1 }).lean().exec(),
    import_insights.ChannelDays.aggregate([
      { $match: match },
      { $group: { _id: "$channelId", messages: { $sum: "$messages" } } },
      { $sort: { messages: -1, _id: 1 } },
      { $limit: import_shared.INSIGHTS_LIMITS.topChannels }
    ]).exec(),
    import_insights.MemberDays.aggregate([
      { $match: match },
      { $group: { _id: "$userId", messages: { $sum: "$messages" } } },
      {
        $facet: {
          top: [{ $sort: { messages: -1, _id: 1 } }, { $limit: import_shared.INSIGHTS_LIMITS.topMembers }],
          count: [{ $count: "total" }]
        }
      }
    ]).exec(),
    import_insights.ServerDays.findOne({ guildId }).sort({ day: 1 }).select({ day: 1 }).lean().exec()
  ]);
  const facet = members[0];
  return {
    days,
    channels: channels.map((row) => ({ channelId: row._id, messages: row.messages })),
    members: (facet?.top ?? []).map((row) => ({ userId: row._id, messages: row.messages })),
    activeMembers: facet?.count[0]?.total ?? 0,
    firstDay: first?.day ?? null
  };
}
async function recentMoves(guildId, kind) {
  return import_insights.MemberMoves.find({ guildId, kind }).sort({ at: -1 }).limit(import_shared.INSIGHTS_LIMITS.recentMoves).lean().exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dayKey,
  readInsightRows,
  recentMoves,
  recordMove,
  saveActivity,
  since
});
//# sourceMappingURL=insightsRepository.js.map