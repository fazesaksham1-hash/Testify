# Testing and style

Running the checks, writing tests that can fail, and the lint and format rules.


# Running, testing, verifying

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `npm run dev`            | Development bot with hot reload                                       |
| `npm run dev:all`        | Bot and dashboard together — see [the dashboard](dashboard/README.md) |
| `npm start`              | Production bot from `dist/`                                           |
| `npm run build`          | shared → `tsup` to `dist/` → dashboard. `tsc-alias` rewrites `@`s     |
| **`npm run check`**      | **typecheck → lint → format:check → test. Run before every commit.**  |
| `npm run typecheck`      | `tsc --noEmit`                                                        |
| `npm run lint`           | ESLint via `scripts/lintRunner.ts` (errors fail, warnings never do)   |
| `npm run lint:fix`       | Same, with `--fix`                                                    |
| `npm run format`         | Prettier write                                                        |
| `npm test`               | Jest                                                                  |
| `npm run test:coverage`  | Jest with the 75/75/75/75 thresholds enforced                         |
| `npm run test:watch`     | Jest watch                                                            |
| `npm run docs:commands`  | Regenerate `docs/commands.md`                                         |
| `npm run i18n:commands`  | Regenerate `assets/locales/commands/en.json`, what translators read   |
| `npm run docs:images`    | Redraw the card images in `docs/images/bot/` from the real renderers  |
| `npm run music:setup`    | Fetches yt-dlp into `bin/`, and reports whether FFmpeg is there       |
| `npm run secret`         | Generate `DASHBOARD_SESSION_SECRET`. `-- --write` puts it in `.env`   |
| `npm run commit`         | Guided commit wizard (enforces the message format)                    |
| `npm run release:bump`   | Writes a version into the five files a release bumps                  |
| `npm run commands:clear` | Deregister all application commands                                   |
| `npm run db:wipe`        | Destructive. Asks development or production, then which collections   |
| `npm run db:wipe:dev`    | The same, against `.env.development`'s database without asking        |
| `npm run audit`          | `better-npm-audit --level high`, reading `.nsprc`                     |

## The verification discipline — this part matters

`npm run check` passing is **necessary but not sufficient**. A broken loader glob compiles perfectly, passes
every test, and registers nothing. Several real bugs in this repo's history were invisible to the type checker.
So after any change to the loader, the build, file names, or a `define*` contract, also:

**1. Build and smoke-test the loader against the real `dist/`:**

```bash
rm -rf dist && npm run build
cat > loadcheck.cjs <<'EOF'
const { loadEverything } = require("./dist/core/loader.js");
const { Collection } = require("discord.js");
const stub = { commands:new Collection(), prefixCommands:new Collection(), aliases:new Collection(),
 buttons:new Collection(), modals:new Collection(), selects:new Collection(), contextMenus:new Collection(),
 messageHandlers:[], on:()=>stub, once:()=>stub,
 logger:{debug(){},info(){},warn(){},error(){},trace(){}} };
console.log(loadEverything(stub));
console.log("buttons:", [...stub.buttons.keys()].sort().join(", "));
console.log("aliases:", stub.aliases.size);
EOF
node loadcheck.cjs; rm -f loadcheck.cjs
```

Expect counts that match what you expect, and no missing handler. This has caught more real breakage than the
test suite has.

**2. Check `dist/` has no unrewritten aliases.** `tsup` runs with `bundle: false`, so esbuild does **not**
rewrite `@core/…` specifiers; `tsc-alias` does, in `onSuccess`. If that breaks, `dist/` will not start.

```bash
grep -rl 'require("@core\|require("@lib\|require("@commands' dist   # must find nothing
```

`@napi-rs/canvas` and other real scoped packages will still show up in a looser grep — that is fine.

**3. If you touched dependencies, prove a clean install works:**

```bash
rm -rf node_modules && npm ci
```

`npm install` and `npm ci` disagree about lockfiles in ways that only show up in CI. A malformed lockfile once
broke CI with `EUSAGE` while local `npm install` was perfectly happy.

**4. If you added an enforcement test, prove it can fail.** Introduce the violation, watch the test go red,
then revert. A convention test that passes vacuously is worse than none, because it grants false confidence.

# Testing

`tests/` mirrors `src/`. Tests drop the source suffix (`shopScreen.util.ts` → `shopScreen.test.ts`).
`tests/setup.ts` runs via `setupFilesAfterEnv` and empties every module-level cache between tests, but only in a suite
that loaded the module: loading discord.js and Mongoose just to empty a cache cost most of a second per suite, half of
the whole run. A new cache adds its reset to the list there. Coverage thresholds are **75% statements / lines /
functions / branches**, enforced by `npm run test:coverage` in CI. No git hook runs the tests.

Shared harness in `tests/helpers/` (these are not tests):

- **`mocks.ts`** — `createMockInteraction()`, `createMockMessage()`, `createMockClient()`, `createMockModel()`.
  Every method is already a `jest.fn()`, `overrides` spread last, and the factories are typed so a mock that
  drifts from the real Discord shape is a compile error. `createMockModel` is `hasOwnProperty`-aware so an
  override of `null`/`0`/`false` is honoured rather than falling through to the default.
