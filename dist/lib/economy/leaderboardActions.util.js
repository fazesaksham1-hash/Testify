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
var leaderboardActions_util_exports = {};
__export(leaderboardActions_util_exports, {
  BOARD_SIZE: () => BOARD_SIZE,
  boardControls: () => boardControls,
  boardDescription: () => boardDescription,
  boardMessage: () => boardMessage,
  boardSubtitle: () => boardSubtitle
});
module.exports = __toCommonJS(leaderboardActions_util_exports);
var import_discord = require("discord.js");
var import_theme = require("../../config/theme.js");
var import_button = require("../../core/button.js");
var import_boardCard = require("../canvas/boardCard.util.js");
var import_components = require("../discord/components.util.js");
var import_boards = require("./boards.util.js");
var import_economy = require("./economy.constants.js");
var import_format = require("../format/format.util.js");
var import_shared = require("@testify/shared");
const BOARD_SIZE = 10;
function boardTitle(state) {
  if (state.kind === "levels") return "Top levels";
  return state.sort === "total" ? "Richest members" : import_shared.MONEY_SORT_LABELS[state.sort].heading;
}
function boardSubtitle(state, guildName) {
  if (state.kind === "levels") return `${guildName} \xB7 Ranked by level`;
  const where = state.scope === "global" ? "Every server" : guildName;
  return `${where} \xB7 Ranked by ${state.sort === "total" ? "wallet and bank together" : state.sort}`;
}
function emptyMessage(kind, scope = "server") {
  if (kind === "levels") return "Nobody has earned any XP here yet.";
  return scope === "global" ? "Nobody has an account anywhere yet." : "Nobody has an account here yet.";
}
function unrankedMessage(kind) {
  return kind === "levels" ? "You are not on this board yet. Chat here to earn XP." : "You are not on this board yet. Open an account with /economy create.";
}
function footerText(kind, scope, total) {
  if (kind === "levels") return `${(0, import_format.formatNumber)(total)} ${total === 1 ? "member" : "members"} ranked`;
  if (scope === "global")
    return `${(0, import_format.formatNumber)(total)} ${total === 1 ? "person" : "people"} ranked across every server`;
  return `${(0, import_format.formatNumber)(total)} ${total === 1 ? "account" : "accounts"} ranked`;
}
function describe(kind, entry, sort) {
  if (kind === "levels") {
    return { primary: `Level ${(0, import_format.formatNumber)(entry.primary)}`, secondary: `${(0, import_format.formatNumber)(entry.secondary)} XP` };
  }
  return {
    primary: (0, import_format.formatNumber)(entry.primary),
    secondary: `${(0, import_format.formatNumber)(entry.secondary)} ${sort === "bank" ? "in wallet" : "banked"}`
  };
}
const SCOPE_BUTTONS = {
  server: { label: "This server", emoji: "\u{1F3E0}" },
  global: { label: "Every server", emoji: "\u{1F30D}" }
};
const SORT_BUTTONS = {
  total: { label: "Total", emoji: import_theme.theme.emoji.coin },
  wallet: { label: "Wallet", emoji: import_theme.theme.emoji.wallet },
  bank: { label: "Bank", emoji: import_theme.theme.emoji.bank }
};
function boardControls(state, userId) {
  if (state.kind === "levels") return [];
  const choice = (action, sort, scope, current, look) => (0, import_components.button)({
    id: (0, import_button.customId)(import_economy.LEADERBOARD_ID, action, sort, scope, userId),
    label: look.label,
    emoji: look.emoji,
    // The board already showing is marked by being the one that cannot be pressed.
    style: current ? import_discord.ButtonStyle.Primary : import_discord.ButtonStyle.Secondary,
    disabled: current
  });
  return [
    (0, import_components.row)(
      ...import_shared.BOARD_SCOPES.map((scope) => choice("scope", state.sort, scope, scope === state.scope, SCOPE_BUTTONS[scope]))
    ),
    (0, import_components.row)(...import_shared.MONEY_SORTS.map((sort) => choice("sort", sort, state.scope, sort === state.sort, SORT_BUTTONS[sort])))
  ];
}
function boardDescription(state, guildName, rank, total) {
  const where = rank === null ? "You are not on it yet." : `You are ${(0, import_format.ordinal)(rank)} of ${(0, import_format.formatNumber)(total)}.`;
  return `${boardTitle(state)}, ${boardSubtitle(state, guildName)}. ${where}`;
}
async function boardMessage(guild, state, viewerId, guildIds) {
  const view = state.kind === "economy" ? { sort: state.sort, scope: state.scope, guildIds } : import_boards.SERVER_TOTALS;
  const scope = view.scope;
  const [{ entries, total }, standing] = await Promise.all([
    (0, import_boards.boardEntries)(guild.id, state.kind, { limit: BOARD_SIZE, skip: 0 }, view),
    (0, import_boards.standingOnBoard)(guild.id, state.kind, viewerId, view)
  ]);
  const decorated = await (0, import_boards.decorateRows)(guild, entries, 1, scope);
  const rows = decorated.map((person, index) => ({
    rank: person.rank,
    displayName: person.displayName,
    avatarUrl: person.avatarUrl ?? "",
    ...describe(state.kind, entries[index], state.sort),
    you: person.userId === viewerId
  }));
  const onBoard = rows.some((entry) => entry.you === true);
  let viewer = null;
  if (standing !== null && !onBoard) {
    const [person] = await (0, import_boards.decorateRows)(guild, [standing.entry], standing.rank, scope);
    if (person !== void 0) {
      viewer = {
        rank: standing.rank,
        displayName: person.displayName,
        avatarUrl: person.avatarUrl ?? "",
        ...describe(state.kind, standing.entry, state.sort),
        you: true
      };
    }
  }
  const image = await (0, import_boardCard.renderBoardImage)({
    theme: state.kind === "levels" ? "levels" : "money",
    title: boardTitle(state),
    subtitle: boardSubtitle(state, guild.name),
    rows,
    viewer,
    // An empty board already says nobody is on it, so it does not say it twice.
    unranked: standing === null && rows.length > 0 ? unrankedMessage(state.kind) : null,
    empty: emptyMessage(state.kind, scope),
    footer: footerText(state.kind, scope, total)
  });
  image.setDescription(boardDescription(state, guild.name, standing?.rank ?? null, total));
  return { files: [image], components: boardControls(state, viewerId) };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BOARD_SIZE,
  boardControls,
  boardDescription,
  boardMessage,
  boardSubtitle
});
//# sourceMappingURL=leaderboardActions.util.js.map