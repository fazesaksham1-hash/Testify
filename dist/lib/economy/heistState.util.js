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
var heistState_util_exports = {};
__export(heistState_util_exports, {
  activeHeists: () => activeHeists
});
module.exports = __toCommonJS(heistState_util_exports);
const games = /* @__PURE__ */ new Map();
function activeHeists() {
  return games;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activeHeists
});
//# sourceMappingURL=heistState.util.js.map