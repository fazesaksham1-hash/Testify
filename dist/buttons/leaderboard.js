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
var leaderboard_exports = {};
__export(leaderboard_exports, {
  default: () => leaderboard_default
});
module.exports = __toCommonJS(leaderboard_exports);
var import_button = require("../core/button.js");
var import_economy = require("../lib/economy/index.js");
var import_shared = require("@testify/shared");
var leaderboard_default = (0, import_button.defineButton)({
  id: import_economy.LEADERBOARD_ID,
  ownerOnly: true,
  async run(interaction, context) {
    if (!interaction.isButton() || interaction.guild === null || context.action !== "scope" && context.action !== "sort") {
      return;
    }
    const [sort, scope] = context.args;
    const known = import_shared.MONEY_SORTS.find((candidate) => candidate === sort);
    const where = import_shared.BOARD_SCOPES.find((candidate) => candidate === scope);
    if (known === void 0 || where === void 0) return;
    await interaction.deferUpdate();
    const message = await (0, import_economy.boardMessage)(
      interaction.guild,
      { kind: "economy", sort: known, scope: where },
      interaction.user.id,
      [...context.client.guilds.cache.keys()]
    );
    await interaction.editReply({ ...message, attachments: [] });
  }
});
//# sourceMappingURL=leaderboard.js.map