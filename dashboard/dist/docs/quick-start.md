# Quick start

From a fresh clone to a running bot in a few commands.


## Quick start

To run your own copy, you need:

- [Node.js](https://nodejs.org) 24.11 or newer, and [Git](https://git-scm.com/downloads)
- A bot application and its token from the [Discord Developer Portal](https://discord.com/developers/applications),
  with the **Server Members** and **Message Content** intents turned on
- A MongoDB database. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) has a free tier

Then, in a terminal:

```bash
git clone https://github.com/Kkkermit/Testify.git
cd Testify
npm ci                   # installs the bot's dependencies
npm run setup -- --dev   # asks for your token, IDs and database, and writes .env.development
npm run dev              # starts the bot, and restarts it when you change a file
```

Never share your `.env` files: they hold your bot's token and your database password.

**Doing this for the first time?** [Setting up Testify](docs/setup.md) explains every step, from creating the bot in
Discord to running it for your servers. To run it in Docker instead, see
[Running it in Docker](docs/setup.md#running-it-in-docker).
