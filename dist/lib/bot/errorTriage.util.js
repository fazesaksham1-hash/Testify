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
var errorTriage_util_exports = {};
__export(errorTriage_util_exports, {
  ERROR_TRIAGE_ID: () => ERROR_TRIAGE_ID,
  isTriageState: () => isTriageState,
  triageRow: () => triageRow
});
module.exports = __toCommonJS(errorTriage_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
const ERROR_TRIAGE_ID = "error";
function isTriageState(value) {
  return value === "pending" || value === "solved" || value === "unsolved";
}
function triageRow(current) {
  return (0, import_components.row)(
    (0, import_components.button)({
      id: (0, import_button.customId)(ERROR_TRIAGE_ID, "pending"),
      label: "Mark as pending",
      style: import_discord.ButtonStyle.Primary,
      disabled: current === "pending"
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(ERROR_TRIAGE_ID, "solved"),
      label: "Mark as solved",
      style: import_discord.ButtonStyle.Success,
      disabled: current === "solved"
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(ERROR_TRIAGE_ID, "unsolved"),
      label: "Mark as unsolved",
      style: import_discord.ButtonStyle.Danger,
      disabled: current === "unsolved"
    })
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ERROR_TRIAGE_ID,
  isTriageState,
  triageRow
});
//# sourceMappingURL=errorTriage.util.js.map