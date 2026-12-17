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
var memberCount_exports = {};
__export(memberCount_exports, {
  memberCount: () => memberCount
});
module.exports = __toCommonJS(memberCount_exports);
var import_hono = require("hono");
var import_context = require("../context.js");
var import_session = require("../middleware/session.js");
var import_info = require("../../lib/info/index.js");
const memberCount = new import_hono.Hono();
memberCount.use("*", import_session.requireGuild);
const FRESH_FOR_MS = 6e4;
const recent = /* @__PURE__ */ new Map();
memberCount.get("/", async (context) => {
  const guild = (0, import_context.guildOf)(context);
  const now = Date.now();
  const cached = recent.get(guild.id);
  if (cached !== void 0 && now - cached.at < FRESH_FOR_MS) return context.json(cached.counts);
  const counts = await (0, import_info.readMemberCounts)(guild, now);
  recent.set(guild.id, { at: now, counts });
  return context.json(counts);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  memberCount
});
//# sourceMappingURL=memberCount.js.map