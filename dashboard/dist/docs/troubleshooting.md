# Troubleshooting

What to check when something does not work.


## Troubleshooting

| What you see                                     | What to do                                                                                                     |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `Your .env file needs attention`                 | The message lists the values that are wrong. Optional ones can be left blank                                   |
| `querySrv ECONNREFUSED`                          | Your network can't look up the Atlas address. Try another network, or Atlas's non-SRV connection string        |
| `MongoServerError: bad auth`                     | The database password is wrong, or `<password>` is still in the connection string                              |
| `Used disallowed intents`                        | Turn on the two privileged intents in the Developer Portal                                                     |
| `Maximum number of application commands reached` | There are more than Discord's 100 slash commands. Move some under a shared parent command                      |
| `EBADENGINE` during install                      | Your Node.js is older than 24.11. Install a newer one, or run `nvm use`                                        |
| Images have no text on them                      | The bot is in a container without fonts. Use this repository's `Dockerfile`                                    |
| `Sign in to confirm you're not a bot`            | YouTube is refusing the computer the bot runs on. Run `npm run music:setup`, or set `/play` to SoundCloud only |
| `ECANCELED`, or the bot keeps restarting itself  | The project is in a synced folder such as iCloud Drive. Move it, or rename the folder to end in `.nosync`      |

Still stuck? Ask in the [Discord server](https://discord.gg/xcMVwAVjSD) or
[open an issue](https://github.com/Kkkermit/Testify/issues/new/choose).
