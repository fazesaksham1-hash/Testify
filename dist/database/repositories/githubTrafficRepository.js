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
var githubTrafficRepository_exports = {};
__export(githubTrafficRepository_exports, {
  keepTrafficDays: () => keepTrafficDays,
  readTrafficDays: () => readTrafficDays
});
module.exports = __toCommonJS(githubTrafficRepository_exports);
var import_constants = require("../../config/constants.js");
var import_githubTraffic = require("../models/githubTraffic.schema.js");
var import_shared = require("@testify/shared");
async function keepTrafficDays(days, now = Date.now()) {
  if (days.length === 0) return;
  const expiresAt = new Date(now + import_shared.SITE_LIMITS.trafficDaysKept * import_constants.DAY_MS);
  await import_githubTraffic.GitHubTrafficDay.bulkWrite(
    days.map(({ date, ...counts }) => ({
      updateOne: { filter: { day: date }, update: { $set: { ...counts, expiresAt } }, upsert: true }
    }))
  );
}
async function readTrafficDays(since) {
  const rows = await import_githubTraffic.GitHubTrafficDay.find({ day: { $gte: since } }).sort({ day: 1 }).lean().exec();
  return rows.map((row) => ({
    date: row.day,
    views: row.views,
    uniqueViews: row.uniqueViews,
    clones: row.clones,
    uniqueClones: row.uniqueClones
  }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  keepTrafficDays,
  readTrafficDays
});
//# sourceMappingURL=githubTrafficRepository.js.map