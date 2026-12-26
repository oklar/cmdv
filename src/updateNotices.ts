import { invoke } from "@tauri-apps/api/core";
import { check } from "@tauri-apps/plugin-updater";

const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
// Also how soon a failed check is tried again.
const DUE_POLL_MS = 10 * 60 * 1000;
const CHECK_TIMEOUT_MS = 30 * 1000;

let lastCheckedAt = 0;
let notifiedVersion = "";

async function checkIfDue() {
  if (Date.now() - lastCheckedAt < CHECK_INTERVAL_MS) return;

  const update = await check({ timeout: CHECK_TIMEOUT_MS });
  lastCheckedAt = Date.now();
  if (!update) return;

  const { version } = update;
  await update.close();
  if (version === notifiedVersion) return;
  await invoke("notify_update_available", { version });
  notifiedVersion = version;
}

export function startUpdateChecks() {
  const run = () => void checkIfDue().catch(() => {});
  run();
  setInterval(run, DUE_POLL_MS);
}
