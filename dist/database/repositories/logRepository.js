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
var logRepository_exports = {};
__export(logRepository_exports, {
  appendLogLines: () => appendLogLines,
  beginLogRun: () => beginLogRun,
  clearLogLines: () => clearLogLines,
  deleteLogRun: () => deleteLogRun,
  endLogRun: () => endLogRun,
  findLogRun: () => findLogRun,
  forgetInLogs: () => forgetInLogs,
  listLogRuns: () => listLogRuns,
  readLogLines: () => readLogLines
});
module.exports = __toCommonJS(logRepository_exports);
var import_logRing = require("../../core/logRing.js");
var import_logHistory = require("../models/logHistory.schema.js");
var import_shared = require("@testify/shared");
function literally(text) {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}
function mentioning(text) {
  const pattern = literally(text);
  return { $or: [{ message: pattern }, { context: pattern }] };
}
async function beginLogRun(run) {
  await import_logHistory.LogRuns.updateOne(
    { run: run.run },
    { $setOnInsert: { ...run, endedAt: null, lastAt: null } },
    { upsert: true }
  ).exec();
  const stale = await import_logHistory.LogRuns.find({}, { _id: 0, run: 1 }).sort({ startedAt: -1 }).skip(import_shared.LOG_LIMITS.runsKept).lean().exec();
  if (stale.length === 0) return;
  const runs = stale.map((entry) => entry.run);
  await Promise.all([
    import_logHistory.LogRuns.deleteMany({ run: { $in: runs } }).exec(),
    import_logHistory.LogLines.deleteMany({ run: { $in: runs } }).exec()
  ]);
}
async function appendLogLines(run, lines) {
  const newest = lines.at(-1);
  if (newest === void 0) return;
  await import_logHistory.LogLines.bulkWrite(
    lines.map((line) => ({
      updateOne: { filter: { run, seq: line.seq }, update: { $setOnInsert: { ...line, run } }, upsert: true }
    })),
    { ordered: false }
  );
  await Promise.all([
    import_logHistory.LogRuns.updateOne({ run }, { $max: { lastAt: newest.at } }).exec(),
    import_logHistory.LogLines.deleteMany({ run, seq: { $lte: newest.seq - import_shared.LOG_LIMITS.linesPerRun } }).exec()
  ]);
}
async function endLogRun(run, at) {
  await import_logHistory.LogRuns.updateOne({ run }, { $set: { endedAt: at } }).exec();
}
async function findLogRun(run) {
  return import_logHistory.LogRuns.findOne({ run }, { _id: 0 }).lean().exec();
}
async function listLogRuns(search) {
  const runs = await import_logHistory.LogRuns.find({}, { _id: 0 }).sort({ startedAt: -1 }).limit(import_shared.LOG_LIMITS.runsKept).lean().exec();
  const pattern = search === void 0 ? null : literally(search.text);
  const finds = pattern === null || search === void 0 ? 0 : {
    $and: [
      { $gte: ["$rank", search.minRank] },
      {
        $or: [
          { $regexMatch: { input: "$message", regex: pattern } },
          { $regexMatch: { input: "$context", regex: pattern } }
        ]
      }
    ]
  };
  const tallies = await import_logHistory.LogLines.aggregate([
    { $match: { run: { $in: runs.map((entry) => entry.run) } } },
    {
      $group: {
        _id: "$run",
        lines: { $sum: 1 },
        errors: { $sum: { $cond: [{ $gte: ["$rank", import_logRing.LOG_RANK.error] }, 1, 0] } },
        warnings: { $sum: { $cond: [{ $eq: ["$rank", import_logRing.LOG_RANK.warn] }, 1, 0] } },
        matched: { $sum: { $cond: [finds, 1, 0] } }
      }
    }
  ]).exec();
  const byRun = new Map(tallies.map((tally) => [tally._id, tally]));
  return runs.map((entry) => {
    const tally = byRun.get(entry.run);
    return {
      ...entry,
      lines: tally?.lines ?? 0,
      errors: tally?.errors ?? 0,
      warnings: tally?.warnings ?? 0,
      matched: search === void 0 ? null : tally?.matched ?? 0
    };
  });
}
async function readLogLines(run, { limit, minRank, search }) {
  const filter = {
    run,
    rank: { $gte: minRank },
    ...search === void 0 || search === "" ? {} : mentioning(search)
  };
  const [lines, matched, held] = await Promise.all([
    import_logHistory.LogLines.find(filter, { _id: 0, run: 0 }).sort({ seq: -1 }).limit(limit).lean().exec(),
    import_logHistory.LogLines.countDocuments(filter).exec(),
    import_logHistory.LogLines.countDocuments({ run }).exec()
  ]);
  return { lines, matched, held };
}
async function deleteLogRun(run) {
  const [removed] = await Promise.all([import_logHistory.LogRuns.deleteOne({ run }).exec(), import_logHistory.LogLines.deleteMany({ run }).exec()]);
  return removed.deletedCount > 0;
}
async function clearLogLines(run) {
  await import_logHistory.LogLines.deleteMany({ run }).exec();
}
async function forgetInLogs(text) {
  await import_logHistory.LogLines.deleteMany(mentioning(text)).exec();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  appendLogLines,
  beginLogRun,
  clearLogLines,
  deleteLogRun,
  endLogRun,
  findLogRun,
  forgetInLogs,
  listLogRuns,
  readLogLines
});
//# sourceMappingURL=logRepository.js.map