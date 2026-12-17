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
var musicTypeahead_util_exports = {};
__export(musicTypeahead_util_exports, {
  TrackTypeahead: () => TrackTypeahead
});
module.exports = __toCommonJS(musicTypeahead_util_exports);
var import_errors = require("../../core/errors.js");
var import_music = require("./music.constants.js");
var import_musicActions = require("./musicActions.util.js");
var import_musicQuery = require("./musicQuery.util.js");
var import_musicSearch = require("./musicSearch.util.js");
var import_musicSource = require("./musicSource.util.js");
var import_musicSources = require("./musicSources.util.js");
function searchTargets(query, sources) {
  return (0, import_musicSources.fallsBackToSoundCloud)(query, sources) ? ["youtube", "soundcloud"] : [query.source];
}
async function searchAll(query, targets, requestedBy, binaries) {
  const answers = await Promise.allSettled(
    targets.map((source) => (0, import_musicSource.resolveTracks)({ ...query, source }, requestedBy, binaries, { flat: true }))
  );
  const lists = answers.map((answer) => answer.status === "fulfilled" ? answer.value.slice(0, import_music.SEARCH_RESULTS) : []);
  const refused = answers.find((answer) => answer.status === "rejected");
  if (refused !== void 0 && lists.every((list) => list.length === 0)) throw refused.reason;
  return (0, import_musicSearch.choicesFor)((0, import_musicSearch.interleave)(lists), { labelled: targets.length > 1 });
}
class TrackTypeahead {
  #suggesters = /* @__PURE__ */ new Map();
  #keystrokes = new import_musicSearch.Keystrokes();
  /** What `/play` would play for this text and where it would search, or null for anything it would refuse. */
  async queryFor(typed) {
    const sources = await (0, import_musicSources.readMusicSources)();
    try {
      const query = (0, import_musicSources.withinSources)((0, import_musicActions.requestedQuery)(typed), sources);
      return { query, targets: searchTargets(query, sources) };
    } catch (error) {
      if (error instanceof import_errors.UserFacingError) return null;
      throw error;
    }
  }
  async answer(interaction, client) {
    const receivedAt = Date.now();
    const age = () => (0, import_musicSearch.interactionAge)(interaction.createdTimestamp, receivedAt);
    const typed = interaction.options.getFocused();
    if ((0, import_musicQuery.resolveQuery)(typed)?.kind !== "url" && !(0, import_musicSearch.shouldSearch)(typed)) {
      await interaction.respond([]);
      return;
    }
    const planned = await this.queryFor(typed);
    if (planned === null) {
      await interaction.respond([]);
      return;
    }
    const { query, targets } = planned;
    if (query.kind === "url") {
      await interaction.respond(typed.length > import_music.CHOICE_MAX ? [] : [{ name: "Play this link", value: typed }]);
      return;
    }
    const typist = `${interaction.guildId ?? "dm"}:${interaction.user.id}`;
    this.#keystrokes.begin(typist, interaction.id);
    try {
      const choices = await this.#suggesterFor(targets.join("+")).suggest(
        typed,
        () => searchAll(query, targets, interaction.user.id, (0, import_musicActions.musicBinaries)(client)),
        (0, import_musicSearch.searchBudget)(age())
      );
      if (!(0, import_musicSearch.stillOpen)(age()) || !this.#keystrokes.isLatest(typist, interaction.id)) return;
      await interaction.respond(choices);
    } finally {
      this.#keystrokes.end(typist, interaction.id);
    }
  }
  #suggesterFor(key) {
    const existing = this.#suggesters.get(key);
    if (existing !== void 0) return existing;
    const created = new import_musicSearch.Suggester();
    this.#suggesters.set(key, created);
    return created;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TrackTypeahead
});
//# sourceMappingURL=musicTypeahead.util.js.map