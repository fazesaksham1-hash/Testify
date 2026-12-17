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
var musicScratchSweep_util_exports = {};
__export(musicScratchSweep_util_exports, {
  sweepMusicScratch: () => sweepMusicScratch
});
module.exports = __toCommonJS(musicScratchSweep_util_exports);
var import_music = require("../lib/music/index.js");
async function sweepMusicScratch(client) {
  const removed = await (0, import_music.sweepScratchFolders)();
  if (removed > 0) client.logger.debug({ removed }, "[MUSIC] Removed download folders an earlier run left behind.");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  sweepMusicScratch
});
//# sourceMappingURL=musicScratchSweep.util.js.map