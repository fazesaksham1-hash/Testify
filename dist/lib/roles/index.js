"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var roles_exports = {};
module.exports = __toCommonJS(roles_exports);
__reExport(roles_exports, require("./memberRoles.util"), module.exports);
__reExport(roles_exports, require("./roleMenuActions.util"), module.exports);
__reExport(roles_exports, require("./roleMenuPanel.util"), module.exports);
__reExport(roles_exports, require("./roleReach.util"), module.exports);
__reExport(roles_exports, require("./roleUses.util"), module.exports);
__reExport(roles_exports, require("./roles.constants"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./memberRoles.util"),
  ...require("./roleMenuActions.util"),
  ...require("./roleMenuPanel.util"),
  ...require("./roleReach.util"),
  ...require("./roleUses.util"),
  ...require("./roles.constants")
});
//# sourceMappingURL=index.js.map