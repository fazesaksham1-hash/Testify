"use strict";
var import_server = require("./api/server.js");
var import_static = require("./api/static.js");
var import_env = require("./config/env.js");
var import_instance = require("./config/instance.js");
var import_brand = require("./core/brand.js");
var import_client = require("./core/client.js");
var import_loader = require("./core/loader.js");
var import_logger = require("./core/logger.js");
var import_shutdown = require("./core/shutdown.js");
var import_connection = require("./database/connection.js");
var import_bot = require("./lib/bot/index.js");
var import_shared = require("@testify/shared");
async function main() {
  const env = (0, import_env.loadEnv)();
  const instance = (0, import_instance.instanceFile)(env);
  (0, import_instance.loadInstance)(env);
  const logger = (0, import_logger.createLogger)(env.LOG_LEVEL, process.stdout.isTTY === true || env.NODE_ENV === "development");
  const client = new import_client.TestifyClient(env, logger);
  (0, import_shutdown.handleProcessSignals)(client);
  const report = new import_bot.BootReport().stopWhen(import_shutdown.isShuttingDown);
  report.header({
    name: (0, import_brand.botName)(),
    version: (0, import_bot.botVersion)(),
    mode: env.NODE_ENV,
    node: process.version,
    platform: `${process.platform} ${process.arch}`
  });
  if ((0, import_bot.nodeTooOld)(process.version)) {
    report.note(
      "warning",
      "Node",
      `${process.version} is older than the ${import_bot.MINIMUM_NODE} this is tested on \u2014 update Node`
    );
  }
  report.note("done", "Settings", `read from ${(0, import_env.envFile)().name}${instance.exists ? ` and ${instance.name}` : ""}`);
  const { pulled } = (0, import_shared.switchedOff)(env.DISABLED_FEATURES);
  if (client.featuresOff.size > 0) {
    report.note("skipped", "Features", (0, import_bot.featuresLine)(import_shared.BOT_FEATURE_KEYS.filter((key) => client.featuresOff.has(key))));
  }
  for (const { feature, because } of pulled) {
    logger.info(
      { feature, because },
      `[FEATURES] ${import_shared.BOT_FEATURES[feature].label} is off too, because it needs ${import_shared.BOT_FEATURES[because].label}.`
    );
  }
  await report.step(
    "Database",
    () => (0, import_connection.connectDatabase)({ uri: env.MONGODB_URI, logger }),
    () => (0, import_bot.describeDatabase)(env.MONGODB_URI)
  );
  await import_bot.logArchive.start(client);
  await report.step(
    "Modules",
    () => (0, import_loader.loadEverything)(client, client.featuresOff),
    (counts) => `${String(counts.commands)} commands \xB7 ${String(counts.menus)} right-click \xB7 ${String(counts.buttons)} buttons \xB7 ${String(counts.events)} events`
  );
  await report.step(
    "Commands",
    () => (0, import_loader.publishCommands)(client),
    (count) => `${String(count)} registered in ${(0, import_loader.publishScope)(client)}`
  );
  const website = env.DASHBOARD_ENABLED || env.SITE_ENABLED;
  if (!website) {
    report.note("skipped", "Website", "off \u2014 set SITE_ENABLED=true to serve the landing page and docs");
  } else if (env.NODE_ENV !== "development" && !(0, import_static.dashboardBuilt)()) {
    report.note("warning", "Website", "the API will run, but the pages are not built \u2014 run npm run build");
  }
  if (await (0, import_bot.startShardlens)(client) !== null) report.note("done", "Analytics", (0, import_bot.shardlensLine)(client.lensTarget));
  (0, import_bot.exitOnFatalClose)(client);
  report.note("working", "Discord", "logging in\u2026");
  await client.login(env.DISCORD_TOKEN);
  if ((0, import_shutdown.isShuttingDown)()) return;
  if (website) {
    (0, import_server.startApi)(client, env).ready.then(() => report.note("done", "Website", (0, import_bot.websiteLine)(env))).catch(() => report.note("warning", "Website", "could not start \u2014 the reason is in the log above"));
  }
}
main().catch((error) => {
  if ((0, import_shutdown.isShuttingDown)()) return;
  (0, import_bot.printStartupFailure)(error);
  process.exit(1);
});
//# sourceMappingURL=index.js.map