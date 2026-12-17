# Branches and CI

Commits, branches, pull requests and the pipelines that check them.


# Committing and branching

**Format: `type: Capitalized subject`.** No scopes, no bodies, no `!`, no trailers. Enforced by a `commit-msg`
hook running commitlint — not by asking nicely. Eleven types:

| Type       | Meaning                             |
| ---------- | ----------------------------------- |
| `feat`     | A new feature                       |
| `fix`      | A bug fix                           |
| `docs`     | Documentation changes               |
| `style`    | Code style (formatting, etc)        |
| `refactor` | Refactoring with no feature change  |
| `perf`     | Performance improvements            |
| `test`     | Adding or updating tests            |
| `chore`    | Maintenance, dependency updates     |
| `add`      | Adding new features or files        |
| `update`   | Updating existing features or files |
| `remove`   | Removing features or files          |

`add`, `update` and `remove` are house-style extensions beyond Conventional Commits.

```
feat: Added Components V2 panels for economy and audit logging
fix: Try every unencrypted SoundCloud transcoding before failing
remove: Removed the music system
refactor: Renamed command files from slash to command
```

`npm run commit` is a guided wizard. It uses `execFile("git", ["commit", "-m", msg])` with an argv array — never
interpolate a message into a shell string, or a `"`, backtick or `$` breaks or injects. It refuses a header past
100 characters as the subject is typed, from the same rules `commitlint.config.mjs` holds, so a message is never
written only for the hook to turn it away.

**Hooks:**

| Hook         | Runs                                |
| ------------ | ----------------------------------- |
| `pre-commit` | `npm run typecheck` + `lint-staged` |
| `commit-msg` | `commitlint`                        |

`lint-staged` runs ESLint and Prettier on the staged files and nothing else. `typecheck` is in `pre-commit` because
staged-only linting cannot see a type error introduced in an unstaged file. There is no `pre-push` hook: the tests
run in CI, not on the way out of somebody's machine.

**`main` is what runs; `develop` is where work lands.** `main` is protected and is the code deployed to the bot,
so nothing is pushed to it directly. Every change is a pull request into `develop`, and every few days a release
pull request from `develop` into `main` ships what has gathered there.

**Every piece of work gets its own branch, cut from the latest `develop`:** `testify/<type>-<nn>`, where the type
says what the work is and the number counts up per type, two digits until it needs three.

| Type      | For                                       | Example              |
| --------- | ----------------------------------------- | -------------------- |
| `feature` | A new feature, or a change to one         | `testify/feature-01` |
| `bugfix`  | A bug fix                                 | `testify/bugfix-01`  |
| `chore`   | Dependencies, CI, tooling and maintenance | `testify/chore-01`   |
| `docs`    | Documentation only                        | `testify/docs-01`    |

The next number is one past the highest that type has used, counting the pull requests as well as the remote
branches, because a merged branch may since have been deleted. A branch is never reused once its pull request has
merged; follow-up work takes the next number.

```bash
git fetch origin develop
git checkout -b testify/bugfix-02 origin/develop
```

Push with `git push -u origin <branch>`; on a network failure retry up to four times with exponential backoff
(2s, 4s, 8s, 16s).

**Do not open a pull request unless explicitly asked**, and when asked, open it against `develop` — never `main`,
which only takes the release pull request.

**Before committing:** `npm run check`, plus the loader smoke test from [running, testing and verifying](verifying.md) if you
touched loading, naming or the build. Regenerate `docs/commands.md` if the command surface changed. Commit related
work together — a rename sweep is one mechanical commit, not 100.

# CI

`.github/workflows/ci.yml` — five jobs (`check`, `test`, `dashboard-test`, `build`, `audit`), triggered on
`branches: ["**"]` for push so a feature branch is verified before a PR exists. Node version comes from `.nvmrc`, not a
hardcoded string. **`test` and `dashboard-test` run on Windows**, side by side and each against its own coverage
threshold, because that is what most people clone this onto; Linux and macOS are tested every night. The `build` job
**verifies the `dist/` artifact**, which is what catches the unrewritten alias problem. Four things about it are
load-bearing:

- **A pull request from a branch here runs nothing of its own.** The push already checked that commit, and its checks
  show on the pull request, so every job asks `head.repo.fork` and only a fork's pull request runs. Without it each
  push to a branch with an open pull request ran the whole workflow twice.
- **Only `test` runs install scripts.** `musicVolume.test.ts` runs the real FFmpeg, and skips itself when
  `ffmpeg-static` has none, so a script-free install there would quietly drop it. The other four install with
  `--ignore-scripts`, each proved to pass that way from a clean checkout with no `shared/dist`.
- **The type check starts from the last run's state** (`--incremental`, kept in `node_modules/.cache/tsc`), restored
  from any earlier commit, because `tsc` re-checks everything a change can reach. An error in an untouched file, and
  one left unfixed between runs, were both proved to still be reported. Cold 55 seconds, warm 6.
