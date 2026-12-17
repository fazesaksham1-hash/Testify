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
var passiveIncome_util_exports = {};
__export(passiveIncome_util_exports, {
  payPassiveIncome: () => payPassiveIncome
});
module.exports = __toCommonJS(passiveIncome_util_exports);
var import_economyRepository = require("../database/repositories/economyRepository.js");
var import_economy = require("../lib/economy/index.js");
async function payPassiveIncome(client) {
  let paid = 0;
  let total = 0;
  for await (const account of (0, import_economyRepository.incomeEarners)()) {
    const houseId = account.house?.houseId;
    let income = houseId === void 0 ? 0 : (0, import_economy.findHouse)(houseId)?.income ?? 0;
    for (const business of account.businesses ?? []) income += (0, import_economy.findBusiness)(business.businessId)?.income ?? 0;
    if (income <= 0) continue;
    await (0, import_economyRepository.creditBank)(account.guildId, account.userId, income);
    paid += 1;
    total += income;
  }
  if (paid > 0) client.logger.debug({ accounts: paid, total }, "[INCOME] Paid passive income.");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  payPassiveIncome
});
//# sourceMappingURL=passiveIncome.util.js.map