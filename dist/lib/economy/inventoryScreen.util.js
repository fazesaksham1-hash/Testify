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
var inventoryScreen_util_exports = {};
__export(inventoryScreen_util_exports, {
  heldItems: () => heldItems,
  inventoryScreen: () => inventoryScreen
});
module.exports = __toCommonJS(inventoryScreen_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_economy2 = require("./economy.constants.js");
var import_shop = require("./shop.util.js");
var import_format = require("../format/format.util.js");
const INVENTORY_PAGE = 5;
function heldItems(account) {
  return account.inventory.filter((item) => item.quantity > 0).map((item) => ({ itemId: item.itemId, name: item.name, emoji: item.emoji, quantity: item.quantity }));
}
function inventoryScreen(account, username, ownerId, page = 0, note, own = true) {
  const items = heldItems(account);
  const pages = Math.max(1, Math.ceil(items.length / INVENTORY_PAGE));
  const current = Math.min(Math.max(0, page), pages - 1);
  const shown = items.slice(current * INVENTORY_PAGE, current * INVENTORY_PAGE + INVENTORY_PAGE);
  const parts = [
    (0, import_containers.text)(
      `## \u{1F392} ${(0, import_format.escapeMarkdown)(username)}'s inventory
` + (items.length === 0 ? "Nothing here yet \u2014 buy something from the shop." : `${(0, import_format.formatNumber)(items.length)} kind${items.length === 1 ? "" : "s"} of item \xB7 Wallet **${(0, import_format.formatNumber)(account.wallet)}**`)
    ),
    (0, import_containers.divider)()
  ];
  if (note !== void 0) parts.push((0, import_containers.text)(`\u2705 ${note}`), (0, import_containers.divider)());
  for (const item of shown) {
    const definition = (0, import_shop.findShopItem)(item.itemId);
    const usable = definition?.usable === true;
    parts.push(
      (0, import_containers.sectionWithButton)(
        `**${item.emoji} ${item.name}** \xD7${(0, import_format.formatNumber)(item.quantity)}
${definition?.description ?? "\u200B"}${usable ? "" : "\n-# Cannot be used directly"}`,
        (0, import_components.button)({
          id: (0, import_button.customId)(import_economy2.INVENTORY_PANEL_ID, "use", item.itemId, current, ownerId),
          label: "Use",
          style: import_discord.ButtonStyle.Success,
          disabled: !usable || !own
        })
      )
    );
  }
  parts.push((0, import_containers.divider)());
  if (pages > 1) {
    parts.push(
      (0, import_containers.text)(`-# Page ${current + 1} of ${pages}`),
      (0, import_components.row)(
        (0, import_components.button)({
          id: (0, import_button.customId)(import_economy2.INVENTORY_PANEL_ID, "page", String(current - 1), ownerId),
          label: "Previous",
          disabled: current <= 0
        }),
        (0, import_components.button)({
          id: (0, import_button.customId)(import_economy2.INVENTORY_PANEL_ID, "page", String(current + 1), ownerId),
          label: "Next",
          disabled: current >= pages - 1
        })
      )
    );
  }
  if (own) {
    parts.push(
      (0, import_components.row)(
        (0, import_components.button)({ id: (0, import_button.customId)(import_economy2.INVENTORY_PANEL_ID, "shop", ownerId), label: "Shop", emoji: "\u{1F6D2}" }),
        (0, import_components.button)({ id: (0, import_button.customId)(import_economy2.INVENTORY_PANEL_ID, "bal", ownerId), label: "Balance", emoji: "\u{1F4B0}" })
      )
    );
  }
  return (0, import_containers.containerMessage)((0, import_containers.container)({ category: "economy", parts }));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  heldItems,
  inventoryScreen
});
//# sourceMappingURL=inventoryScreen.util.js.map