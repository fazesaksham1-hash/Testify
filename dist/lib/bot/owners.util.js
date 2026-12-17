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
var owners_util_exports = {};
__export(owners_util_exports, {
  ownerContacts: () => ownerContacts
});
module.exports = __toCommonJS(owners_util_exports);
async function ownerContacts(client) {
  const found = await Promise.all(
    client.env.DISCORD_OWNER_IDS.map(async (id) => {
      try {
        const user = await client.users.fetch(id);
        return { id, name: user.username };
      } catch {
        return null;
      }
    })
  );
  return found.filter((owner) => owner !== null);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ownerContacts
});
//# sourceMappingURL=owners.util.js.map