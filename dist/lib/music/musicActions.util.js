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
var musicActions_util_exports = {};
__export(musicActions_util_exports, {
  hostAdvice: () => hostAdvice,
  musicBinaries: () => musicBinaries,
  queueRequest: () => queueRequest,
  requestedQuery: () => requestedQuery,
  requireSession: () => requireSession,
  requireVolumeControl: () => requireVolumeControl,
  sameChannelAs: () => sameChannelAs,
  showPanel: () => showPanel,
  voiceChannelOf: () => voiceChannelOf
});
module.exports = __toCommonJS(musicActions_util_exports);
var import_errors = require("../../core/errors.js");
var import_shardlens = require("../bot/shardlens.util.js");
var import_reply = require("../discord/reply.util.js");
var import_musicBinaries = require("./musicBinaries.util.js");
var import_musicProblem = require("./musicProblem.util.js");
var import_musicQuery = require("./musicQuery.util.js");
var import_musicQueue = require("./musicQueue.util.js");
var import_musicSession = require("./musicSession.util.js");
var import_musicSource = require("./musicSource.util.js");
var import_musicSources = require("./musicSources.util.js");
let cached = null;
function musicBinaries(client) {
  cached ??= (0, import_musicBinaries.findBinaries)(client.env);
  return cached;
}
function voiceChannelOf(member) {
  const channel = member.voice.channel;
  if (channel === null) throw new import_errors.UserFacingError("Join a voice channel first, then try again.");
  return channel;
}
function sameChannelAs(session, member) {
  const listening = session.channelId;
  if (listening === null) return;
  if (member.voice.channelId !== listening) {
    throw new import_errors.UserFacingError("You need to be in the voice channel I am playing in.");
  }
}
function refuseOtherChannel(session, channel) {
  if (session.active && session.channelId !== null && session.channelId !== channel.id) {
    throw new import_errors.UserFacingError("I am already playing in another voice channel. Join that one to add to the queue.");
  }
}
function requestedQuery(raw) {
  const query = (0, import_musicQuery.resolveQuery)(raw);
  if (query === null) throw new import_errors.UserFacingError("Say what to play \u2014 a link, or a few words to search for.");
  if (query.source === "spotify") {
    throw new import_errors.UserFacingError(
      "Spotify streams are DRM-protected, so nothing can play them. Search for the track by name instead."
    );
  }
  return query;
}
const SWITCH_TO_SOUNDCLOUD = "or set /play to SoundCloud only in the owner console's control tab.";
const HOST_ADVICE = {
  "bot-check": `[MUSIC] YouTube is refusing requests from this host ("Sign in to confirm you're not a bot"). Update yt-dlp with npm run music:setup, ${SWITCH_TO_SOUNDCLOUD}`,
  session: `[MUSIC] YouTube refused this host's session ("The page needs to be reloaded"). Update yt-dlp with npm run music:setup, ${SWITCH_TO_SOUNDCLOUD}`
};
function hostAdvice(kind) {
  return HOST_ADVICE[kind] ?? null;
}
function warnHost(request, kind) {
  const advice = hostAdvice(kind);
  if (advice !== null) request.client.logger.warn(advice);
}
async function findTracks(request, query, sources) {
  const binaries = musicBinaries(request.client);
  const ask = async (asked) => {
    try {
      return await (0, import_musicSource.resolveTracks)(asked, request.requestedBy, binaries, {
        flat: asked.kind === "url" && (0, import_musicQuery.isPlaylistUrl)(asked.url),
        ...asked.kind === "search" ? { results: 1 } : {}
      });
    } catch (error) {
      if (error instanceof import_musicSource.MusicProblemError) {
        (0, import_shardlens.recordMusicProblem)(
          request.client,
          import_shardlens.LENS_EVENTS.musicRefused,
          asked.source,
          error.problem.kind,
          request.guild.id
        );
      }
      throw error;
    }
  };
  try {
    const found = await ask(query);
    if (found.length > 0 || !(0, import_musicSources.fallsBackToSoundCloud)(query, sources)) return { found, fellBack: false };
  } catch (error) {
    if (!(error instanceof import_musicSource.MusicProblemError) || (0, import_musicProblem.aboutTheTrack)(error.problem)) throw error;
    warnHost(request, error.problem.kind);
    if (!(0, import_musicSources.fallsBackToSoundCloud)(query, sources)) {
      throw query.source === "youtube" && (0, import_musicSources.allowsSource)(sources, "soundcloud") ? new import_musicSource.MusicProblemError(error.problem, "Put `sc:` before your search to use SoundCloud.") : error;
    }
  }
  return { found: await ask({ ...query, source: "soundcloud" }), fellBack: true };
}
async function queueRequest(request) {
  const sources = await (0, import_musicSources.readMusicSources)();
  const query = (0, import_musicSources.withinSources)(request.query, sources);
  const playing = (0, import_musicSession.findSession)(request.guild.id);
  if (playing !== null) refuseOtherChannel(playing, request.channel);
  const { found, fellBack } = await findTracks(request, query, sources);
  if (found.length === 0) throw new import_errors.UserFacingError("Nothing turned up for that.");
  const tracks = query.kind === "search" ? found.slice(0, 1) : found;
  const session = openSession(request.guild, request.client);
  refuseOtherChannel(session, request.channel);
  await session.connect(request.channel);
  const added = (0, import_musicQueue.addTracks)(session.queue, tracks, { next: request.next, idle: !session.active });
  session.queue = added.state;
  if (added.start !== null) await session.play(added.start);
  const title = tracks[0]?.title ?? "a track";
  const note = tracks.length > 1 ? `Added **${String(tracks.length)}** tracks.` : added.start === null ? `Added **${title}** to the queue.` : `Playing **${title}**.`;
  return { session, note: fellBack ? `${note} YouTube would not answer, so it came from SoundCloud.` : note };
}
function openSession(guild, client) {
  const opening = (0, import_musicSession.findSession)(guild.id) === null;
  const session = (0, import_musicSession.sessionFor)(guild, musicBinaries(client), client.logger);
  if (opening) session.on((event) => countTrack(client, guild.id, event));
  return session;
}
function countTrack(client, guildId, event) {
  if (event.kind === "track" && !event.resumed) {
    (0, import_shardlens.recordEvent)(client, import_shardlens.LENS_EVENTS.musicPlayed, { source: event.track.source }, guildId);
  } else if (event.kind === "failed") {
    (0, import_shardlens.recordMusicProblem)(client, import_shardlens.LENS_EVENTS.musicSkipped, event.track.source, event.problem, guildId);
  }
}
function requireSession(guild) {
  const session = (0, import_musicSession.findSession)(guild.id);
  if (session === null) throw new import_errors.UserFacingError("Nothing is playing. Use `/play` to start something.");
  return session;
}
function requireVolumeControl(session) {
  if (session.canSetVolume) return;
  throw new import_errors.UserFacingError(
    "Changing the volume needs FFmpeg, which is not installed on this host. Run `npm run music:setup` to check."
  );
}
async function showPanel(interaction, session, note, page = 0) {
  const { payload, cardFor } = await session.panelMessage(interaction.user.id, note, page);
  await (0, import_reply.reply)(interaction, payload);
  await watchReply(interaction, session, page, cardFor);
}
async function watchReply(interaction, session, page, cardFor) {
  const channel = interaction.channel;
  if (channel === null || !("messages" in channel)) return;
  try {
    const message = await interaction.fetchReply();
    session.rememberCard(cardFor, message);
    session.watchPanel({
      userId: interaction.user.id,
      page,
      edit: async (payload) => channel.messages.edit(message.id, payload)
    });
  } catch (error) {
    session.logger.debug({ err: (0, import_errors.toError)(error), guildId: session.guildId }, "[MUSIC] Could not attach the live panel.");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  hostAdvice,
  musicBinaries,
  queueRequest,
  requestedQuery,
  requireSession,
  requireVolumeControl,
  sameChannelAs,
  showPanel,
  voiceChannelOf
});
//# sourceMappingURL=musicActions.util.js.map