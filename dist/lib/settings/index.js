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
var settings_exports = {};
module.exports = __toCommonJS(settings_exports);
__reExport(settings_exports, require("./autoRolePanel.util"), module.exports);
__reExport(settings_exports, require("./countingPanel.util"), module.exports);
__reExport(settings_exports, require("./featureStatus.util"), module.exports);
__reExport(settings_exports, require("./inbox.util"), module.exports);
__reExport(settings_exports, require("./prefixPanel.util"), module.exports);
__reExport(settings_exports, require("./settings.constants"), module.exports);
__reExport(settings_exports, require("./settings.types"), module.exports);
__reExport(settings_exports, require("./settingsPanel.util"), module.exports);
__reExport(settings_exports, require("./settingsReaders.util"), module.exports);
__reExport(settings_exports, require("./settingsRecord.util"), module.exports);
__reExport(settings_exports, require("./settingsScreen.util"), module.exports);
__reExport(settings_exports, require("./setupChecklist.util"), module.exports);
__reExport(settings_exports, require("./testPost.util"), module.exports);
__reExport(settings_exports, require("./verifyActions.util"), module.exports);
__reExport(settings_exports, require("./verifyPanel.util"), module.exports);
__reExport(settings_exports, require("./voiceCounters.util"), module.exports);
__reExport(settings_exports, require("./voiceStatsPanel.util"), module.exports);
__reExport(settings_exports, require("./week.util"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./autoRolePanel.util"),
  ...require("./countingPanel.util"),
  ...require("./featureStatus.util"),
  ...require("./inbox.util"),
  ...require("./prefixPanel.util"),
  ...require("./settings.constants"),
  ...require("./settings.types"),
  ...require("./settingsPanel.util"),
  ...require("./settingsReaders.util"),
  ...require("./settingsRecord.util"),
  ...require("./settingsScreen.util"),
  ...require("./setupChecklist.util"),
  ...require("./testPost.util"),
  ...require("./verifyActions.util"),
  ...require("./verifyPanel.util"),
  ...require("./voiceCounters.util"),
  ...require("./voiceStatsPanel.util"),
  ...require("./week.util")
});
//# sourceMappingURL=index.js.map