- **`mongo.ts`** — `mongodb-memory-server-core` setup. The core package runs no install script, so `npm ci` fetches
  no MongoDB; the first test run does, into `~/.cache/mongodb-binaries`, where every later run and checkout finds it.
- **`containers.ts`** — `idsOf()`, `buttonsOf()`, `textOf()` for walking a Components V2 tree. A container nests
  sections inside containers and buttons inside sections, so asserting on one means walking it.
- **`apiHarness.ts`** — `ask()` against the real app, and for a route mounted on its own, `withSession()` for the
  context the middleware would set and `answerLikeTheApp()` for the boundary's own error mapping (`asProblem`).

What good tests here look like:

- **Test the pure renderer, not the handler.** That is the whole reason panels are split in two.
- **Name the behaviour, not the implementation** — `"disables Use on an item that cannot be used"`.
- **A comment above a test should explain _why it matters_**, ideally naming the bug it prevents.
- **Cover the degenerate cases**: empty list, page past the end, stale id, zero quantity, someone else's data.
- **Inject randomness** (`useItem(..., roll)`) rather than fighting it.
- **A test must be able to fail.** If you add an enforcement test, prove it goes red.
- **A test earns its place by checking something no other test does.** The suite went from 7,253 tests to 3,469 by
  removing every test that covered no line or branch the rest did not, except a test that pins what coverage cannot
  see: a doc comment naming a bug, an axe check, nobody pinged, an ephemeral reply, a Discord limit, a refusal or a
  security rule. Add the test that covers the new branch rather than a fifth variant of one already there, and put a
  table of cases in one test that names every failing row, not in an `it.each` that is a test per row.
- **Every test runs on Windows, macOS and Linux.** Build an expected path with `join` and `delimiter`, never a POSIX
  literal. A fake binary is a script Node runs, because Windows cannot execute a `#!/bin/sh` file —
  `musicSource.test.ts` shims `spawn` to run a `.cjs` path with `process.execPath`. Pin `process.platform` around a
  branch that acts on the machine, or `devAll.test.ts` would run `taskkill` against a real pid.
- **A suite whose dependency is missing must _skip_, not pass.** `describeWithMongo` decides between `describe`
  and `describe.skip` **before the suite is built**, from a database started once in Jest's `globalSetup`. The
  previous shape discovered it in `beforeAll` and returned early from each test instead — so a run without
  MongoDB reported **41 passing tests that asserted nothing**, and a mutation replacing an atomic `$inc` with
  `$set` survived all of them. `tests/core/conventions.test.ts` refuses the early-return pattern, and CI sets
  `REQUIRE_DB_TESTS=1` so a runner that cannot start a database fails rather than going quietly green.
- **The test database never runs MongoDB's TTL sweep.** `mongoGlobal.ts` starts it with `ttlMonitorEnabled=false`,
  because fixtures carry fixed dates: the command run log's are dated 1 August 2026, so they expired on 31 August
  and the sweep, which runs once a minute, deleted them partway through a test on CI. A test checks that an expiry is
  set, never that MongoDB acted on it, and `testDatabase.test.ts` pins the setting.
- **A suite connects through `connectOptions`, which hands the driver Node's `os`.** Driver 7.9 loads `os` with a
  dynamic `import()`, which Jest refuses without `--experimental-vm-modules`; the driver swallows that, sends the
  server empty client metadata, and the server refuses every connection, so all 39 database suites failed on CI after
  the Mongoose 9 upgrade while the bot itself, in plain Node, connected fine. `testDatabase.test.ts` reads the
  handshake from a server that answers nothing, so it runs with no MongoDB and was proved to go red.
- **A worker's database outlives each suite.** Every test starts on emptied collections, but the database is not
  dropped between suites, because dropping it made the next suite build every collection and index again: 464
  collection creations a run instead of 137, and on the Windows runner five suites once timed out together while
  building them.
- **On CI every worker's database is built before the first suite.** Building collections during the run still
  stalled the shared server: one `deleteMany` on a single collection outlasted its 20-second hook while two other
  workers built theirs. So when Jest knows it is on CI (`globalConfig.ci`, which the `CI` variable sets),
  `mongoGlobal.ts` runs `buildTestDatabases.ts` under tsx — the schemas import `@config` aliases, which Node alone
  cannot resolve there — and it creates every model's collection and indexes in each worker's database, one database
  at a time: 186 collections before the run, none during it, about 3 seconds on Linux. A local run builds lazily, so
  one test file pays for one collection rather than for every worker's. A builder that fails is fatal under
  `REQUIRE_DB_TESTS`, since the run would quietly be back to stalling, and a warning elsewhere. The emptying hook has
  the setup hook's 60 seconds, because a stall on the shared server is not the suite's doing.

