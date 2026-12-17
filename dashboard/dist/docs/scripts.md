# Scripts

Every npm script, from starting the bot to wiping its database.


## The npm scripts

| Command                     | What it does                                                                     |
| --------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`               | Runs the bot from the source code, restarting when you save a file               |
| `npm run dev:all`           | Runs the bot and the web dashboard together                                      |
| `npm run build`             | Compiles the bot and the dashboard                                               |
| `npm start`                 | Runs the compiled bot                                                            |
| `npm run setup`             | Asks for your settings and writes `.env` (add `-- --dev` for `.env.development`) |
| `npm run check`             | Type check, lint, format check and tests: everything CI runs                     |
| `npm test`                  | Runs the tests                                                                   |
| `npm run test:coverage`     | Runs the tests and checks they cover at least 75% of the code                    |
| `npm run lint` / `lint:fix` | Lints the code, and with `:fix` corrects what it can                             |
| `npm run format`            | Formats every file with Prettier                                                 |
| `npm run commit`            | Writes a commit message in the project's format, step by step                    |
| `npm run docs:commands`     | Regenerates `docs/commands.md` from the commands                                 |
| `npm run docs:images`       | Redraws the card images in `docs/images/bot/`                                    |
| `npm run music:setup`       | Downloads yt-dlp into `bin/` and checks for FFmpeg                               |
| `npm run secret`            | Makes a dashboard session secret (`-- --write` puts it in `.env`)                |
| `npm run commands:clear`    | Removes every slash command the bot has registered with Discord                  |
| `npm run db:wipe`           | Asks which database, then which collections to empty. This deletes data          |
| `npm run db:wipe:dev`       | The same, for the database in `.env.development`                                 |
| `npm run audit`             | Checks the dependencies for known security problems                              |
