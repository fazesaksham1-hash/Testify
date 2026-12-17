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
var projectLinks_util_exports = {};
__export(projectLinks_util_exports, {
  projectLinkButtons: () => projectLinkButtons
});
module.exports = __toCommonJS(projectLinks_util_exports);
var import_instance = require("../../config/instance.js");
var import_components = require("../discord/components.util.js");
function projectLinkButtons(support = "Support server") {
  const { repository, supportServer } = (0, import_instance.instanceConfig)();
  const source = (0, import_components.linkButton)("Source code", repository);
  return supportServer === null ? [source] : [source, (0, import_components.linkButton)(support, supportServer)];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  projectLinkButtons
});
//# sourceMappingURL=projectLinks.util.js.map