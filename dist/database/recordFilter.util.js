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
var recordFilter_util_exports = {};
__export(recordFilter_util_exports, {
  recordIn: () => recordIn
});
module.exports = __toCommonJS(recordFilter_util_exports);
var import_mongoose = require("mongoose");
function recordIn(guildId, id) {
  return (0, import_mongoose.isValidObjectId)(id) ? { guildId, _id: id } : null;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  recordIn
});
//# sourceMappingURL=recordFilter.util.js.map