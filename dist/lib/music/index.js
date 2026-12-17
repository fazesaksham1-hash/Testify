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
var music_exports = {};
module.exports = __toCommonJS(music_exports);
__reExport(music_exports, require("./music.constants"), module.exports);
__reExport(music_exports, require("./music.types"), module.exports);
__reExport(music_exports, require("./musicActions.util"), module.exports);
__reExport(music_exports, require("./musicBinaries.util"), module.exports);
__reExport(music_exports, require("./musicControls.util"), module.exports);
__reExport(music_exports, require("./musicFormat.util"), module.exports);
__reExport(music_exports, require("./musicPanel.util"), module.exports);
__reExport(music_exports, require("./musicProblem.util"), module.exports);
__reExport(music_exports, require("./musicQuery.util"), module.exports);
__reExport(music_exports, require("./musicQueue.util"), module.exports);
__reExport(music_exports, require("./musicSearch.util"), module.exports);
__reExport(music_exports, require("./musicSession.util"), module.exports);
__reExport(music_exports, require("./musicSettings.util"), module.exports);
__reExport(music_exports, require("./musicSource.util"), module.exports);
__reExport(music_exports, require("./musicSources.util"), module.exports);
__reExport(music_exports, require("./musicSystemPanel.util"), module.exports);
__reExport(music_exports, require("./musicTypeahead.util"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./music.constants"),
  ...require("./music.types"),
  ...require("./musicActions.util"),
  ...require("./musicBinaries.util"),
  ...require("./musicControls.util"),
  ...require("./musicFormat.util"),
  ...require("./musicPanel.util"),
  ...require("./musicProblem.util"),
  ...require("./musicQuery.util"),
  ...require("./musicQueue.util"),
  ...require("./musicSearch.util"),
  ...require("./musicSession.util"),
  ...require("./musicSettings.util"),
  ...require("./musicSource.util"),
  ...require("./musicSources.util"),
  ...require("./musicSystemPanel.util"),
  ...require("./musicTypeahead.util")
});
//# sourceMappingURL=index.js.map