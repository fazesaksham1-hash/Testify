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
var core_exports = {};
module.exports = __toCommonJS(core_exports);
__reExport(core_exports, require("./brand"), module.exports);
__reExport(core_exports, require("./button"), module.exports);
__reExport(core_exports, require("./checks"), module.exports);
__reExport(core_exports, require("./client"), module.exports);
__reExport(core_exports, require("./command"), module.exports);
__reExport(core_exports, require("./commandLocales"), module.exports);
__reExport(core_exports, require("./contextMenu"), module.exports);
__reExport(core_exports, require("./errors"), module.exports);
__reExport(core_exports, require("./event"), module.exports);
__reExport(core_exports, require("./language"), module.exports);
__reExport(core_exports, require("./loader"), module.exports);
__reExport(core_exports, require("./logger"), module.exports);
__reExport(core_exports, require("./logRing"), module.exports);
__reExport(core_exports, require("./message"), module.exports);
__reExport(core_exports, require("./paths"), module.exports);
__reExport(core_exports, require("./prefix"), module.exports);
__reExport(core_exports, require("./resilience"), module.exports);
__reExport(core_exports, require("./shutdown"), module.exports);
__reExport(core_exports, require("./terminal"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./brand"),
  ...require("./button"),
  ...require("./checks"),
  ...require("./client"),
  ...require("./command"),
  ...require("./commandLocales"),
  ...require("./contextMenu"),
  ...require("./errors"),
  ...require("./event"),
  ...require("./language"),
  ...require("./loader"),
  ...require("./logger"),
  ...require("./logRing"),
  ...require("./message"),
  ...require("./paths"),
  ...require("./prefix"),
  ...require("./resilience"),
  ...require("./shutdown"),
  ...require("./terminal")
});
//# sourceMappingURL=index.js.map