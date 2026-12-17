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
var dashboardAuditRepository_exports = {};
__export(dashboardAuditRepository_exports, {
  auditPage: () => auditPage,
  auditServersOf: () => auditServersOf,
  auditsBy: () => auditsBy,
  auditsSince: () => auditsSince,
  changesBy: () => changesBy,
  countAudits: () => countAudits,
  recentAudits: () => recentAudits,
  recordAudit: () => recordAudit
});
module.exports = __toCommonJS(dashboardAuditRepository_exports);
var import_dashboardAudit = require("../models/dashboardAudit.schema.js");
const EVERYTHING = { moderation: true };
const MODERATION_ACTION = /^member\.(?:warn|kick|ban|unban|softban|timeout)(?:\.|$)/;
function scopeOf(guildId, reader) {
  return reader.moderation ? { guildId } : { guildId, action: { $not: MODERATION_ACTION } };
}
async function recordAudit(entry) {
  await import_dashboardAudit.DashboardAudits.create({ ...entry, at: /* @__PURE__ */ new Date() });
}
async function recentAudits(guildId, limit = 20, reader = EVERYTHING) {
  return import_dashboardAudit.DashboardAudits.find(scopeOf(guildId, reader)).sort({ at: -1, _id: -1 }).limit(limit).lean().exec();
}
async function auditPage(guildId, page, perPage = 25, reader = EVERYTHING) {
  return import_dashboardAudit.DashboardAudits.find(scopeOf(guildId, reader)).sort({ at: -1, _id: -1 }).skip(Math.max(0, page - 1) * perPage).limit(perPage).lean().exec();
}
async function countAudits(guildId, reader = EVERYTHING) {
  return import_dashboardAudit.DashboardAudits.countDocuments(scopeOf(guildId, reader)).exec();
}
async function auditsSince(guildId, since, limit = 500, reader = EVERYTHING) {
  return import_dashboardAudit.DashboardAudits.find({ ...scopeOf(guildId, reader), at: { $gte: since } }).sort({ at: -1, _id: -1 }).limit(limit).lean().exec();
}
function byActor(actorId, guildId) {
  return guildId === void 0 ? { actorId } : { actorId, guildId };
}
async function auditsBy(actorId, page, perPage, guildId) {
  const filter = byActor(actorId, guildId);
  const [items, total] = await Promise.all([
    import_dashboardAudit.DashboardAudits.find(filter).sort({ at: -1, _id: -1 }).skip(Math.max(0, page - 1) * perPage).limit(perPage).lean().exec(),
    import_dashboardAudit.DashboardAudits.countDocuments(filter).exec()
  ]);
  return { items, total };
}
async function changesBy(guildId, actorIds) {
  if (actorIds.length === 0) return /* @__PURE__ */ new Map();
  const rows = await import_dashboardAudit.DashboardAudits.aggregate([
    { $match: { guildId, actorId: { $in: [...actorIds] } } },
    { $group: { _id: "$actorId", count: { $sum: 1 }, last: { $max: "$at" } } }
  ]).exec();
  return new Map(rows.map((row) => [row._id, { count: row.count, last: row.last }]));
}
async function auditServersOf(actorId) {
  return import_dashboardAudit.DashboardAudits.distinct("guildId", { actorId }).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  auditPage,
  auditServersOf,
  auditsBy,
  auditsSince,
  changesBy,
  countAudits,
  recentAudits,
  recordAudit
});
//# sourceMappingURL=dashboardAuditRepository.js.map