**Mutation is how you find a test that cannot fail.** Coverage says a line ran, never that anything checked it.
Changing one operator and re-running the suite that should care is the only cheap proof: it is what found the
`$inc` gap above, and it cleared `checks.ts`, `csrf.ts`, the `returnTo` schema and the command runner's
allowlist in the same pass.

> [!NOTE]
> When a test disagrees with the code, **the code is not automatically wrong.** Three times in this repo's
> history the test was the thing at fault: `humanisePermission` lowercases deliberately,
> `buildSlashCommand` does not reorder required options, and pets deliberately cost more to feed than they earn.
> Read the code and decide which is right before changing either.

# Lint, format, style

**Prettier is fully decoupled from ESLint** — `eslint-config-prettier` last, no `eslint-plugin-prettier`.
`.prettierrc` is exactly:

```json
{ "useTabs": true, "printWidth": 120, "trailingComma": "all", "arrowParens": "always" }
```

`eslint.config.mjs` is a flat config with type-aware rules via `projectService`. The ones that shape the code:

| Rule                                          | Why                                                          |
| --------------------------------------------- | ------------------------------------------------------------ |
| `no-console: "error"`                         | Use `client.logger`. Off in `scripts/` and tests.            |
| `no-floating-promises`, `no-misused-promises` | An un-awaited registration once raced `client.login()`       |
| `import-x/order`                              | Node builtins → packages → aliases, alphabetical             |
| `import-x/no-cycle` (`maxDepth: 6`)           | Barrels plus cross-references make cycles easy               |
| `switch-exhaustiveness-check`                 | Adding a shop section becomes a compile error, not a bug     |
| `no-restricted-syntax`                        | Bans bare `new EmbedBuilder()` outside the three embed files |
| `no-extraneous-dependencies`                  | The original resolved packages through transitive hoisting   |

**Every text file is LF on every OS**, which `.gitattributes` enforces rather than `.editorconfig` requests. Git
for Windows checks files out as CRLF by default, and a CRLF clone fails `format:check` on every file and breaks
the husky hooks, whose shebang line then ends in a carriage return.

**Every override in that config carries a comment explaining why.** Keep that — an unexplained override rots.

`scripts/lintRunner.ts` drives the ESLint Node API: colourised per-file report, and **exits non-zero on errors
only — warnings never fail the build.** `--cache` reuses results by content (`LINT_CACHE`), and is off by default:
ESLint judges each file on its own while the type-aware rules read others, so adding a shop section can break the
`switch-exhaustiveness-check` in a file nobody touched, and a cached result for that file would hide it.

## Code

- **No number Discord defined.** discord.js exports an enum for nearly everything — `ButtonStyle.Primary`, not
  `1`; `AutoModerationRuleEventType.MessageSend`, not `1`. A duration is a named constant in `constants.ts`, never
  an inline `86400000`.
- **Async is awaited, all of it.** `await Promise.all(items.map(fn))`, never `items.forEach(async …)`, which awaits
  nothing. A loop that runs in order says why.
- **Every repeating timer goes through `TimerRegistry`** on the client, so shutdown can clear it, a job cannot
  overlap its own previous run, and a failure is reported under `JOB_<NAME>`.
- **A regex that reads what people type runs in one pass.** The link filter reads every message the bot sees, in
  every server, and its old pattern took five seconds over one long run of `a-`. `containsLink` needs one letter
  before the domain rather than a run of them, and `parseDuration` refuses anything longer than a real length.

## Comments

**This is a standing instruction for the repo: do not write AI-flavoured commentary.** The default is no comment.
Fewer, shorter, and only where the code genuinely cannot speak for itself.

Hard rules:

- **One sentence.** A doc comment is `/** … */` on a single line unless a second sentence is truly load-bearing.
  Multi-paragraph blocks are for `docs/conventions/`, not for source files.
- **Never narrate the change.** No "the original did X", "this used to be Y", "three fixes failed before this".
  That is what `git log` is for, and it rots the moment the code moves on.
- **Never restate the identifier.** `/** Formats a number. */` above `formatNumber` earns nothing and is deleted
  on sight.
- **Never explain your own reasoning to the reader.** "The panel is an ordinary message, so the permission is the
  gate" is a note to a reviewer, not a comment.

What still earns one:

- A constraint a reader could not infer, stated flatly:
  `// A V2 message cannot carry an embed, so the confirm row goes inside the container.`
- A magic value or an API quirk: `// 10026 is "unknown ban" — already unbanned, which is not a failure.`
- A one-line file header saying what the module is for.
- A `/** */` above a test naming the bug it pins.

Match the surrounding density. Measured over non-blank lines with tests excluded: `dashboard/src` sits at
**0.7%** comment lines, `src/` at **4.0%** and `shared/src` at **7.3%**. The higher figures in `src/api/` and
`shared/` are deliberate, because a security constraint and a two-surface contract are exactly the things a reader
cannot infer. Outside those, a new file well above the local figure is a signal to cut rather than a sign of
thoroughness. `npm run check` will not catch a comment that only restates its identifier; read it back and ask
what the signature already said.
