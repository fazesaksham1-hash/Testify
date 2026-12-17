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
var primeInvites_event_exports = {};
__export(primeInvites_event_exports, {
  default: () => primeInvites_event_default
});
module.exports = __toCommonJS(primeInvites_event_exports);
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_event = require("../../core/event.js");
var import_inviteRepository = require("../../database/repositories/inviteRepository.js");
var import_invites = require("../../lib/invites/index.js");
var primeInvites_event_default = (0, import_event.defineEvent)({
  name: import_discord.Events.ClientReady,
  once: true,
  async run(client) {
    const ids = await (0, import_inviteRepository.inviteGuildIds)().catch((error) => {
      client.logger.warn({ err: (0, import_errors.toError)(error) }, "[INVITES] Could not read which servers track invites.");
      return [];
    });
    for (const id of ids) {
      const guild = client.guilds.cache.get(id);
      if (guild !== void 0) await (0, import_invites.primeInvites)(guild);
    }
  }
});
//# sourceMappingURL=primeInvites.event.js.map