# Configuration

Every environment variable, what it does and which ones are required.

| Variable | What it does |
| --- | --- |
| `DISCORD_TOKEN` | Discord Developer Portal → Bot → Token. MUST be a different bot from your development one. |
| `DISCORD_CLIENT_ID` | Discord Developer Portal → General Information → Application ID. MUST match the token above. |
| `DISCORD_OWNER_IDS` | Your Discord user ID. Comma separated if there is more than one owner. |
| `MONGODB_URI` | A MongoDB connection string, e.g. mongodb://localhost:27017/testify |
| `DISCORD_DEV_GUILD_ID` | Your test server's ID. Commands register there only, so a half-built one is not live everywhere. LEAVE BLANK HERE — this is the production file. |
| `LOG_LEVEL` | trace, debug, info, warn, error or fatal. Defaults to info. |
| `DISABLED_FEATURES` | Features this bot runs without, comma-separated, such as `music,casino`. Their commands leave Discord's menu and /help, and their screens leave the dashboard. Blank runs every one. The features are music, economy, casino, lottery, treasure, levelling, tickets, giveaways, games, fun, modmail, appeals, starboard, ideas, temp-voice, birthdays and invites. Casino, lottery and treasure need economy, so switching economy off switches them off too. |
| `CHANNEL_ERROR_LOG` | Channel IDs for optional logging. Leave any of them blank to turn that log off. Command failures, with the error and a reference the member can quote. |
| `CHANNEL_GUILD_LOG` | Servers the bot is added to and removed from. |
| `CHANNEL_DM_LOG` | Direct messages sent to the bot. |
| `CHANNEL_SLASH_COMMAND_LOG` | Every slash command run: which one, who ran it, where, and whether it worked. |
| `CHANNEL_PREFIX_COMMAND_LOG` | The same for every prefix command run. |
| `CHANNEL_BUG_REPORT_LOG` | What members send with /bug-report. |
| `CHANNEL_SUGGESTION_LOG` | What members send with /suggest. |
| `CHANNEL_EVAL_LOG` | Every /eval run with its full code, and anyone other than an owner trying an owner-only command. Falls back to CHANNEL_ERROR_LOG when blank. |
| `SITE_ENABLED` | The landing page, the docs and the source browser, served on DASHBOARD_PORT and DASHBOARD_BIND below. On unless this says exactly `false`, and it needs nothing else. The dashboard adds sign-in and the server screens to it. |
| `SITE_GITHUB_TOKEN` | Optional, and worth setting on a shared host. Without a token GitHub lets the source page make 60 requests an hour from this machine's address, and other customers of a shared host can spend them first; with one it has the token's own 5,000. A fine-grained token with Administration read on the repository also shows its traffic; a classic one needs `repo`. |
| `DASHBOARD_ENABLED` | Off unless this says exactly `true`. The values under it are required once it is on, apart from the port and address, which the website uses either way. |
| `DISCORD_CLIENT_SECRET` | Discord Developer Portal → OAuth2 → Client Secret. This is not the bot token, and it must never reach a browser — the API holds it and nothing else does. |
| `DASHBOARD_BASE_URL` | Where the dashboard is reachable, with no trailing slash. It has to match the redirect URI you add in the Developer Portal under OAuth2 → Redirects, which is this value plus `/api/auth/callback`. |
| `DASHBOARD_SESSION_SECRET` | At least 32 characters of randomness. It signs sessions and derives the key the Discord tokens are encrypted with, so changing it signs everybody out. npm run secret prints one npm run secret -- --write puts one straight into this file |
| `DASHBOARD_PORT` | Defaults to 3000. |
| `DASHBOARD_BIND` | Defaults to 127.0.0.1, which means only this machine can reach it. Put a reverse proxy with TLS in front rather than changing this to 0.0.0.0. |
| `DASHBOARD_TRUST_PROXY` | `true` only if a reverse proxy in front of you sets X-Forwarded-For. Trusting that header without one lets anybody forge their IP address. The last address in it is used: the one the proxy nearest the bot added. |
| `DASHBOARD_SESSION_TTL_DAYS` | How many days an idle sign-in survives. Defaults to 7. |
| `MUSIC_YTDLP_PATH` | Music. Both are optional: blank means "look on PATH". `npm run music:setup` fetches yt-dlp into ./bin and reports whether FFmpeg is there too. yt-dlp is required for music. FFmpeg is not — without it, tracks that are not already in Opus are refused by name rather than played as silence. |
| `MUSIC_FFMPEG_PATH` |  |
| `SUPPORT_AI_API_KEY` | Support assistant, behind /ask and the dashboard's Help page. It always answers with one of the written help articles in assets/support, never with generated text. Blank key: it matches questions by search alone, contacts nobody, and costs nothing. With an Anthropic API key, Claude picks the article instead, which copes far better with questions worded unlike any article. Only the question and the list of articles are sent; the key is never logged, and at most 120 questions an hour reach the model before search takes over. |
| `SUPPORT_AI_MODEL` | Defaults to claude-opus-5. Any Claude model that supports structured outputs works. |
| `SHARDLENS_MONGODB` | Analytics, with Shardlens (https://github.com/Kkkermit/Shardlens), read back in the owner console's Usage tab. Off while everything here is blank: nothing is attached and nothing is sent. On, it counts which commands ran, how they ended and how long they took, the servers the bot joins and leaves, and its own REST and shard health. Never message text. Nothing here can stop the bot starting: a wrong value is a warning in the log. docs/analytics.md has both ways to run it, Railway included. The simplest: `true` runs the Shardlens collector inside the bot and keeps everything in the MongoDB above, in collections starting shardlens_. Nothing else to run or keep, and the history survives every redeploy. It needs MongoDB 7.0 or newer; Atlas, its free tier included, runs 8.0. |
| `SHARDLENS_PORT` | Optional. The port the collector inside the bot answers the owner console on, from this machine only, where its own dashboard opens too. Blank is 8080. `npx shardlens dashboard --port 8081` in this folder opens that dashboard on any computer with the bot's .env. |
| `SHARDLENS_AUDIT_KEY` | Optional. Who ran what, for the collector inside the bot: 32 random bytes from `openssl rand -base64 32`. Blank keeps everybody hashed. Keep a copy: the names it has recorded cannot be read without it. |
| `SHARDLENS_URL` | Or a collector you run elsewhere, for a bigger bot: `npx shardlens init --domain <your domain> --app-id <your application ID> --identify-users` writes one, and the bot.env it writes holds the first two of these. All four are ignored while SHARDLENS_MONGODB is true. The collector's address. HTTPS, or plain HTTP to localhost only. |
| `SHARDLENS_INGEST_KEY` | The collector's ingest key, starting slk_ingest_. It can send events and read nothing. |
| `SHARDLENS_READ_KEY` | The collector's read key, starting slk_read_, which the owner console reads its analytics with. The bot keeps it and never hands it to a browser. It reads counts and nothing else: it cannot see who ran what. |
| `SHARDLENS_ACTIVITY_KEY` | Optional. The collector's activity key, starting slk_activity_, which lets the owner console show who ran what. Only the bot's owners see it, and the collector records every read. It needs collector 1.2 or later in audit mode; `npx shardlens keys --scope activity` makes one, which the collector needs too. Usage → Setup says what is missing. |
| `TESTIFY_CONFIG` | Where `testify.config.json` is, when it is not beside this file: on a Railway volume, say. Blank looks beside it, which is what you want almost always; docker-compose.yml sets this itself. The file holds your links, who runs your copy and the default prefix — see docs/customising.md. |
| `TESTIFY_CONFIG_JSON` | The same settings as that file, as its JSON text on one line, for a host with nowhere to put a file, such as Railway's Variables tab. When it is set, no file is read. |
