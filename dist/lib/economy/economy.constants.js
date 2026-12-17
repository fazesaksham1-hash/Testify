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
var economy_constants_exports = {};
__export(economy_constants_exports, {
  BALANCE_PANEL_ID: () => BALANCE_PANEL_ID,
  BOARD_KINDS: () => BOARD_KINDS,
  HEIST_ID: () => HEIST_ID,
  INVENTORY_PANEL_ID: () => INVENTORY_PANEL_ID,
  LEADERBOARD_ID: () => LEADERBOARD_ID,
  MONEY_PANEL_ID: () => MONEY_PANEL_ID,
  PET_RARITIES: () => PET_RARITIES,
  SHOP_ID: () => SHOP_ID,
  SHOP_SECTIONS: () => SHOP_SECTIONS,
  TUNING_PANEL_ID: () => TUNING_PANEL_ID
});
module.exports = __toCommonJS(economy_constants_exports);
const BALANCE_PANEL_ID = "balance";
const MONEY_PANEL_ID = "money";
const INVENTORY_PANEL_ID = "inv";
const BOARD_KINDS = ["economy", "levels"];
const LEADERBOARD_ID = "board";
const HEIST_ID = "heist";
const SHOP_ID = "shop";
const SHOP_SECTIONS = ["items", "houses", "businesses", "jobs", "pets", "roles"];
const PET_RARITIES = ["common", "uncommon", "rare", "epic", "legendary"];
const TUNING_PANEL_ID = "tuning";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BALANCE_PANEL_ID,
  BOARD_KINDS,
  HEIST_ID,
  INVENTORY_PANEL_ID,
  LEADERBOARD_ID,
  MONEY_PANEL_ID,
  PET_RARITIES,
  SHOP_ID,
  SHOP_SECTIONS,
  TUNING_PANEL_ID
});
//# sourceMappingURL=economy.constants.js.map