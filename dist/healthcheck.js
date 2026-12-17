"use strict";
var import_env = require("./config/env.js");
var import_healthProbe = require("./lib/bot/healthProbe.util.js");
async function probe() {
  const url = (0, import_healthProbe.healthUrl)((0, import_env.loadEnv)());
  if (url === null) return true;
  try {
    const answer = await fetch(url, { signal: AbortSignal.timeout(5e3) });
    return answer.ok && (0, import_healthProbe.isHealthy)(await answer.json());
  } catch {
    return false;
  }
}
void probe().then((healthy) => {
  process.stdout.write(healthy ? "healthy\n" : "unhealthy\n");
  process.exit(healthy ? 0 : 1);
});
//# sourceMappingURL=healthcheck.js.map