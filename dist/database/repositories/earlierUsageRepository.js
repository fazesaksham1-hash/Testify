"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var earlierUsageRepository_exports = {};
__export(earlierUsageRepository_exports, {
  DIRECT_MESSAGE: () => DIRECT_MESSAGE,
  NO_EARLIER_USES: () => NO_EARLIER_USES,
  earlierDashboardViews: () => earlierDashboardViews,
  earlierScreenViews: () => earlierScreenViews,
  earlierUses: () => earlierUses
});
module.exports = __toCommonJS(earlierUsageRepository_exports);
var import_mongoose = __toESM(require("mongoose"));
const COMMAND_USES = "commandusages";
const SCREEN_VIEWS = "screenviews";
const DASHBOARD_VIEWS = "dashboardviews";
const DIRECT_MESSAGE = "DIRECT_MESSAGE";
const NO_EARLIER_USES = { byDay: [], byCommand: [], byGuild: [], bySurface: [] };
const amount = (value) => typeof value === "number" && Number.isFinite(value) ? value : 0;
function talliesOf(rows) {
  return (rows ?? []).flatMap(
    (row) => typeof row._id === "string" ? [{ key: row._id, count: amount(row.count), failures: amount(row.failures) }] : []
  );
}
const byField = (field) => [
  { $group: { _id: `$${field}`, count: { $sum: "$count" }, failures: { $sum: "$failures" } } }
];
async function earlierUses(sinceDay, guildId) {
  const collection = import_mongoose.default.connection.db?.collection(COMMAND_USES);
  if (collection === void 0) return NO_EARLIER_USES;
  const [facets] = await collection.aggregate([
    { $match: { day: { $gte: sinceDay }, ...guildId === void 0 ? {} : { guildId } } },
    {
      $facet: {
        byDay: byField("day"),
        byCommand: byField("command"),
        byGuild: byField("guildId"),
        bySurface: byField("surface")
      }
    }
  ]).toArray();
  return {
    byDay: talliesOf(facets?.byDay),
    byCommand: talliesOf(facets?.byCommand),
    byGuild: talliesOf(facets?.byGuild),
    bySurface: talliesOf(facets?.bySurface)
  };
}
async function viewsBy(name, field, match) {
  const collection = import_mongoose.default.connection.db?.collection(name);
  if (collection === void 0) return [];
  const rows = await collection.aggregate([{ $match: match }, { $group: { _id: `$${field}`, count: { $sum: "$count" } } }]).toArray();
  return talliesOf(rows);
}
async function earlierScreenViews(sinceDay) {
  return viewsBy(SCREEN_VIEWS, "route", { day: { $gte: sinceDay } });
}
async function earlierDashboardViews(sinceDay, guildId) {
  return viewsBy(DASHBOARD_VIEWS, "guildId", {
    day: { $gte: sinceDay },
    ...guildId === void 0 ? {} : { guildId }
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DIRECT_MESSAGE,
  NO_EARLIER_USES,
  earlierDashboardViews,
  earlierScreenViews,
  earlierUses
});
//# sourceMappingURL=earlierUsageRepository.js.map