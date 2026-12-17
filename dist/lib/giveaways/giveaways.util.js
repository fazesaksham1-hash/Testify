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
var giveaways_util_exports = {};
__export(giveaways_util_exports, {
  forgetInGiveaways: () => forgetInGiveaways,
  giveaways: () => giveaways
});
module.exports = __toCommonJS(giveaways_util_exports);
var import_discord_giveaways = require("discord-giveaways");
var import_giveaway = require("../../database/models/giveaway.schema.js");
class MongoGiveawaysManager extends import_discord_giveaways.GiveawaysManager {
  // The bundled `.d.ts` types this as `Giveaway` instances, but it returns stored data, as the package's JSDoc says.
  async getAllGiveaways() {
    return await import_giveaway.Giveaway.find().lean().exec();
  }
  async saveGiveaway(_messageId, data) {
    await import_giveaway.Giveaway.create(data);
    return true;
  }
  async editGiveaway(messageId, data) {
    await import_giveaway.Giveaway.updateOne({ messageId }, data).exec();
    return true;
  }
  async deleteGiveaway(messageId) {
    await import_giveaway.Giveaway.deleteOne({ messageId }).exec();
    return true;
  }
}
let manager;
function giveaways(client) {
  manager ??= new MongoGiveawaysManager(client, {
    default: { botsCanWin: false, embedColor: "#5865f2", embedColorEnd: "#2f3136", reaction: "\u{1F389}" }
  });
  return manager;
}
function forgetInGiveaways(userId, replacement) {
  const mention = `<@${userId}>`;
  for (const giveaway of manager?.giveaways ?? []) {
    if (giveaway.options.hostedBy === mention) {
      delete giveaway.options.hostedBy;
      delete giveaway.hostedBy;
    }
    giveaway.winnerIds = giveaway.winnerIds.map((id) => id === userId ? replacement : id);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  forgetInGiveaways,
  giveaways
});
//# sourceMappingURL=giveaways.util.js.map