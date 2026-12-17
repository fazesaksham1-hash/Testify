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
var dashboardAudit_schema_exports = {};
__export(dashboardAudit_schema_exports, {
  DashboardAudits: () => DashboardAudits
});
module.exports = __toCommonJS(dashboardAudit_schema_exports);
var import_mongoose = require("mongoose");
var import_constants = require("../../config/constants.js");
const auditSchema = new import_mongoose.Schema({
  actorId: { type: String, required: true },
  actorTag: { type: String, required: true },
  guildId: { type: String, default: null },
  action: { type: String, required: true },
  summary: { type: String, required: true },
  before: { type: import_mongoose.Schema.Types.Mixed, default: void 0 },
  after: { type: import_mongoose.Schema.Types.Mixed, default: void 0 },
  source: { type: String, enum: ["command"], default: void 0 },
  at: { type: Date, required: true, default: Date.now }
});
auditSchema.index({ guildId: 1, at: -1, _id: -1 });
auditSchema.index({ actorId: 1, at: -1, _id: -1 });
auditSchema.index({ at: 1 }, { expireAfterSeconds: import_constants.AUDIT.retentionDays * 24 * 60 * 60 });
const DashboardAudits = (0, import_mongoose.model)("dashboardaudit", auditSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DashboardAudits
});
//# sourceMappingURL=dashboardAudit.schema.js.map