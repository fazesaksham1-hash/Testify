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
var access_exports = {};
__export(access_exports, {
  accessOpens: () => accessOpens
});
module.exports = __toCommonJS(access_exports);
const under = (...names) => new RegExp(`^/(?:${names.join("|")})(?:/(?!\\.\\.?(?:/|$))[^/]+)*$`);
const AREA_ROUTES = {
  members: [{ path: under("members") }],
  channels: [{ methods: ["GET"], path: under("places") }],
  roles: [{ methods: ["GET"], path: under("role-uses") }],
  settings: [{ path: under("settings", "verification") }],
  commands: [{ path: under("commands") }],
  welcome: [{ path: under("welcome", "goodbye") }],
  birthdays: [{ path: under("birthdays") }],
  levelling: [{ path: under("levelling", "tuning") }],
  "role-menus": [{ path: under("role-menus") }],
  ideas: [{ path: under("ideas") }],
  starboard: [{ path: under("starboard") }],
  "temp-voice": [{ path: under("temp-voice") }],
  announcements: [{ path: under("announcements") }],
  "scheduled-messages": [{ path: under("scheduled-messages") }],
  sticky: [{ path: under("sticky") }],
  "auto-responders": [{ path: under("auto-responders") }],
  automod: [{ path: under("automod") }],
  "raid-protection": [{ path: under("raid-protection") }],
  // Warning somebody starts by finding them, which is the member search.
  warnings: [{ path: under("warnings") }, { methods: ["GET"], path: /^\/members\/search$/ }],
  cases: [{ path: under("cases") }],
  bans: [{ path: under("bans") }],
  appeals: [{ path: under("appeals") }],
  modmail: [{ path: under("modmail") }],
  "channel-tools": [{ path: under("channel-tools") }],
  tickets: [{ path: under("tickets") }],
  "audit-log": [{ path: under("audit-log") }],
  changes: [{ methods: ["GET"], path: under("changes", "audit") }],
  insights: [{ methods: ["GET"], path: under("insights") }],
  invites: [{ path: under("invites") }],
  "member-count": [{ path: under("member-count") }],
  "bot-stats": [{ path: under("bot-stats") }],
  economy: [{ path: under("tuning", "shop-roles") }],
  treasure: [{ path: under("treasure") }],
  lottery: [{ path: under("lottery") }],
  casino: [{ path: under("casino") }],
  music: [{ path: under("music") }],
  giveaways: [{ path: under("giveaways") }]
};
const SHARED = [
  { methods: ["GET"], path: /^\/(?:overview|channels|roles)$/ },
  // Send me a test only ever messages the person asking; the route checks the kind against their screens.
  { methods: ["POST"], path: /^\/test-post$/ }
];
function accessOpens(areas, method, path, guildId) {
  const at = path.indexOf(`/guilds/${guildId}/`);
  if (at === -1) return false;
  const rest = path.slice(at + `/guilds/${guildId}`.length);
  const given = areas.flatMap((area) => Object.hasOwn(AREA_ROUTES, area) ? AREA_ROUTES[area] : []);
  return [...SHARED, ...given].some((route) => (route.methods ?? [method]).includes(method) && route.path.test(rest));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  accessOpens
});
//# sourceMappingURL=access.js.map