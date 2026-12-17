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
var bot_exports = {};
module.exports = __toCommonJS(bot_exports);
__reExport(bot_exports, require("./analyticsChoice.util"), module.exports);
__reExport(bot_exports, require("./banner.util"), module.exports);
__reExport(bot_exports, require("./botControl.util"), module.exports);
__reExport(bot_exports, require("./botIdentity.util"), module.exports);
__reExport(bot_exports, require("./commandCatalogue.util"), module.exports);
__reExport(bot_exports, require("./commandLog.util"), module.exports);
__reExport(bot_exports, require("./commandRunner.util"), module.exports);
__reExport(bot_exports, require("./dashboard.util"), module.exports);
__reExport(bot_exports, require("./dmLog.util"), module.exports);
__reExport(bot_exports, require("./errorTriage.util"), module.exports);
__reExport(bot_exports, require("./guildLifecycle.util"), module.exports);
__reExport(bot_exports, require("./healthProbe.util"), module.exports);
__reExport(bot_exports, require("./inviterGreeting.util"), module.exports);
__reExport(bot_exports, require("./logArchive.util"), module.exports);
__reExport(bot_exports, require("./logChannel.util"), module.exports);
__reExport(bot_exports, require("./liveFeed.util"), module.exports);
__reExport(bot_exports, require("./logFields.util"), module.exports);
__reExport(bot_exports, require("./mongoCollector.util"), module.exports);
__reExport(bot_exports, require("./ownerAudit.util"), module.exports);
__reExport(bot_exports, require("./owners.util"), module.exports);
__reExport(bot_exports, require("./performance.util"), module.exports);
__reExport(bot_exports, require("./projectLinks.util"), module.exports);
__reExport(bot_exports, require("./runLog.util"), module.exports);
__reExport(bot_exports, require("./runtime.util"), module.exports);
__reExport(bot_exports, require("./shardlens.util"), module.exports);
__reExport(bot_exports, require("./shardlensAnswers.util"), module.exports);
__reExport(bot_exports, require("./shardlensReader.util"), module.exports);
__reExport(bot_exports, require("./startup.util"), module.exports);
__reExport(bot_exports, require("./startupFailure.util"), module.exports);
__reExport(bot_exports, require("./status.util"), module.exports);
__reExport(bot_exports, require("./usageReport.util"), module.exports);
__reExport(bot_exports, require("./usageSections.util"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./analyticsChoice.util"),
  ...require("./banner.util"),
  ...require("./botControl.util"),
  ...require("./botIdentity.util"),
  ...require("./commandCatalogue.util"),
  ...require("./commandLog.util"),
  ...require("./commandRunner.util"),
  ...require("./dashboard.util"),
  ...require("./dmLog.util"),
  ...require("./errorTriage.util"),
  ...require("./guildLifecycle.util"),
  ...require("./healthProbe.util"),
  ...require("./inviterGreeting.util"),
  ...require("./logArchive.util"),
  ...require("./logChannel.util"),
  ...require("./liveFeed.util"),
  ...require("./logFields.util"),
  ...require("./mongoCollector.util"),
  ...require("./ownerAudit.util"),
  ...require("./owners.util"),
  ...require("./performance.util"),
  ...require("./projectLinks.util"),
  ...require("./runLog.util"),
  ...require("./runtime.util"),
  ...require("./shardlens.util"),
  ...require("./shardlensAnswers.util"),
  ...require("./shardlensReader.util"),
  ...require("./startup.util"),
  ...require("./startupFailure.util"),
  ...require("./status.util"),
  ...require("./usageReport.util"),
  ...require("./usageSections.util")
});
//# sourceMappingURL=index.js.map