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
var musicSession_util_exports = {};
__export(musicSession_util_exports, {
  MusicSession: () => MusicSession,
  PANEL_REFRESH_MS: () => PANEL_REFRESH_MS,
  destroyAllSessions: () => destroyAllSessions,
  findSession: () => findSession,
  sessionFor: () => sessionFor
});
module.exports = __toCommonJS(musicSession_util_exports);
var import_voice = require("@discordjs/voice");
var import_discord = require("discord.js");
var import_errors = require("../../core/errors.js");
var import_musicCard = require("../canvas/musicCard.util.js");
var import_music = require("./music.constants.js");
var import_musicFormat = require("./musicFormat.util.js");
var import_musicPanel = require("./musicPanel.util.js");
var import_musicProblem = require("./musicProblem.util.js");
var import_musicQueue = require("./musicQueue.util.js");
var import_musicSource = require("./musicSource.util.js");
const READY_TIMEOUT_MS = 2e4;
const RECONNECT_GRACE_MS = 5e3;
const LEAVE_AFTER_IDLE_MS = 12e4;
const PANEL_REFRESH_MS = 5e3;
const NOTICE_MS = 6e4;
const STREAM_TYPES = {
  "webm-opus": import_voice.StreamType.WebmOpus,
  "ogg-opus": import_voice.StreamType.OggOpus,
  transcode: import_voice.StreamType.OggOpus
};
function uploadedUrl(message, name) {
  if (typeof message !== "object" || message === null || !("attachments" in message)) return null;
  const { attachments } = message;
  return attachments.find((attachment) => attachment.name === name)?.url ?? null;
}
class MusicSession {
  guildId;
  queue = import_music.EMPTY_QUEUE;
  #player = (0, import_voice.createAudioPlayer)({ behaviors: { noSubscriber: import_voice.NoSubscriberBehavior.Pause } });
  #binaries;
  #logger;
  #listeners = /* @__PURE__ */ new Set();
  #connection = null;
  #stream = null;
  #resource = null;
  #attempts = 0;
  #stopping = false;
  #skipped = false;
  #failures = 0;
  /** Tracks given up on since one last played to its end, so a loop of broken tracks ends rather than replaying them. */
  #givenUp = 0;
  /** What the downloader of the current stream said before it died, when it said something that matters. */
  #problem = null;
  #problemReason = null;
  /** Bumped per stream, so a stream closed on purpose cannot report into the one that replaced it. */
  #generation = 0;
  #notice = null;
  #volume;
  #offsetMs = 0;
  #reopening = false;
  #panel = null;
  #ticker = null;
  #leaveTimer = null;
  #destroyed = false;
  #card = null;
  constructor(guildId, binaries, logger) {
    this.guildId = guildId;
    this.#binaries = binaries;
    this.#logger = logger;
    this.#volume = binaries.ffmpeg === null ? import_music.UNITY_VOLUME : import_music.DEFAULT_VOLUME;
    this.#player.on(import_voice.AudioPlayerStatus.Idle, () => void this.#onIdle());
    this.#player.on("error", (error) => {
      this.#logger.warn(
        { guildId, reason: error.message, track: (0, import_musicQueue.currentTrack)(this.queue)?.url ?? null },
        "[MUSIC] The stream came apart. Treating it as a break."
      );
    });
  }
  on(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
  #emit(event) {
    for (const listener of this.#listeners) {
      try {
        listener(event);
      } catch (error) {
        this.#logger.warn({ err: (0, import_errors.toError)(error), guildId: this.guildId }, "[MUSIC] A session listener threw.");
      }
    }
  }
  get playing() {
    return this.#player.state.status === import_voice.AudioPlayerStatus.Playing;
  }
  get paused() {
    return this.#player.state.status === import_voice.AudioPlayerStatus.Paused;
  }
  /** Playing, paused, or opening a track; a queue that has run out is not, even with its last track still listed. */
  get active() {
    return this.#reopening || this.#player.state.status !== import_voice.AudioPlayerStatus.Idle;
  }
  get channelId() {
    return this.#connection?.joinConfig.channelId ?? null;
  }
  get volume() {
    return this.#volume;
  }
  /** The session owns the guild's player, so anything wiring a panel to it reports through the same log. */
  get logger() {
    return this.#logger;
  }
  /** Changing the level means re-encoding, and only FFmpeg can do that. */
  get canSetVolume() {
    return this.#binaries.ffmpeg !== null;
  }
  /** How far into the track the player has got, including the offset a re-opened stream started at. */
  get playedMs() {
    return this.#offsetMs + (this.#resource?.playbackDuration ?? 0);
  }
  async connect(channel) {
    if (this.#connection !== null && this.channelId === channel.id) return;
    this.#connection?.destroy();
    const connection = (0, import_voice.joinVoiceChannel)({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfDeaf: true
    });
    connection.on(import_voice.VoiceConnectionStatus.Disconnected, () => {
      void Promise.race([
        (0, import_voice.entersState)(connection, import_voice.VoiceConnectionStatus.Signalling, RECONNECT_GRACE_MS),
        (0, import_voice.entersState)(connection, import_voice.VoiceConnectionStatus.Connecting, RECONNECT_GRACE_MS)
      ]).catch(() => this.destroy());
    });
    this.#connection = connection;
    connection.subscribe(this.#player);
    try {
      await (0, import_voice.entersState)(connection, import_voice.VoiceConnectionStatus.Ready, READY_TIMEOUT_MS);
    } catch (error) {
      this.destroy();
      throw error;
    }
  }
  /** Starts the track at `index`, replacing whatever was playing. */
  async play(index, options = {}) {
    const track = this.queue.tracks[index];
    if (track === void 0) return;
    const seekMs = this.canSetVolume ? Math.max(0, Math.round(options.seekMs ?? 0)) : 0;
    this.queue = { ...this.queue, index };
    let failure = null;
    const generation = ++this.#generation;
    const superseded = () => this.#destroyed || generation !== this.#generation;
    try {
      this.#reopening = true;
      this.#closeStream();
      this.#problem = null;
      this.#problemReason = null;
      const info = await (0, import_musicSource.describeTrack)(track.url, this.#binaries);
      if (superseded()) return;
      const filtered = this.canSetVolume && (this.#volume !== import_music.UNITY_VOLUME || seekMs > 0);
      const plan = info === null ? null : (0, import_musicFormat.planStream)(info.formats ?? [], { ffmpeg: this.canSetVolume, filtered });
      if (plan === null) {
        failure = {
          text: this.canSetVolume ? "no playable audio was offered for it." : "it is not offered in a format Discord can play, and FFmpeg is not installed.",
          problem: "unplayable"
        };
      } else {
        const stream = (0, import_musicSource.openStream)(track.url, plan, this.#binaries, {
          volume: this.#volume,
          seekMs,
          onProblem: (reason) => this.#onProblem(generation, track, reason)
        });
        const resource = (0, import_voice.createAudioResource)(stream.stream, { inputType: STREAM_TYPES[plan.shape] });
        this.#stream = stream;
        this.#resource = resource;
        this.#offsetMs = seekMs;
        this.#skipped = false;
        this.#failures = 0;
        this.#clearLeaveTimer();
        this.#player.play(resource);
      }
    } catch (error) {
      if (superseded()) return;
      failure = this.#openFailure(track, error);
    } finally {
      if (generation === this.#generation) this.#reopening = false;
    }
    if (failure !== null) {
      this.#notify(`Skipped **${track.title}** \u2014 ${failure.text}`);
      this.#emit({ kind: "failed", track, reason: failure.text, problem: failure.problem });
      await this.#advancePast();
      return;
    }
    this.#cardFor(track);
    this.#startTicker();
    this.#emit({ kind: "track", track, resumed: options.resumed === true });
    void this.refreshPanel();
  }
  async #onIdle() {
    if (this.#destroyed || this.#reopening) return;
    const track = (0, import_musicQueue.currentTrack)(this.queue);
    const problem = this.#problem;
    const brokeEarly = !this.#skipped && !this.#stopping && (0, import_musicQueue.endedEarly)(this.playedMs, track?.durationMs ?? null);
    const decision = (0, import_musicQueue.decideOnIdle)({
      state: this.queue,
      playedMs: this.playedMs,
      expectedMs: track?.durationMs ?? null,
      attempts: this.#attempts,
      stopping: this.#stopping,
      skipped: this.#skipped,
      attemptsAllowed: problem === null ? import_music.MAX_TRACK_ATTEMPTS : import_music.RETRIES_AFTER[problem.kind]
    });
    const resumeAt = this.#offsetMs;
    this.#closeStream();
    if (decision.action === "retry" && track !== null) {
      if (this.#problemReason !== null) {
        this.#logger.debug(
          { guildId: this.guildId, reason: this.#problemReason, track: track.url, attempt: decision.attempt },
          "[MUSIC] The download stopped, so the track is being opened again."
        );
      }
      this.#attempts = decision.attempt;
      this.#emit({ kind: "retrying", track, attempt: decision.attempt });
      await this.play(this.queue.index, { seekMs: resumeAt, resumed: true });
      return;
    }
    if (brokeEarly && track !== null) {
      this.#warnGaveUp(track, problem);
      this.#notify(`Skipped **${track.title}** \u2014 ${problem?.advice ?? "the stream kept breaking."}`);
      this.#emit({
        kind: "failed",
        track,
        reason: problem?.advice ?? "the stream kept breaking",
        problem: problem?.kind ?? "broken"
      });
      this.#givenUp += 1;
    } else if (!this.#skipped && !this.#stopping) {
      this.#givenUp = 0;
    }
    this.#attempts = 0;
    if (decision.action === "play" && this.#givenUp <= this.queue.tracks.length) {
      await this.play(decision.index);
      return;
    }
    this.#stopping = false;
    this.#givenUp = 0;
    this.#endQueue();
  }
  #onProblem(generation, track, reason) {
    if (generation !== this.#generation) return;
    const problem = (0, import_musicProblem.classifyProblem)(reason);
    this.#problem = problem;
    this.#problemReason = reason;
    if (problem !== null) (0, import_musicSource.forgetDescription)(track.url, this.#binaries);
  }
  /** Only a track given up on is worth a warning; a 403 the fresh try gets past cost the listener nothing. */
  #warnGaveUp(track, problem) {
    if (this.#problemReason === null) return;
    this.#logger.warn(
      {
        guildId: this.guildId,
        reason: this.#problemReason,
        track: track.url,
        ytDlp: this.#binaries.ytDlpVersion ?? null
      },
      problem === null ? "[MUSIC] The downloader gave up." : `[MUSIC] ${problem.advice.replaceAll("`", "")}`
    );
  }
  /** Why a track would not open, as the panel words it; only a failure nothing recognises is worth a warning. */
  #openFailure(track, error) {
    const known = (0, import_musicProblem.classifyProblem)((0, import_errors.toError)(error).message);
    if (known !== null && (0, import_musicProblem.aboutTheTrack)(known)) {
      this.#logger.debug({ guildId: this.guildId, track: track.url }, `[MUSIC] Skipped a track: ${known.kind}.`);
      return { text: known.advice, problem: known.kind };
    }
    this.#logger.warn(
      { err: (0, import_errors.toError)(error), guildId: this.guildId },
      "[MUSIC] A track could not be opened. Moving on."
    );
    return { text: "it could not be opened.", problem: known?.kind ?? "error" };
  }
  #notify(text, now = Date.now()) {
    this.#notice = { text, at: now };
  }
  /** The last thing that went wrong, while it is still recent enough to be the thing somebody is wondering about. */
  notice(now = Date.now()) {
    if (this.#notice === null || now - this.#notice.at > NOTICE_MS) return void 0;
    return this.#notice.text;
  }
  /** Moves past a track that would not open; once every track has been tried the queue ends rather than looping. */
  async #advancePast() {
    this.#skipped = true;
    this.#attempts = 0;
    this.#failures += 1;
    if (this.#failures > this.queue.tracks.length) {
      this.#failures = 0;
      this.#endQueue();
      return;
    }
    await this.#onIdle();
  }
  #endQueue() {
    this.queue = (0, import_musicQueue.finished)(this.queue);
    this.#stopTicker();
    this.#emit({ kind: "queue-ended" });
    void this.refreshPanel();
    this.#startLeaveTimer();
  }
  skip() {
    this.#skipped = true;
    if (this.#reopening && this.#player.state.status === import_voice.AudioPlayerStatus.Idle) {
      this.#generation += 1;
      this.#reopening = false;
      void this.#onIdle();
      return;
    }
    this.#player.stop(true);
  }
  stop() {
    this.queue = (0, import_musicQueue.finished)(this.queue);
    if (this.#player.state.status === import_voice.AudioPlayerStatus.Idle) {
      if (!this.#reopening) return;
      this.#generation += 1;
      this.#reopening = false;
      this.#endQueue();
      return;
    }
    this.#stopping = true;
    this.#player.stop(true);
  }
  pause() {
    return this.#player.pause(true);
  }
  resume() {
    return this.#player.unpause();
  }
  setLoop(loop) {
    this.queue = { ...this.queue, loop };
  }
  /** Sets the level and re-opens the track where it was, unawaited because yt-dlp takes longer than a button may. */
  setVolume(volume) {
    this.#volume = (0, import_musicFormat.clampVolume)(volume);
    if (!this.#reopening && (0, import_musicQueue.currentTrack)(this.queue) !== null && (this.playing || this.paused)) {
      this.#playSoon(this.queue.index, { seekMs: this.playedMs, resumed: true });
    }
    return this.#volume;
  }
  /** Back one track, or to the start of this one when there is nothing before it; after the end, the last one again. */
  previous() {
    const { tracks, index } = this.queue;
    if (tracks.length === 0) return;
    this.#playSoon(Math.max(0, Math.min(index, tracks.length) - 1));
  }
  /**
   * Starts a track without waiting; `play` marks itself as re-opening first, so the idle in between is not an ending.
   */
  #playSoon(index, options = {}) {
    void this.play(index, options).catch((error) => {
      this.#logger.warn({ err: (0, import_errors.toError)(error), guildId: this.guildId }, "[MUSIC] Could not start a track.");
    });
  }
  /** Drawn once per track and started as the track starts, so a refresh rarely has to wait for it. */
  #cardFor(track) {
    if (this.#card?.trackUrl !== track.url) {
      this.#card = { trackUrl: track.url, image: this.#drawCard(track), uploaded: null };
    }
    return this.#card;
  }
  async #drawCard(track) {
    try {
      return await (0, import_musicCard.renderMusicCard)(track, await (0, import_musicCard.fetchArtwork)(track.thumbnail));
    } catch (error) {
      this.#logger.debug(
        { err: (0, import_errors.toError)(error), guildId: this.guildId },
        "[MUSIC] Could not draw the now-playing card."
      );
      return null;
    }
  }
  /** The card is uploaded with the first message that shows a track, and referred to by its address after that. */
  async panelMessage(userId, note, page = 0) {
    const state = {
      queue: this.queue,
      playedMs: this.playedMs,
      paused: this.paused,
      volume: this.#volume,
      canSetVolume: this.canSetVolume,
      page,
      note: note ?? this.notice()
    };
    const track = (0, import_musicQueue.currentTrack)(this.queue);
    const plain = { payload: { ...(0, import_musicPanel.musicPanel)(state, userId), attachments: [] }, cardFor: null };
    if (track === null) return plain;
    const card = this.#cardFor(track);
    if (card.uploaded !== null)
      return { payload: (0, import_musicPanel.musicPanel)({ ...state, card: card.uploaded }, userId), cardFor: null };
    const image = await card.image;
    if (image === null) return plain;
    return {
      payload: {
        ...(0, import_musicPanel.musicPanel)({ ...state, card: `attachment://${import_musicCard.MUSIC_CARD_NAME}` }, userId),
        files: [new import_discord.AttachmentBuilder(image, { name: import_musicCard.MUSIC_CARD_NAME })]
      },
      cardFor: track.url
    };
  }
  /** Reads where Discord stored a card a message just uploaded, so later edits refer to it rather than send it again. */
  rememberCard(cardFor, message) {
    if (cardFor === null || this.#card?.trackUrl !== cardFor) return;
    const url = uploadedUrl(message, import_musicCard.MUSIC_CARD_NAME);
    if (url !== null) this.#card.uploaded = url;
  }
  /** Points the live panel at a message, so the progress bar keeps up with what is actually playing. */
  watchPanel(target) {
    this.#panel = target;
    if (this.playing) this.#startTicker();
  }
  async refreshPanel() {
    const panel = this.#panel;
    if (panel === null) return;
    try {
      const { payload, cardFor } = await this.panelMessage(panel.userId, void 0, panel.page);
      this.rememberCard(cardFor, await panel.edit(payload));
    } catch (error) {
      this.#logger.debug(
        { err: (0, import_errors.toError)(error), guildId: this.guildId },
        "[MUSIC] Dropped a panel that could not be edited."
      );
      this.#panel = null;
      this.#stopTicker();
    }
  }
  #startTicker() {
    if (this.#ticker !== null || this.#panel === null) return;
    this.#ticker = setInterval(() => {
      if (this.playing) void this.refreshPanel();
    }, PANEL_REFRESH_MS);
    this.#ticker.unref();
  }
  #stopTicker() {
    if (this.#ticker !== null) clearInterval(this.#ticker);
    this.#ticker = null;
  }
  #closeStream() {
    this.#stream?.close();
    this.#stream = null;
    this.#resource = null;
    this.#offsetMs = 0;
  }
  #clearLeaveTimer() {
    if (this.#leaveTimer !== null) clearTimeout(this.#leaveTimer);
    this.#leaveTimer = null;
  }
  #startLeaveTimer() {
    this.#clearLeaveTimer();
    this.#leaveTimer = setTimeout(() => this.destroy(), LEAVE_AFTER_IDLE_MS);
    this.#leaveTimer.unref();
  }
  destroy() {
    if (this.#destroyed) return;
    this.#destroyed = true;
    this.#clearLeaveTimer();
    this.#stopTicker();
    this.#closeStream();
    this.#player.stop(true);
    this.#connection?.destroy();
    this.#connection = null;
    this.#panel = null;
    this.#listeners.clear();
    sessions.delete(this.guildId);
  }
}
const sessions = /* @__PURE__ */ new Map();
function sessionFor(guild, binaries, logger) {
  const existing = sessions.get(guild.id);
  if (existing !== void 0) return existing;
  const created = new MusicSession(guild.id, binaries, logger);
  sessions.set(guild.id, created);
  return created;
}
function findSession(guildId) {
  return sessions.get(guildId) ?? null;
}
function destroyAllSessions() {
  for (const session of [...sessions.values()]) session.destroy();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MusicSession,
  PANEL_REFRESH_MS,
  destroyAllSessions,
  findSession,
  sessionFor
});
//# sourceMappingURL=musicSession.util.js.map