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
var context_exports = {};
__export(context_exports, {
  actorOf: () => actorOf,
  areasOf: () => areasOf,
  guildIdOf: () => guildIdOf,
  guildOf: () => guildOf,
  opensArea: () => opensArea,
  readerOf: () => readerOf,
  sessionOf: () => sessionOf
});
module.exports = __toCommonJS(context_exports);
var import_errors = require("./errors.js");
function guildOf(context) {
  const guild = context.get("guild");
  if (guild === void 0) throw (0, import_errors.notInGuild)();
  return guild;
}
function guildIdOf(context) {
  return guildOf(context).id;
}
function readerOf(context) {
  return context.get("isOwner") === true ? void 0 : context.get("member");
}
function areasOf(context) {
  return context.get("areas") ?? null;
}
function opensArea(context, area) {
  const areas = areasOf(context);
  return areas === null || areas.includes(area);
}
function sessionOf(context) {
  const session = context.get("session");
  if (session === void 0) throw (0, import_errors.unauthorised)();
  return session;
}
function actorOf(context) {
  const session = context.get("session");
  return { id: session?.userId ?? "", name: session?.username ?? "a server manager" };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  actorOf,
  areasOf,
  guildIdOf,
  guildOf,
  opensArea,
  readerOf,
  sessionOf
});
//# sourceMappingURL=context.js.map