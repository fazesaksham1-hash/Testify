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
var support_exports = {};
module.exports = __toCommonJS(support_exports);
__reExport(support_exports, require("./support.constants"), module.exports);
__reExport(support_exports, require("./support.types"), module.exports);
__reExport(support_exports, require("./supportArticles.util"), module.exports);
__reExport(support_exports, require("./supportDesk.util"), module.exports);
__reExport(support_exports, require("./supportFacts.util"), module.exports);
__reExport(support_exports, require("./supportGuard.util"), module.exports);
__reExport(support_exports, require("./supportModel.util"), module.exports);
__reExport(support_exports, require("./supportScreen.util"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./support.constants"),
  ...require("./support.types"),
  ...require("./supportArticles.util"),
  ...require("./supportDesk.util"),
  ...require("./supportFacts.util"),
  ...require("./supportGuard.util"),
  ...require("./supportModel.util"),
  ...require("./supportScreen.util")
});
//# sourceMappingURL=index.js.map