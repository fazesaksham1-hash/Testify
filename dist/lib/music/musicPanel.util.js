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
var musicPanel_util_exports = {};
__export(musicPanel_util_exports, {
  link: () => link,
  musicBar: () => musicBar,
  musicPanel: () => musicPanel,
  progressLine: () => progressLine,
  statusLine: () => statusLine,
  trackLine: () => trackLine,
  volumeStep: () => volumeStep
});
module.exports = __toCommonJS(musicPanel_util_exports);
var import_discord = require("discord.js");
var import_button = require("../../core/button.js");
var import_components = require("../discord/components.util.js");
var import_containers = require("../discord/containers.util.js");
var import_format = require("../format/format.util.js");
var import_music = require("./music.constants.js");
var import_musicFormat = require("./musicFormat.util.js");
var import_musicQueue = require("./musicQueue.util.js");
const QUEUE_PAGE_SIZE = 5;
const TITLE_MAX = 60;
const BAR_CELLS = 24;
const SOURCE_EMOJI = {
  youtube: "\u{1F4FA}",
  soundcloud: "\u{1F50A}",
  spotify: "\u{1F7E2}",
  other: "\u{1F3A7}"
};
function link(label, url) {
  if (/[\s<>()]/.test(url)) return label;
  return `[${label.replace(/([[\]])/g, "\\$1")}](${url})`;
}
function trackLine(track) {
  const length = track.durationMs === null ? "live" : (0, import_format.formatClock)(track.durationMs);
  const author = track.author === null ? "" : ` \u2014 ${(0, import_format.truncate)(track.author, 30)}`;
  return `**${(0, import_format.truncate)(track.title, TITLE_MAX)}**${author} \`${length}\``;
}
function headlineFor(track) {
  const author = track.author === null ? "" : `
-# ${(0, import_format.truncate)(track.author, 60)}`;
  return `${SOURCE_EMOJI[track.source]} ${link(`**${(0, import_format.truncate)(track.title, TITLE_MAX)}**`, track.url)}${author}`;
}
function musicBar(playedMs, durationMs, cells = BAR_CELLS) {
  const ratio = durationMs <= 0 ? 0 : Math.min(1, Math.max(0, playedMs / durationMs));
  const head = Math.min(cells - 1, Math.floor(ratio * cells));
  return `${"\u2501".repeat(head)}\u25CF${"\u2500".repeat(cells - head - 1)}`;
}
function progressLine(track, playedMs, now = Date.now(), paused = false) {
  if (track.durationMs === null) return paused ? "`\u{1F534} live`\n-# \u23F8\uFE0F Paused" : "`\u{1F534} live`";
  const played = Math.min(playedMs, track.durationMs);
  const endsAt = Math.round((now + track.durationMs - played) / 1e3);
  const when = paused ? `-# \u23F8\uFE0F Paused \xB7 ${(0, import_format.formatClock)(track.durationMs - played)} left` : `-# Ends <t:${String(endsAt)}:R>`;
  return [
    `\`${(0, import_format.formatClock)(played)} ${musicBar(played, track.durationMs)} ${(0, import_format.formatClock)(track.durationMs)}\``,
    when
  ].join("\n");
}
const LOOP_WORDS = { off: "off", track: "track", queue: "queue" };
function statusLine(state, track) {
  const volume = (0, import_musicFormat.clampVolume)(state.volume ?? import_music.UNITY_VOLUME);
  const parts = [
    state.canSetVolume === true ? `\u{1F50A} ${String(volume)}%` : "\u{1F50A} track level",
    `\u{1F501} ${LOOP_WORDS[state.queue.loop]}`,
    `\u{1F464} <@${track.requestedBy}>`
  ];
  return `-# ${parts.join(" \xB7 ")}`;
}
function queueSummary(state) {
  const upcoming = state.tracks.slice(state.index + 1);
  if (upcoming.length === 0) return "-# Nothing queued after this.";
  const total = (0, import_musicQueue.totalDurationMs)(upcoming);
  const length = total === null ? "some of it live" : (0, import_format.formatDuration)(total);
  return `**Up next** \xB7 ${String(upcoming.length)} queued \xB7 ${length}`;
}
const LOOP_LABELS = { off: "Loop: off", track: "Loop: track", queue: "Loop: queue" };
function addButton() {
  return (0, import_components.button)({
    id: (0, import_button.customId)(import_music.MUSIC_ADD_ID, "open"),
    label: "Add to queue",
    emoji: "\u2795",
    style: import_discord.ButtonStyle.Primary
  });
}
function transport(state, userId) {
  const playing = (0, import_musicQueue.currentTrack)(state.queue) !== null;
  return (0, import_components.row)(
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, "previous", userId),
      label: "Previous",
      emoji: "\u23EE\uFE0F",
      disabled: state.queue.tracks.length === 0
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, state.paused ? "resume" : "pause", userId),
      label: state.paused ? "Resume" : "Pause",
      emoji: state.paused ? "\u25B6\uFE0F" : "\u23F8\uFE0F",
      style: state.paused ? import_discord.ButtonStyle.Success : import_discord.ButtonStyle.Secondary,
      disabled: !playing
    }),
    (0, import_components.button)({ id: (0, import_button.customId)(import_music.MUSIC_ID, "skip", userId), label: "Skip", emoji: "\u23ED\uFE0F", disabled: !playing }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, "loop", userId),
      label: LOOP_LABELS[state.queue.loop],
      emoji: "\u{1F501}",
      style: state.queue.loop === "off" ? import_discord.ButtonStyle.Secondary : import_discord.ButtonStyle.Primary
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, "stop", userId),
      label: "Stop",
      emoji: "\u23F9\uFE0F",
      style: import_discord.ButtonStyle.Danger,
      disabled: !playing
    })
  );
}
function volumeStep(current, direction) {
  return (0, import_musicFormat.clampVolume)((0, import_musicFormat.clampVolume)(current) + direction * import_music.VOLUME_STEP);
}
function extras(state, userId) {
  const volume = (0, import_musicFormat.clampVolume)(state.volume ?? import_music.UNITY_VOLUME);
  const adjustable = state.canSetVolume === true && (0, import_musicQueue.currentTrack)(state.queue) !== null;
  return (0, import_components.row)(
    addButton(),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, "shuffle", userId),
      label: "Shuffle",
      emoji: "\u{1F500}",
      disabled: state.queue.tracks.length - state.queue.index < 3
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, "volume", String(volumeStep(volume, -1)), userId),
      label: `-${String(import_music.VOLUME_STEP)}%`,
      emoji: "\u{1F509}",
      disabled: !adjustable || volume <= import_music.MIN_VOLUME
    }),
    (0, import_components.button)({
      id: (0, import_button.customId)(import_music.MUSIC_ID, "volume", String(volumeStep(volume, 1)), userId),
      label: `+${String(import_music.VOLUME_STEP)}%`,
      emoji: "\u{1F50A}",
      disabled: !adjustable || volume >= import_music.MAX_VOLUME
    }),
    (0, import_components.button)({ id: (0, import_button.customId)(import_music.MUSIC_ID, "refresh", userId), label: "Refresh", emoji: "\u{1F504}" })
  );
}
function paging(state, pageCount, userId) {
  if (pageCount < 2) return [];
  return [
    (0, import_components.row)(
      (0, import_components.button)({
        id: (0, import_button.customId)(import_music.MUSIC_ID, "page", String(state.page - 1), userId),
        label: "Previous page",
        disabled: state.page <= 0
      }),
      // Its own page number, because two buttons in one message may not share a custom ID.
      (0, import_components.button)({
        id: (0, import_button.customId)(import_music.MUSIC_ID, "page", String(state.page), userId),
        label: `Page ${String(state.page + 1)}/${String(pageCount)}`,
        disabled: true
      }),
      (0, import_components.button)({
        id: (0, import_button.customId)(import_music.MUSIC_ID, "page", String(state.page + 1), userId),
        label: "Next page",
        disabled: state.page >= pageCount - 1
      })
    )
  ];
}
function musicPanel(state, userId) {
  const track = (0, import_musicQueue.currentTrack)(state.queue);
  const parts = [(0, import_containers.text)(state.paused ? "## \u23F8\uFE0F Paused" : "## \u{1F3B5} Now playing")];
  if (state.note !== void 0) parts.push((0, import_containers.text)(`-# ${state.note}`));
  if (track === null) {
    const finished = state.queue.tracks.length > 0;
    parts.push(
      (0, import_containers.text)(
        finished ? "The queue has finished. Add a song to keep going." : "Nothing is playing. Add a song, or use `/play`."
      ),
      (0, import_components.row)(
        addButton(),
        ...finished ? [
          (0, import_components.button)({
            id: (0, import_button.customId)(import_music.MUSIC_ID, "previous", userId),
            label: "Play the last one again",
            emoji: "\u23EE\uFE0F"
          })
        ] : []
      )
    );
    return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "music", parts })));
  }
  const progress = `${progressLine(track, state.playedMs, Date.now(), state.paused)}
${statusLine(state, track)}`;
  if (state.card === void 0) {
    const headline = `${headlineFor(track)}
${progress}`;
    parts.push(track.thumbnail === null ? (0, import_containers.text)(headline) : (0, import_containers.sectionWithThumbnail)(headline, track.thumbnail));
  } else {
    const author = track.author === null ? "" : ` by ${track.author}`;
    parts.push(
      (0, import_containers.gallery)(state.card, `Now playing: ${track.title}${author}`),
      (0, import_containers.text)(
        `${progress}
-# ${SOURCE_EMOJI[track.source]} ${link(`Open on ${import_music.MUSIC_SOURCE_NAMES[track.source]}`, track.url)}`
      )
    );
  }
  parts.push((0, import_containers.divider)(), (0, import_containers.text)(queueSummary(state.queue)));
  const page = (0, import_musicQueue.upcomingPage)(state.queue, state.page, QUEUE_PAGE_SIZE);
  for (const { position, track: queued } of page.entries) {
    parts.push((0, import_containers.text)(`\`${String(position - state.queue.index)}.\` ${trackLine(queued)}`));
  }
  parts.push(
    (0, import_containers.divider)({ spacer: true }),
    transport(state, userId),
    extras(state, userId),
    ...paging(state, page.pageCount, userId)
  );
  return (0, import_containers.withoutPings)((0, import_containers.containerMessage)((0, import_containers.container)({ category: "music", parts })));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  link,
  musicBar,
  musicPanel,
  progressLine,
  statusLine,
  trackLine,
  volumeStep
});
//# sourceMappingURL=musicPanel.util.js.map