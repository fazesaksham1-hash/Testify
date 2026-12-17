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
var activity_event_exports = {};
__export(activity_event_exports, {
  default: () => activity_event_default
});
module.exports = __toCommonJS(activity_event_exports);
var import_message = require("../../core/message.js");
var import_info = require("../../lib/info/index.js");
var activity_event_default = (0, import_message.defineMessageHandler)({
  name: "activity",
  // First, because a prefix command stops the handlers after it and is still somebody talking.
  order: 0,
  run(message) {
    if (message.guildId === null) return Promise.resolve();
    import_info.activity.count({ guildId: message.guildId, channelId: message.channelId, userId: message.author.id });
    return Promise.resolve();
  }
});
//# sourceMappingURL=activity.event.js.map