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


export async function checkForecast(env, scheduledTime, now = Date.now(), request = fetch) {
  const parts = new Intl.DateTimeFormat("en-GB", {timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(new Date(now));
  const hour = Number(parts.find(p=>p.type==="hour").value);
  if (hour < 2) return "before forecast window";
  const day = t => new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(t));
  const headers = {Authorization:"Bearer "+env.GITHUB_TOKEN,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"south-devon-wind-watchdog"};
  if (!env.GITHUB_TOKEN || !env.WATCHDOG_DB) throw new Error("Missing watchdog bindings");
  const root = "https://api.github.com/repos/dancollier-git/south-devon-wind";
  // Read main rather than dispatching collection for a Pages-only outage.
  const read = async name => {
    const url = root+"/contents/docs/"+name+"?ref=main";
    const rawHeaders = {...headers,Accept:"application/vnd.github.raw+json"};
    let res = await request(url,{headers:rawHeaders});
    // The existing fine-grained token only needs Actions write. Public archive
    // reads must also work if GitHub denies Contents access to that token.
    if (res.status === 403 || res.status === 404) {
      const {Authorization, ...publicHeaders} = rawHeaders;
      res = await request(url,{headers:publicHeaders});
    }
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Forecast archive HTTP "+res.status);
    return res.json();
  };
  const [f,a] = await Promise.all([read("forecast.json"),read("assessments.json")]);
  const stamp = Date.parse(f?.retrieved_at);
  const fresh = t => typeof t === "string" && /(?:Z|[+-]\d\d:\d\d)$/.test(t) && Number.isFinite(Date.parse(t)) && Date.parse(t)<=now && now-Date.parse(t)<86400000;
  const sameCollectionDay = t => fresh(t) && Date.parse(t)<=stamp && day(Date.parse(t))===day(stamp);
  const sources = f?.snapshots;
  const expected = ["marine", "wind"];
  if (fresh(f?.retrieved_at) && day(stamp)===day(now) && fresh(a?.generated_at) && stamp===Date.parse(a.generated_at) &&
      Object.keys(a?.locations ?? {}).sort().join(",")==="bigbury,south_milton" &&
      Array.isArray(sources) && sources.length===2 && expected.every(kind=>sources.some(s=>s?.kind===kind && s.location==="south_milton")) &&
      sources.every(s=>s.status==="ok" && sameCollectionDay(s.retrieved_at) && (s.kind!=="wind" || s.weather_status==="ok")) &&
      ["surf","tides"].every(k=>f.coastal?.[k]?.status==="ok" && sameCollectionDay(f.coastal[k].retrieved_at))) return "forecast fresh";
  const api = root+"/actions/workflows/wind.yml";
  const runs = await request(api+"/runs?branch=main&per_page=100",{headers});
  if (!runs.ok) throw new Error("Forecast runs HTTP "+runs.status);
  const body = await runs.json();
  if (!Array.isArray(body.workflow_runs)) throw new Error("Invalid forecast run list");
  if (body.workflow_runs.some(r=>r.status!=="completed" || now-Date.parse(r.updated_at)<GRACE)) return "forecast active or recently completed";
  await env.WATCHDOG_DB.prepare("CREATE TABLE IF NOT EXISTS watchdog (id INTEGER PRIMARY KEY, slot INTEGER NOT NULL)").run();
  const claim = await env.WATCHDOG_DB.prepare("INSERT INTO watchdog (id, slot) VALUES (2, ?) ON CONFLICT(id) DO UPDATE SET slot=excluded.slot WHERE excluded.slot > watchdog.slot").bind(Math.floor(scheduledTime/HOUR)).run();
  if (claim.meta.changes!==1) return "duplicate forecast hour";
  const dispatch = await request(api+"/dispatches",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({ref:"main"})});
  if (!dispatch.ok) throw new Error("Forecast dispatch HTTP "+dispatch.status);
  return "forecast dispatched";
}

export default {
  async fetch() { return new Response("Scheduled watchdog; no HTTP trigger.", { status: 404 }); },
  async scheduled(controller, env, ctx) {
    const report = async (label, run) => {
      try {
        console.info(label + ":", await run());
      } catch (error) {
        console.error(label + ":", error instanceof Error ? error.message : String(error));
        throw error;
      }
    };
    const results = await Promise.allSettled([
      report("Wind watchdog", () => check(env, controller.scheduledTime)),
      report("Forecast watchdog", () => checkForecast(env, controller.scheduledTime))
    ]);
    if (results.some(result => result.status === "rejected")) throw new Error("One or more watchdog checks failed");
  }
};


