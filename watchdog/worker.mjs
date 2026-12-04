const URL = "https://dancollier-git.github.io/south-devon-wind/latest.json";
const API = "https://api.github.com/repos/dancollier-git/south-devon-wind/actions/workflows/observations.yml";
const HOUR = 3600000;
const GRACE = 15 * 60000;

export async function check(env, scheduledTime, now = Date.now(), request = fetch) {
  const response = await request(URL + "?watchdog=" + now, { cache: "no-store" });
  if (!response.ok) throw new Error("Observation HTTP " + response.status);
  const data = await response.json();
  const stamp = data.observation_time;
  const observed = typeof stamp === "string" && /(?:Z|[+-]\d\d:\d\d)$/.test(stamp) ? Date.parse(stamp) : NaN;
  if (!Number.isFinite(observed) || observed > now) throw new Error("Invalid observation timestamp");
  if (now - observed <= HOUR) return "fresh";
  if (!env.GITHUB_TOKEN) throw new Error("Missing GITHUB_TOKEN secret");
  if (!env.WATCHDOG_DB) throw new Error("Missing WATCHDOG_DB binding");
  const headers = {
    Authorization: "Bearer " + env.GITHUB_TOKEN,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "south-devon-wind-watchdog"
  };
  const runs = await request(API + "/runs?branch=main&per_page=100", { headers });
  if (!runs.ok) throw new Error("GitHub runs HTTP " + runs.status);
  const body = await runs.json();
  if (!Array.isArray(body.workflow_runs)) throw new Error("Invalid GitHub run list");
  if (body.workflow_runs.some(r => r.status !== "completed" || (r.conclusion === "success" && now - Date.parse(r.updated_at) < GRACE))) return "collection active or recently completed";
  // Atomically claim this scheduled hour before dispatch. Retain the claim even
  // on ambiguous network failure: do not risk repeating a POST within this hour.
  const slot = Math.floor(scheduledTime / HOUR);
  await env.WATCHDOG_DB.prepare("CREATE TABLE IF NOT EXISTS watchdog (id INTEGER PRIMARY KEY, slot INTEGER NOT NULL)").run();
  const claim = await env.WATCHDOG_DB.prepare("INSERT INTO watchdog (id, slot) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET slot=excluded.slot WHERE excluded.slot > watchdog.slot").bind(slot).run();
  if (claim.meta.changes !== 1) return "duplicate scheduled hour";
  const dispatch = await request(API + "/dispatches", {
    method: "POST", headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ ref: "main" })
  });
  if (!dispatch.ok) throw new Error("GitHub dispatch HTTP " + dispatch.status);
  return "dispatched";
}

export default {
  async fetch() { return new Response("Scheduled watchdog; no HTTP trigger.", { status: 404 }); },
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(check(env, controller.scheduledTime).then(result => console.info("Wind watchdog:", result)));
  }
};

