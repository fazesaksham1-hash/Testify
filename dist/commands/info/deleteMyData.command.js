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
var deleteMyData_command_exports = {};
__export(deleteMyData_command_exports, {
  default: () => deleteMyData_command_default
});
module.exports = __toCommonJS(deleteMyData_command_exports);
var import_constants = require("../../config/constants.js");
var import_command = require("../../core/command.js");
var import_account = require("../../lib/account/index.js");
var import_discord = require("../../lib/discord/index.js");
var deleteMyData_command_default = (0, import_command.defineCommand)({
  name: "delete-my-data",
  description: "Deletes everything the bot keeps about you, in every server. It can't be undone.",
  category: "info",
  aliases: ["deletemydata"],
  private: true,
  cooldown: 10 * import_constants.SECOND_MS,
  async run(interaction) {
    const panel = (0, import_account.erasePanel)(interaction.user.id);
    if (interaction.replyBriefly === void 0) {
      await (0, import_discord.reply)(interaction, panel);
      return;
    }
    const sent = await interaction.user.send(panel).then(
      () => true,
      () => false
    );
    await interaction.replyBriefly(
      sent ? (0, import_discord.successEmbed)("I've sent you a direct message. Carry on there, where only you can see it.") : (0, import_discord.errorEmbed)(
        "Your direct messages are closed, so run `/delete-my-data` instead. Only you will see its answer."
      )
    );
  }
});
//# sourceMappingURL=deleteMyData.command.js.map