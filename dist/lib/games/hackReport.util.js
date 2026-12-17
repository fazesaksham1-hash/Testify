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
var hackReport_util_exports = {};
__export(hackReport_util_exports, {
  HACK_STAGES: () => HACK_STAGES,
  hackData: () => hackData,
  hackFields: () => hackFields,
  hackProgress: () => hackProgress
});
module.exports = __toCommonJS(hackReport_util_exports);
var import_node_crypto = require("node:crypto");
var import_node_fs = require("node:fs");
var import_zod = require("zod");
var import_paths = require("../../core/paths.js");
const hackDataSchema = import_zod.z.object({
  passwords: import_zod.z.array(import_zod.z.string().min(1)).min(1),
  ipAddresses: import_zod.z.array(import_zod.z.string().min(1)).min(1),
  wifi: import_zod.z.array(import_zod.z.object({ name: import_zod.z.string().min(1), password: import_zod.z.string().min(1) })).min(1),
  addresses: import_zod.z.array(import_zod.z.string().min(1)).min(1),
  birthdays: import_zod.z.array(import_zod.z.string().min(1)).min(1),
  cards: import_zod.z.array(import_zod.z.object({ number: import_zod.z.string().min(1), expiry: import_zod.z.string().min(1), cvv: import_zod.z.string().min(1) })).min(1),
  searches: import_zod.z.array(import_zod.z.string().min(1)).min(1)
});
let cached;
function hackData() {
  cached ??= hackDataSchema.parse(JSON.parse((0, import_node_fs.readFileSync)((0, import_paths.dataPath)("hackUsers.json"), "utf8")));
  return cached;
}
const HACK_STAGES = [
  "\u{1F4BB} Getting the process ready\u2026",
  "\u{1F4E6} Installing the payload on their devices\u2026",
  "\u{1F511} Recovering device passwords\u2026",
  "\u{1F4E1} Breaking into their Wi-Fi\u2026",
  "\u{1F4B3} Locating their mum\u2019s credit card\u2026",
  "\u{1F50D} Reading their search history\u2026",
  "\u2601\uFE0F Uploading everything to the cloud\u2026"
];
function pick(values, roll) {
  return values[roll(values.length)];
}
function hackFields(username, data, roll = import_node_crypto.randomInt) {
  const wifi = pick(data.wifi, roll);
  const card = pick(data.cards, roll);
  return [
    { name: "Password", value: `\`${pick(data.passwords, roll).replaceAll("{name}", username)}\``, inline: true },
    { name: "IP address", value: `\`${pick(data.ipAddresses, roll)}\``, inline: true },
    { name: "Email", value: `\`${username}${String(10 + roll(90))}@example.com\``, inline: true },
    { name: "Wi-Fi", value: `\`${wifi.name}\` \xB7 password \`${wifi.password}\`` },
    { name: "Home address", value: pick(data.addresses, roll) },
    { name: "Date of birth", value: pick(data.birthdays, roll), inline: true },
    { name: "Card", value: `\`${card.number}\` \xB7 expires ${card.expiry} \xB7 CVV ${card.cvv}` },
    { name: "Last search", value: `\u201C${pick(data.searches, roll)}\u201D` }
  ];
}
function hackProgress(step, total, width = 12) {
  const ratio = total <= 0 ? 1 : Math.min(1, Math.max(0, step / total));
  const filled = Math.round(ratio * width);
  return `\`[${"\u2588".repeat(filled)}${"\u2591".repeat(width - filled)}]\` ${String(Math.round(ratio * 100))}%`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HACK_STAGES,
  hackData,
  hackFields,
  hackProgress
});
//# sourceMappingURL=hackReport.util.js.map