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
var statusRepository_exports = {};
__export(statusRepository_exports, {
  firstStatusSampleAt: () => firstStatusSampleAt,
  recordStatusSample: () => recordStatusSample,
  statusSamplesSince: () => statusSamplesSince
});
module.exports = __toCommonJS(statusRepository_exports);
var import_constants = require("../../config/constants.js");
var import_statusSample = require("../models/statusSample.schema.js");
var import_shared = require("@testify/shared");
const RETENTION_MS = import_shared.STATUS_LIMITS.historyDays * import_constants.DAY_MS;
async function recordStatusSample(sample) {
  await import_statusSample.StatusSamples.create({ ...sample, expiresAt: new Date(sample.at.getTime() + RETENTION_MS) });
}
async function statusSamplesSince(since) {
  return import_statusSample.StatusSamples.find({ at: { $gte: since } }, { _id: 0, expiresAt: 0, __v: 0 }).sort({ at: 1 }).lean().exec();
}
async function firstStatusSampleAt() {
  const first = await import_statusSample.StatusSamples.findOne({}, { at: 1 }).sort({ at: 1 }).lean().exec();
  return first?.at ?? null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  firstStatusSampleAt,
  recordStatusSample,
  statusSamplesSince
});
//# sourceMappingURL=statusRepository.js.map