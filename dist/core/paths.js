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
var paths_exports = {};
__export(paths_exports, {
  assetPath: () => assetPath,
  dataPath: () => dataPath,
  repoRoot: () => repoRoot
});
module.exports = __toCommonJS(paths_exports);
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
const BESIDE_BUILD = (0, import_node_path.resolve)(__dirname, "..", "assets");
const ASSETS = (0, import_node_fs.existsSync)(BESIDE_BUILD) ? BESIDE_BUILD : (0, import_node_path.resolve)(__dirname, "..", "..", "assets");
function assetPath(...segments) {
  return (0, import_node_path.resolve)(ASSETS, ...segments);
}
function repoRoot(from = __dirname) {
  let directory = from;
  for (let depth = 0; depth < 6; depth += 1) {
    if ((0, import_node_fs.existsSync)((0, import_node_path.resolve)(directory, "package.json"))) return directory;
    directory = (0, import_node_path.resolve)(directory, "..");
  }
  return from;
}
function dataPath(...segments) {
  return assetPath("data", ...segments);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  assetPath,
  dataPath,
  repoRoot
});
//# sourceMappingURL=paths.js.map