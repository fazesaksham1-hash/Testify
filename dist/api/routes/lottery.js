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
var lottery_exports = {};
__export(lottery_exports, {
  lottery: () => lottery
});
module.exports = __toCommonJS(lottery_exports);
var import_hono = require("hono");
var import_audit = require("../audit.js");
var import_context = require("../context.js");
var import_errors = require("../errors.js");
var import_session = require("../middleware/session.js");
var import_validate = require("../validate.js");
var import_lotteryRepository = require("../../database/repositories/lotteryRepository.js");
var import_economy = require("../../lib/economy/index.js");
var import_shared = require("@testify/shared");
const lottery = new import_hono.Hono();
lottery.use("*", import_session.requireGuild);
lottery.get("/", async (context) => context.json(await (0, import_economy.readLottery)((0, import_context.guildIdOf)(context))));
lottery.patch("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  const body = await (0, import_validate.parseBody)(context, import_shared.lotteryPatch);
  const before = await (0, import_economy.readLottery)(guildId);
  const result = await (0, import_economy.applyLottery)(guildId, body, context.get("session")?.userId ?? "");
  if ("problem" in result) throw (0, import_errors.badRequest)(result.problem);
  await (0, import_audit.auditSettings)(context, { action: "lottery.update", summary: summaryOf(body), before, after: result.settings });
  return context.json(result.settings);
});
lottery.delete("/", async (context) => {
  const guildId = (0, import_context.guildIdOf)(context);
  if (!await (0, import_lotteryRepository.deleteLottery)(guildId)) throw (0, import_errors.notFound)("lottery_not_found", "No lottery is running here.");
  await (0, import_audit.auditChange)(context, { action: "lottery.delete", summary: "Ended the lottery and cleared the pot" });
  return context.json((0, import_economy.normaliseLottery)(null));
});
function summaryOf(patch) {
  if ("frozen" in patch) return patch.frozen === true ? "Froze the lottery" : "Unfroze the lottery";
  return `Changed the lottery ${Object.keys(patch).join(", ")}`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  lottery
});
//# sourceMappingURL=lottery.js.map