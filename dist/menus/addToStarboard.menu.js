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
var addToStarboard_menu_exports = {};
__export(addToStarboard_menu_exports, {
  default: () => addToStarboard_menu_default
});
module.exports = __toCommonJS(addToStarboard_menu_exports);
var import_discord = require("discord.js");
var import_contextMenu = require("../core/contextMenu.js");
var import_discord2 = require("../lib/discord/index.js");
var import_starboard = require("../lib/starboard/index.js");
var addToStarboard_menu_default = (0, import_contextMenu.defineContextMenu)({
  name: "Add to starboard",
  description: "Puts a message on the starboard however many stars it has.",
  type: "message",
  switchedBy: import_starboard.STARBOARD_COMMAND,
  permissions: [import_discord.PermissionFlagsBits.ManageMessages],
  async run(interaction) {
    const { channelId, messageId } = await (0, import_starboard.addToStarboard)(interaction.targetMessage);
    const link = `https://discord.com/channels/${interaction.guildId}/${channelId}/${messageId}`;
    await interaction.reply({
      embeds: [(0, import_discord2.successEmbed)(`It is on the board in <#${channelId}>: ${link}`)],
      flags: import_discord.MessageFlags.Ephemeral
    });
  }
});
//# sourceMappingURL=addToStarboard.menu.js.map