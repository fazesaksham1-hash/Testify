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
var activity_util_exports = {};
__export(activity_util_exports, {
  ActivityCounter: () => ActivityCounter,
  activity: () => activity
});
module.exports = __toCommonJS(activity_util_exports);
var import_insightsRepository = require("../../database/repositories/insightsRepository.js");
class ActivityCounter {
  #servers = /* @__PURE__ */ new Map();
  #channels = /* @__PURE__ */ new Map();
  #members = /* @__PURE__ */ new Map();
  count(message, at = /* @__PURE__ */ new Date()) {
    const { guildId, channelId, userId } = message;
    const day = (0, import_insightsRepository.dayKey)(at);
    const hour = String(at.getUTCHours());
    const serverKey = `${guildId}:${day}`;
    const server = this.#servers.get(serverKey) ?? { guildId, day, messages: 0, hours: {} };
    server.messages += 1;
    server.hours[hour] = (server.hours[hour] ?? 0) + 1;
    this.#servers.set(serverKey, server);
    const channelKey = `${guildId}:${day}:${channelId}`;
    this.#channels.set(channelKey, {
      guildId,
      day,
      channelId,
      messages: (this.#channels.get(channelKey)?.messages ?? 0) + 1
    });
    const memberKey = `${guildId}:${day}:${userId}`;
    this.#members.set(memberKey, {
      guildId,
      day,
      userId,
      messages: (this.#members.get(memberKey)?.messages ?? 0) + 1
    });
  }
  /** Hands over everything counted so far and starts again from zero. */
  drain() {
    const batch = {
      servers: [...this.#servers.values()],
      channels: [...this.#channels.values()],
      members: [...this.#members.values()]
    };
    this.#servers = /* @__PURE__ */ new Map();
    this.#channels = /* @__PURE__ */ new Map();
    this.#members = /* @__PURE__ */ new Map();
    return batch;
  }
  /** Drops one person's counts not yet written, for somebody who has just deleted their data. */
  forget(userId) {
    for (const [key, member] of this.#members) if (member.userId === userId) this.#members.delete(key);
  }
  /** Puts a batch that failed to save back, so a database blip delays the counts rather than losing them. */
  restore(batch) {
    for (const server of batch.servers) {
      const current = this.#servers.get(`${server.guildId}:${server.day}`);
      const hours = { ...server.hours };
      for (const [hour, count] of Object.entries(current?.hours ?? {})) hours[hour] = (hours[hour] ?? 0) + count;
      this.#servers.set(`${server.guildId}:${server.day}`, {
        ...server,
        messages: server.messages + (current?.messages ?? 0),
        hours
      });
    }
    for (const channel of batch.channels) {
      const key = `${channel.guildId}:${channel.day}:${channel.channelId}`;
      this.#channels.set(key, { ...channel, messages: channel.messages + (this.#channels.get(key)?.messages ?? 0) });
    }
    for (const member of batch.members) {
      const key = `${member.guildId}:${member.day}:${member.userId}`;
      this.#members.set(key, { ...member, messages: member.messages + (this.#members.get(key)?.messages ?? 0) });
    }
  }
}
const activity = new ActivityCounter();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ActivityCounter,
  activity
});
//# sourceMappingURL=activity.util.js.map