- **Lint results are reused only for an identical tree.** The cache key hashes every linted file, configuration and
  the lockfile, with no fallback key, for the reason under `lintRunner.ts` above; a re-run or a docs-only push lints in
  seconds, and any code change lints everything. The test MongoDB is cached in `~/.cache/mongodb-binaries` too.

`.github/workflows/nightly.yml` — `cron: "37 3 * * *"` plus `workflow_dispatch`, four jobs: `unit-tests` on
Windows, Linux and macOS, `npm-audit`, `snyk` (`continue-on-error: true`, so a transient 403 cannot raise a false
alarm, and skipped with a notice while the `SNYK_TOKEN` secret is unset, since it can only answer 401 without one;
it runs the CLI from npm, because Snyk's own action pulls a Docker image and Docker Hub answering 500 failed it), and
`notify-on-failure` which opens a labelled issue. Permissions default to `contents: read` at the top and are
escalated to `issues: write` on that one job only. **The schedule sits off the hour on purpose.** At `0 0 * * *` the
runs started two and a half hours late and then stopped arriving at all for three weeks, while the workflow still
showed as active: GitHub delays scheduled runs at the start of an hour, when its queue is busiest, and drops them
under enough load. A schedule only takes effect from `main`, so a change to it waits for the next release.

`.github/workflows/prepare-release.yml` — **a release is prepared from Actions → Prepare release, with the
version.** It refuses a version that is not newer than `develop`'s or is already tagged, and a `develop` with nothing
new, then cuts the next `testify/chore-<nn>`, merges `main` into it, writes the version into the five files every
release bumps — the three manifests, the lockfile's four version fields and the bug report's placeholder — and opens the
bump into `develop` and the release pull request into `main`, or rewrites the one already open, with notes drafted from
the titles of the pull requests merged since the last release, sorted by branch type. `scripts/release.ts` holds every
rule it applies, and `npm run release:bump -- <version>` is the same bump by hand. Three things about it are
load-bearing:

- **A push or a pull request made with the job's own token starts no workflow**, so it starts CI on the bump branch
  itself (`gh workflow run`, which is all `actions: write` is for). The release pull request's image check runs once
  the bump merges, because that merge is a person's push.
- **It needs "Allow GitHub Actions to create and approve pull requests"** under Settings → Actions → General. Without
  it the step fails naming the setting and the compare link to open the pull request by hand.
- **It decides nothing.** Merging stays a person's call, bump first, and the drafted notes are titles, so they are
  rewritten for the people running the bot before the release merges. GitHub offers a manual workflow only from the
  default branch, so a change to it takes effect once it reaches `main`.

`.github/workflows/release.yml` — **a push to `main` is a release.** Two jobs, each with only the permission it
needs:

- **`release` tags and publishes it.** It reads the version from `package.json` and, when `release/v<version>` does
  not exist yet, creates the tag and a GitHub Release named `v<version> Testify` on the pushed commit. The text is
  the merged release pull request's `## Release notes` section, up to the next level-two heading, so a release pull
  request is written with that section; without one GitHub's generated notes stand in. A push whose version is
  already tagged releases nothing, so **bumping the version is what makes a release**, and the bump pull request is
  what has to merge before the release pull request.
- **`image` publishes `ghcr.io/kkkermit/testify`** for `linux/amd64` and `linux/arm64`, tagged with the version,
  `latest` and `sha-<commit>`, with layers cached in GitHub's cache. A pull request into `main` builds the `amd64`
  image without publishing it, so a broken `Dockerfile` fails the release pull request rather than the release. The
  `Dockerfile`'s first stage runs on `$BUILDPLATFORM`, since everything it hands on is JavaScript and CSS, so only
  the second stage is emulated for `arm64`; the second picks yt-dlp's build for `$TARGETARCH`.
  `docker-compose.image.yml` runs the published image in place of a local build (`build: !reset null`).

`.github/workflows/wiki.yml` — **the GitHub wiki is `docs/wiki/`, published.** A push to `main` that touches the
folder, or a manual run, copies it into the repository's wiki with the job's own token and commits only when a page
changed, so a page edited on GitHub is overwritten by the next run. GitHub makes the wiki's repository only when its
first page is saved in the browser; until then the job fails saying so. The wiki is a map that links into `docs/`, the
README and the website rather than repeating them, and `tests/config/wiki.test.ts` holds it to the code: it fails on a
link to a wiki page, section, repository file, help article, docs page or website route that does not exist, on a
page missing from `_Sidebar.md`, and on an invite in the wiki or the README asking for other permissions than
`INVITE_PERMISSIONS` — the README's once asked for Administrator. Each check was proved to go red.

**Suppressions expire, and `tests/config/suppressions.test.ts` is what makes that true rather than a wish** —
it fails on an active entry with no reason, no fixing version, a lapsed expiry, or one more than a year out.
`.nsprc` and `.snyk` each require three things: a written reason, the version that
fixes it, and a hard expiry — so a suppression cannot rot silently into a permanent blind spot. When no fixed
release exists, the entry says `no fixed release yet` rather than inventing a version, and must then expire within
90 days, because there is nothing else to prompt a second look. Every `overrides`
pin in `package.json` needs the same treatment.
