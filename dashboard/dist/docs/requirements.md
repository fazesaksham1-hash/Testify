# Requirements

Node.js, MongoDB and the systems it is tested on.


## Requirements

You need:

- A computer running Windows 10 or 11, macOS or Linux. A Raspberry Pi works with a 64-bit operating system.
- [Node.js](https://nodejs.org) 24.11 or newer, which runs the bot.
- [Git](https://git-scm.com/downloads), which downloads the code.
- A Discord account and a server you can add bots to. A new, empty server of your own is the easiest place to start.
- A MongoDB database, where the bot keeps its data. The free tier of MongoDB Atlas is enough.

### Operating systems

| Operating system        | Works | Notes                                                                      |
| ----------------------- | :---: | -------------------------------------------------------------------------- |
| Windows 10 / 11         |  Yes  | The scripts work in Command Prompt and PowerShell                          |
| macOS                   |  Yes  | Apple Silicon and Intel                                                    |
| Linux (Ubuntu / Debian) |  Yes  | What CI runs on                                                            |
| Linux (Fedora / Arch)   |  Yes  |                                                                            |
| Linux (Alpine)          |  Yes  | Run `apk add --no-cache python3 make g++` first, for the native modules    |
| Raspberry Pi            |  Yes  | Use a 64-bit operating system. The image library only ships arm64 binaries |

### Node.js

| Version        | Works       | Notes                                                 |
| -------------- | ----------- | ----------------------------------------------------- |
| 22 and older   | No          | `npm ci` warns with `EBADENGINE`                      |
| 24.11 or newer | Recommended | The version in `.nvmrc`, and the one CI tests against |
| 25             | Yes         | Works, but CI doesn't test it                         |

Check your version with `node -v`. If you need several versions side by side, [nvm](https://github.com/nvm-sh/nvm)
(or [nvm-windows](https://github.com/coreybutler/nvm-windows)) installs them, and `nvm use` in the project folder picks
the right one from `.nvmrc`.
