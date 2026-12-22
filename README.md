# Current collection and reporting (December 2026)

This section supersedes older collection instructions below. One shared South Milton wind/weather forecast and one offshore marine forecast serve both spots. Swell Otter Bantham supplies modelled surf and regional tide predictions; Tides.watch Devonport is the tide fallback, with no correction. Prawle observations run separately hourly. The 05:00 UK ChatGPT report reads published forecast.json and assessments.json only, with main repository fallback; no independent provider requests. Check per-source timestamps and coverage. Modelled surf is not observed surf; Bantham is not South Milton. Local launch checks remain necessary. GitHub scheduled runs target overnight recovery, subject to scheduling delays.

## Fundicator wingfoil display calibration — owner baseline (6 December 2026)

This section sets the initial Fundicator display calibration; it supersedes the earlier statement that no starting numerical offset has been selected. It is an owner-approved **provisional estimate**, not statistically validated or an operational change to the collector.

- For the pilot, estimated Prawle sustained wind = raw shared wind forecast sustained knots + **4.0 knots**. Estimated Prawle direction = forecast direction + **0 degrees**, normalized modulo 360. Do not apply to gusts, observed Prawle readings, or actual beach wind. Preserve raw/modelled, estimated and measured values separately. These are initial display parameters, not a claim that every sector has that bias.
- Existing raw-model spot suitability rules remain the baseline: South Milton SW–W (225–270 degrees) below 13 NO GO, 13 to <16 WATCH, 16 to <18 GO candidate, >=18 strong candidate; W to NW add 0 to 3 knots linearly, holding +3 through 337.5 degrees; S/SSW (180 to <225) WATCH from 13 knots only, other sectors NO GO. Bigbury NE–SE (45–135 degrees) below 15 NO GO, 15 to <18 WATCH, >=18 GO candidate; unsupported sectors NO GO. Preserve existing tide, surf, daylight and launch gates; candidate never guarantees safe conditions. These are the existing config thresholds, not additional Prawle thresholds. Do not apply the +4 twice or silently reclassify raw model assessments.
- Opportunity ranking must consider all published qualifying windows, preserve underlying WATCH / GO candidate / strong candidate and show days 4–7 HEADS-UP as a separate confidence annotation. Surface the strongest candidate as well as the next marginal window when relevant. Regression example: 10 December 2026 South Milton 14:00–15:00 raw W 16.6 kn, gust 22.9, underlying GO candidate, estimated Prawle 20.6 kn; 09:00–12:00 WATCH. Do not hide the afternoon candidate behind earlier WATCH windows.
- Use Prawle-equivalent sustained wind for approved numerical gentleman bands where applicable (20–<23 Worth a look; 23–<26 A stiff breeze; 26–<32 Going off; 32–<39 Blowing old grannies' knickers; >=39 A hoolie / NO GO on the scale). Keep suitability distinct from the wind-strength artwork; hazardous/no-go reasons visible, never imply safety. Below 20 kn WATCH illustration mapping and SUP-specific mapping remain for owner review; do not invent an icon or claim no opportunity where a qualified WATCH exists. Unknown evidence is not unsuitable. Actual station card uses measured values without adjustment.
- Learn from archived pre-event forecasts matched to fresh valid Prawle observations, using the same predictor/model/location as the actual display input; distinguish shared South Milton forecast-to-Prawle transfer from historical Prawle-grid forecast-to-station accuracy. Stratify by forecast sector, strength, model and lead time; use independent weather events, counts, bias, uncertainty and holdout validation. Explicitly record proposed new offsets and supporting evidence in Insights; owner approval and versioned tests before operational changes. Review local suitability thresholds separately with actual beach/rider evidence rather than treating Prawle as on-water truth.

### Sector-limited dynamic calibration (owner direction, 6 December 2026)

Maintain separate speed and circular direction residual estimates for the relevant forecast sectors only: South Milton S–SSW (180–<225), SW–W (225–270), WNW–NW (>270–337.5); Bigbury NE–SE (45–135). The marginal southerly sector remains WATCH-only. Assign cohorts by raw forecast direction; do not pool unsupported directions or blend forecasts from different model/grid configurations. Initially use +4 kn and 0 degrees for each supported sector, with explicit provisional provenance. Recalculate candidate offsets as fresh paired evidence arrives, stratifying by lead time and strength; do not automatically promote poorly supported estimates or alter local suitability thresholds. Show sample counts, error/spread and candidate vs active offset; a new model starts a separate calibration history. No old-model bias is carried forward as a GFS correction.

Exploratory historical audit, 18 October–6 December 2026: 659 archived shared-wind snapshots (including failed/empty snapshots), matched to healthy nonzero NCI observations, one observation nearest each UTC hour within 30 minutes, latest forecast retrieved before both observation and forecast valid hour and within 24 hours of valid hour. Using observed average direction where supplied, circular signed direction mean and observed-minus-forecast sustained speed: archived best_match SW–W n=86, +15.5 kn/+5.7 degrees; WNW–NW n=86, +11.4 kn/-11.7 degrees; S–SSW n=54, +11.0 kn/+8.6 degrees; NE–SE n=203, +14.1 kn/+1.9 degrees. Some historical ECMWF IFS snapshots were separately classified and had only four relevant pairs. GFS Global sea-grid (5–6 December) NE–SE n=14 over two dates, +4.5 kn/-4.6 degrees, forecast speeds only 5.4–10.6 kn; no qualifying western sector pairs yet. Results are exploratory, not independent validation, not beach wind and not comparable matched-model skill tests. Keep +4/0 seed until representative GFS evidence and review; calculate ongoing updates independently of the old configurations.

This is a documentation baseline and implementation contract for Fundicator; no forecast collector, existing thresholds, live alert trigger, or scheduled workflow is changed by this entry.

### Approved Fundicator wind scale revision (6 December 2026)

This approved product design supersedes the earlier illustrative mapping and fixed raw-speed threshold proposal for future Fundicator implementation. The shared reference is sustained wind at Prawle (measured for station cards, estimated for forecasts). With the provisional +4 kn / 0 degree offset, the continuous bands are:

| Prawle sustained (kn) | Raw forecast at +4 kn | Wind assessment | Gentleman |
|---|---|---|---|
| <18 | <14 | NO GO, insufficient wind | Nothing doing |
| 18 to <20 | 14 to <16 | WATCH | Worth a look (new hand-to-brow illustration) |
| 20 to <23 | 16 to <19 | GO candidate | Just powered (previous Worth a look artwork unchanged) |
| 23 to <26 | 19 to <22 | GO candidate | A stiff breeze |
| 26 to <32 | 22 to <28 | GO candidate | Going off |
| 32 to <39 | 28 to <35 | GO candidate | Blowing old grannies’ knickers |
| >=39 | >=35 | NO GO, excessive wind | A hoolie |

20 kn Prawle is the owner's minimum GO wind reference (5 m wing / 1100 foil). For each relevant sector, use estimated Prawle = raw forecast + active learned offset; equivalent raw trigger = fixed Prawle threshold minus active offset. Do not apply a second correction to the measured station readings. Direction, tide, breaking surf, launch and safety gates override the wind-only classification; unknown data is not NO GO. Location-specific NW +3 and Bigbury threshold adjustments still require explicit review before replacing live assessment rules. SUP mapping remains unresolved. Keep the existing collector and alerting unchanged until implementation is separately reviewed and tested.

## Bantham SUP wind screening — provisional owner baseline (6 December 2026)

Owner-stated limits refer to actual on-water sustained wind, not measured or estimated Prawle headland wind. For initial screening only, use the **raw marine-area wind forecast** as a provisional proxy; do not apply the wingfoil +4 kn Prawle offset. Agreed direction mapping and maximum screening speeds: N–NE offshore 25 kn; E cross-offshore 15 kn; NW cross-shore 15 kn; SE–S and SW–W onshore/cross-onshore 10 kn. Preserve these as upper limits, not GO guarantees; strong offshore winds present particular risk. Exact sector boundaries, WATCH margins, swell/tide rules and final suitability are pending review. No production assessment changes in this documentation commit.

**Required on-site Insights reminder:** “Bantham SUP wind calibration — provisional. Current wind screening uses the raw forecast as a proxy for on-water conditions. Prawle may not represent offshore/sheltered beach wind. Review and refine when sufficient comparable forecast and Prawle observations have accumulated, separated by wind sector and model; corroborate the relationship to actual Bantham conditions with rider observations. Do not transfer the wingfoil offset automatically.” Display this as an open calibration task with evidence counts and owner review status; a station comparison alone cannot establish beach wind. Keep the reminder visible until reviewed; do not silently remove or apply a correction.

## Fundicator Bantham SUP surf scale — provisional product baseline (6 December 2026)

Owner approved the Certain death illustration and requested the suggested initial surf bands. These are personal forecast screening preferences for the experienced owner on a 9 ft SUP, not safety limits or universally valid rules. Use **modelled local breaking wave height** in feet, not offshore significant swell height. Preserve source, range and period; compare to observed surf through Observe. If a predicted breaking range straddles bands, use the more restrictive assessment and explain uncertainty; if missing or unusable return UNKNOWN unless an independent known NO GO gate applies.

| Breaking height | Surf-only assessment | Character |
|---|---|---|
| <0.5 ft | NO GO, insufficient surf | Nothing doing |
| 0.5 to <1 ft | WATCH | Worth a look |
| 1 to 3 ft inclusive | GO candidate | SUPpable |
| >3 to <4 ft | WATCH | Worth a look |
| >=4 ft | NO GO, excessive surf | Certain death |

Period modifier: <6 s NO GO for poor surf quality; 6 to <8 s WATCH at best; 8–12 s inclusive preferred; >12 s WATCH at best and NO GO for breaking height >=3 ft. Never upgrade a more restrictive existing status. Excessive surf maps to Certain death; insufficient surf or other known unsuitable weather/tide maps to Nothing doing, with explicit reason; missing required data remains UNKNOWN. A WATCH uses the approved hand-to-brow artwork. Retain all four SVGs as approved, including the final grimacing Certain death revision.

Retain the separate provisional wind-sector ceilings above (25/15/10 kn) as rejection thresholds, never safety endorsements. No automatic GO when offshore wind is forecast: RNLI recommends avoiding offshore wind; local safety assessment, tide/current, gusts, access, daylight, lifeguard warnings and actual conditions can veto any candidate. No Prawle offset for SUP. Owner confirms all tide states are eligible for surf screening; falling tide around mid-tide is preferred for ranking otherwise comparable opportunities. Display predicted tide height/state and rising/falling direction when available, with source/reference. Do not reject or downgrade solely because of tide stage; missing tide is labelled unknown context, not an automatic suitability failure. Actual unsafe currents, access or other hazards still veto candidates. Wind WATCH margins remain pending owner review; do not invent them. Preserve the Insights calibration reminder. Candidate classifications alone are not launch advice. Source: https://rnli.org/safety/choose-your-activity/stand-up-paddle-boarding.

Documentation only; no collector, alert, existing production rules or workflows changed. Codex should implement as configurable pilot preferences only after the remaining gates are resolved and boundary tests are added.

### Bantham breaking surf calibration — owner direction (6 December 2026)

Maintain two independent comparisons in Insights: (1) contemporaneous Swell Otter modelled breaking height minus owner-confirmed observed breaking height; (2) shared offshore marine forecast swell height/period/direction versus observed local breaking height. Offshore forecast is a reference predictor, not verified offshore measurement. Keep model, source, location, issue/retrieval timestamp, valid hour, tide prediction and lead time explicit; never assume offshore swell equals breaking height or perfect accuracy.

Observe should capture representative breaking wave face height in feet, optionally typical range and largest sets, time, exact break/location, observed or estimated precision, wave quality and relevant tide/current. Accept qualitative estimates (e.g. waist high) but do not silently convert them to precise feet; ask one relevant clarification if useful, preserve partial evidence. Match to archived pre-event forecast valid times, keeping observed and modelled values separate. For height accuracy, use only comparable measurement conventions. Compare Swell Otter error (signed observed minus predicted, MAE, spread), sample count and independent days, and learn offshore-to-breaking height relationship conditioned on swell direction, height, period and tide; distinguish source-specific models and lead times. Start with no learned surf correction and keep the published Swell Otter height as baseline. Use a transparent candidate local model versus baseline on held-out weather events; show uncertainty and coverage. Do not fit an arbitrary fixed offset or promote an unvalidated model. Owner review, versioned config and tests before applying a learned estimate to the breaking-height gate; retain raw and calibrated forecasts. Period and wind gates unchanged. Missing evidence remains UNKNOWN. Maintain an open Insights calibration task with sample counts and review state. No collector or production rules changed.

## Pages publication recovery (4 December 2026)

Both production workflows use `.github/actions/publish-pages/action.yml`. It grants the calling job read-only Actions artifact access, uploads a uniquely named artifact for each run attempt, waits up to six checks for artifact visibility, and retries Pages deployment once without repeating weather collection. It checks the public `latest.json` against the archived JSON; the forecast workflow separately verifies its forecast and assessment files. Publication failures remain visible as workflow failures.

For a publication-only recovery, use **Actions → Republish archived weather JSON → Run workflow** on main. It uses the existing `wind-publication` concurrency group and does not contact any weather provider. The hourly observation schedule remains at :23 and the existing overnight forecast schedule is unchanged.

The independent Cloudflare Worker `south-devon-wind-watchdog` checks public `latest.json` at :40 each hour and dispatches `observations.yml` only when the observation is older than 60 minutes, no collection is active or recently successful, and its persistent hourly dispatch claim succeeds. Its restricted GitHub token is a Cloudflare encrypted secret, never committed. Live dispatch and duplicate suppression were verified at 20:31–20:32 on 4 December 2026. [Pages recovery validation](https://github.com/dancollier-git/south-devon-wind/actions/runs/47420949397) subsequently verified all three published current JSON files against the archive. This is a bounded reliability improvement, not a guarantee against future platform outages.

## Two-path watchdog deployment (5 December 2026)

Cloudflare Worker `south-devon-wind-watchdog` now checks both Prawle observations and the daily forecast independently at :40 each hour. Forecast recovery begins at 02:00 Europe/London; it reads the archived main-branch JSON to avoid unnecessary collection for a Pages-only access problem, validates today's matching forecast/assessment timestamps and expected healthy sources, and dispatches `wind.yml` if recovery is due. Observation and forecast dispatches use separate atomic hourly claims in the existing D1 database. Both checks are awaited and log their results independently. The encrypted GitHub token, database binding, cron and existing GitHub schedules were preserved.

Fourteen offline tests passed, including recovery, restricted-token compatibility and duplicate protection. Cloudflare production version 2054c2c4 returned `Wind watchdog: fresh` and `Forecast watchdog: forecast fresh` at 07:45 GMT. Today's [successful forecast recovery run](https://github.com/dancollier-git/south-devon-wind/actions/runs/47489821720) produced matching public JSON at 06:37 GMT; wind, offshore swell, surf and tide sources were healthy. The public wind snapshot confirms the agreed GFS Global sea-grid configuration; offshore marine waves remain best_match. A forecast-recovery dispatch from the deployed Worker was not forced while the forecast was fresh; the stale-forecast branch was verified offline.

# South Devon wind

Hourly NCI Prawle Point wind observations, recorded by GitHub Actions and published as JSON with GitHub Pages.

- [Latest JSON](https://dancollier-git.github.io/south-devon-wind/latest.json)
- [Observation and failure history](https://dancollier-git.github.io/south-devon-wind/history.json)
- [Workflow runs](https://github.com/dancollier-git/south-devon-wind/actions/workflows/wind.yml)
- [Original NCI weather page](https://www.nci-prawlepoint.org.uk/weather-gauges/)

## Implementation

`weather.py` reuses the Python standard-library checker developed in the Codex workspace at `/workspace/weather-investigation/weather.py`. It performs one unauthenticated GET to https://nci-prawlepoint.org.uk/scripts/wx-data.php, the JSON endpoint used by the original page's JavaScript. No API keys, cookies, browser automation or image recognition are needed. TLS verification stays enabled. No retries are made.

`record.py` runs that checker and writes `docs/latest.json`, appending every attempt (including failures) to `docs/history.json`. Git tracks the history; Pages serves the committed JSON. History grows over time and may eventually need archiving. The test fixture is a genuine saved observation from 16 October 2026, used only for offline tests; it is never published as a new reading. No fabricated initial observations are included.

| JSON field | Source/meaning |
|---|---|
| `wind_speed_knots` | `wspeed`, 10-minute average sustained wind |
| `latest_wind_speed_knots` | `wlatest`, wind-speed dial reading |
| `gust_knots` | `wgust`, recent gust, labelled 10 minutes on original page |
| `direction_degrees` | `bearing`, direction dial bearing |
| `average_direction_degrees` | `avgbearing` |
| `dominant_direction` | `domwinddir`, summary compass direction |
| `observation_time` | `obstime`, normalized to UTC; original offset retained in `observation_time_raw` |
| `pressure_hpa` | `press`, barometric pressure in hPa (numerically equivalent to mb) |
| `pressure_today_low_hpa`, `pressure_today_high_hpa` | `pressTL`, `pressTH`, source-reported daily pressure range |
| `pressure_trend` | `presstrend`, source-reported text; trend interval is unspecified |
| `pressure_warnings` | Optional pressure validation warnings, separate from wind health |
| `retrieved_at` | Checker retrieval time |
| `age_seconds`, `stale`, `warnings` | Freshness and source quality at retrieval |
| `status` | `ok` or `warning` |
| `wind_alert` | True only for a fresh usable sustained reading >=20 knots |

The feed normally reports `windunit=kts`; supported alternate units are converted. Today's maximum gust (`wgustTM`) is not the recent gust. Freshness is calculated from the observation timestamp, not the HTTP response or `timeUTC`. Observations older than 600 seconds warn; missing timestamps have unknown freshness. Sensor faults and other warnings suppress wind alerts. A gust alone never triggers the sustained-wind alert.

Pressure fields are recorded from 12 November 2026 onward using the same feed request. Older history has no pressure fields and is not backfilled. Missing or invalid pressure values are null with separate `pressure_warnings`; they do not suppress otherwise valid wind alerts. Pressure freshness follows the station observation timestamp; independent sensor freshness and sea-level reduction are not verified. The current feed reports hPa-scale pressure; no pressure unit field is supplied.

A network/HTTP/parse failure is published as an error record instead of silently retaining an old reading as current. An unhealthy feed also fails the workflow after publishing its warning. When reading previously published JSON, recalculate age against the current time: `stale` describes the collection time and does not update itself. Check workflow status if the JSON has stopped changing.

## Schedule and permissions

The workflow runs at minute 17 of every UTC hour, on manual dispatch, and on relevant code pushes. GitHub schedules can be delayed or skipped and may be disabled after 60 days of inactivity in a public repository. This samples wind hourly; it cannot detect every threshold crossing between samples. `wind_alert` is machine-readable; this repository does not send push/SMS/email wind alerts. GitHub's own workflow failure notifications are separate.

Only the built-in `GITHUB_TOKEN` is used, with `contents: write` to record data, `pages: write` and `id-token: write` to deploy Pages. No personal token or NCI secret is stored. Pages must use the **GitHub Actions** build source; the `github-pages` environment must allow deployments from main.

Public accessibility does not establish an unrestricted data licence or quota. Use remains one direct feed request per workflow run; confirm acceptable use with NCI for broader redistribution. NCI's lookout is about 60 metres above sea level, so its winds can differ from conditions on the water. This project is not an official NCI service.

## Local use

Requires Python 3.12 (no third-party Python dependencies):

```sh
python weather.py                   # one live reading, no files written
python record.py                    # one live reading, update publication files
python -m unittest discover -s tests -v  # offline, no NCI requests
```

## Verified deployment

Verified on 17 October 2026 in [GitHub Actions run 39014537987](https://github.com/dancollier-git/south-devon-wind/actions/runs/39014537987). All seven offline tests passed, the runner fetched NCI directly, committed the observation, and deployed Pages successfully. Both public JSON endpoints returned HTTP 200 after deployment.

The genuine observation at 08:40:43 BST (07:40:43 UTC) reported sustained wind 10.4 knots, latest wind 10.4 knots, gust 14.8 knots and direction N / 355 degrees. It was 22.1 seconds old at collection, with no warnings and wind_alert=false. This is a historical validation example, not a claim about current conditions.

Initial setup encountered an integration permission denial for Pages administration. The owner enabled Settings → Pages → Source → GitHub Actions; the next workflow succeeded. No NCI access restrictions were encountered in the two runner fetches. This verifies functionality, not long-term uptime or weather measurement accuracy.

GitHub emitted non-blocking notices about older action Node.js targets (automatically run on Node 24) and an upcoming ubuntu-latest image migration. The validated run passed; maintain action versions and rerun checks as runner images change.

## On-demand checks

Manual triggering is already enabled by `workflow_dispatch` in the existing workflow. In GitHub, open **Actions → Record and publish wind → Run workflow**, select `main`, and run it. The same job, checker, history recording and Pages deployment are used for manual and hourly runs; manual dispatch does not change the schedule or thresholds.

From an already authenticated Codex environment with GitHub Actions write access:

```sh
gh workflow run wind.yml --repo dancollier-git/south-devon-wind --ref main
```

Wait for that specific new run to finish successfully, then read `latest.json` and confirm its observation timestamp is fresh. Do not assume an existing Pages response belongs to the requested run; compare its JSON to the record committed by that run. A manual observation may legitimately share a timestamp with the previous observation if the station has not yet updated. Avoid rapid repeated requests.

### ChatGPT integration

The GitHub connector tools exposed during the 17 October 2026 check do not include a workflow-dispatch operation. Available rerun operations are not a substitute for dispatching the current `main` workflow. The authenticated GitHub CLI in the Codex workspace can dispatch it without a new credential; that is distinct from connector-only access in an ordinary ChatGPT chat. An immediate conversational request requires an active chat/agent with this CLI capability; hourly execution remains entirely hosted by GitHub.

ChatGPT can now request a fresh observation by posting exactly `/wind` as a new comment on [issue #1](https://github.com/dancollier-git/south-devon-wind/issues/1), using its GitHub connector. The comment must be attributed to `dancollier-git`. Other senders, issues, pull requests, edited comments, uppercase commands, leading/trailing whitespace or additional text do not authorize a check. Keep issue #1 open as the permanent command interface.

The workflow's authorization job reads the event payload as JSON without executing comment text and has no token permissions. Unauthorized events skip the recording job and do not enter its concurrency queue. The existing recording/publishing job alone has `contents: write`, `pages: write` and `id-token: write`; no issue-write permission, external service or new credential is required. Authorized comment, manual, push and hourly runs share the `wind-publication` concurrency group and do not cancel a running job. Each recording job checks out current `main` after it acquires the slot, avoiding writes based on an older queued commit. GitHub concurrency can replace an older pending request when several requests arrive together; do not treat this as a guaranteed per-comment queue.

Manual dispatch was reverified in [run 39058328360](https://github.com/dancollier-git/south-devon-wind/actions/runs/39058328360): all tests, NCI retrieval, history commit and Pages deployment succeeded. Both public JSON files returned HTTP 200 and matched the committed data. The genuine observation was 19:29:04 BST on 17 October 2026, sustained 13.0 knots, gust 15.6 knots, bearing 355 degrees, dominant direction N. All 13 prior history records were preserved, with one new record appended. Checker, recorder and workflow file hashes were unchanged. The five preceding scheduled runs were successful and the workflow remained active.

### Issue-command validation

On 17 October 2026, ChatGPT posted the command through its existing GitHub connector, attributed to `dancollier-git`. [Exact `/wind` test run 39058927707](https://github.com/dancollier-git/south-devon-wind/actions/runs/39058927707) passed authorization, all 11 tests, NCI collection, history recording and Pages deployment. The real observation at 19:37:04 BST was sustained 13.0 knots, gust 16.5 knots, direction N / 360 degrees, 49.7 seconds old at retrieval. Both published JSON endpoints returned HTTP 200 and matched the committed files. All 14 prior history records remained intact; the code-push validation and command run appended two records. The checker and recorder hashes were unchanged.

A live [uppercase `/WIND` rejection run](https://github.com/dancollier-git/south-devon-wind/actions/runs/39058901825) completed authorization but skipped collection/publication. Offline tests exercised the exact authorization code against other users, issues, pull requests, edited events, whitespace, missing fields and incorrect commands; those were rejected. No other user's identity was impersonated for testing. The hourly cron remains `17 * * * *`, the workflow remains active, and issue #1 remains open.

## South Devon forecast archive

Read [FEASIBILITY.md](FEASIBILITY.md) for the access investigation and source
limitations. XCWeather and Surfline collection is disabled: their public sites
do not establish permission to automate and republish their forecasts.
Open-Meteo's documented non-commercial APIs provide the initial implementation.
If this project becomes commercial, arrange an appropriate paid API contract
before continued collection. Data is attributed in each publication and Pages.

The existing hourly job now collects five forecasts after recording NCI, even
when the observation failed. Each source retries transient failures at most
twice, with timeouts and schema/unit checks. A failed source publishes an error
with empty rows, never an old forecast labelled current. Successful sources
survive partial failures. Publication precedes the final failing health step.
The NCI checker/recorder and their JSON formats remain unchanged.

- `archive/forecasts/YYYY-MM-DD.jsonl`: append-only attempts in git, including raw
  responses, requested/returned coordinates, UTC retrieval and valid times,
  source, units and model selection. Issue time is explicitly null because the
  standard API doesn't provide it. Forecast snapshots are not model-run archives.
- `docs/forecast.json`: compact current attempt, with all valid hours and source
  errors. Bigbury wind coordinates represent the Bantham/Bigbury area; South
  Milton and Prawle have separate requested coordinates (approximate WGS84 in
  `forecast.LOCATIONS`). Coastal grid cells may differ materially from the beach.
- `docs/assessments.json`: hourly assessments and seven Europe/London calendar-day
  summaries, with the best viable daylight session windows and reasons.
- `docs/accuracy.json`: Prawle speed bias (forecast minus observed), MAE/RMSE and
  counts by 24-hour retrieval-lead band. It uses fresh usable observations only,
  deduplicates station timestamps and excludes hindsight. No backfilled forecasts
  or automatic threshold adjustments. Zero samples produce null scores.

Daily forecasts are unhealthy after 26 hours. Run `python forecast_health.py` to
recalculate freshness; clients must likewise compare `retrieved_at` and
`generated_at` with their current clock. Static JSON cannot update itself if
Actions stops. Provider model age is unknown, separately from retrieval age.
Archive growth is unbounded: at hourly cadence this can consume hundreds of MB
yearly. Monitor repository size and migrate old daily files to durable object
storage before git size becomes a problem; never silently delete history.

### Owner calibration (19 October 2026)

`config/wingfoil.json` contains the owner's actual wind calibration. Forecast
speeds are **not bias-corrected**. Prawle accuracy reporting remains separate.

| Location/direction | NO GO below | WATCH | GO candidate | Strong candidate |
|---|---:|---:|---:|---:|
| South Milton SW–W (225°–270°) | 13 kt | 13 to <16 | 16 to <18 | >=18 |
| South Milton NW (315°) | 16 kt | 16 to <19 | 19 to <21 | >=21 |
| Bigbury NE–SE (45°–135°) | 15 kt | 15 to <18 | >=18 | — |

For WNW, all South Milton speed boundaries increase linearly from W to NW
(+0 to +3 kt). The NW allowance extends to 337.5° (the conventional NW compass
sector edge), holding the +3 kt adjustment beyond 315°; this configurable sector
edge is an implementation assumption rather than a new owner wind threshold. S/SSW (180° to <225°) is WATCH if >=13 kt, otherwise insufficient
wind. Unsupported directions are NO GO under this owner's current calibration.
No wind or gust ceiling is imposed. Review flags at sustained >=35 kt, gust
>=45 kt or gust spread >=15 kt are explicit provisional **review heuristics**,
not owner limits, safety guarantees, or automatic downgrades. Hazardous launch
information or dangerous breaking waves can override otherwise excellent wind.

Breaking-wave preferences: 2–4 ft generally manageable; 4–6 ft potentially
excellent; upper bound >6 and <10 ft CAUTION/WATCH (including 6–8); upper bound
>=10 ft NO GO (including 6–10 and 8–12, conservatively covering other very large
ranges). These bands apply only to attributed breaking-wave data, never
Open-Meteo swell or combined significant wave height. Missing breaking waves
retain wind-based candidates with **WAVE HEIGHT UNVERIFIED**. Fully confirmed GO
requires genuine breaking-wave and local launch checks, and for South Milton
local reef confirmation. No live breaking-wave or launch-confirmation source is
connected, so live output remains provisional.

Each hour includes UK local date/time with numeric UTC offset and BST/GMT label,
location, sustained/gust/direction, separate wind suitability, offshore swell
height/period/direction, breaking range (null when unavailable), tide state,
launch suitability, wave-riding potential, overall recommendation, confidence,
reasons and cautions. `status` remains an alias of the overall recommendation.
Assessments use schema version 2; forecast/observation JSON endpoints are retained.

Days 1–3 publish actionable WATCH/GO-candidate sessions; days 4–7 label promising
sessions HEADS-UP while preserving underlying wind suitability. Each day lists
up to two non-overlapping 1–3 hour windows: first favour the strongest minimum
wind suitability, then duration, proximity to predicted low tide at South Milton,
and morning sessions. Remaining ties prefer the earlier start. Afternoon
unsuitability cannot hide a good morning. Only complete future hourly blocks
with the sun above the horizon at both ends are selected. Daylight uses the
[NOAA solar approximation](https://gml.noaa.gov/grad/solcalc/solareqns.PDF),
not a fixed clock-hour rule. The day of the October clock change has 25 local
hours; UTC iteration preserves both 01:00 occurrences. A day with no viable
remaining full daylight session says so, even if wind is suitable at night.

Tides remain **unknown**: see [TIDE_ACCESS.md](TIDE_ACCESS.md). Bigbury can work
at any tide, with launch checks. South Milton's low-tide reef shelter is a
positive, never inferred from strong wind or offshore waves. Internal support
for a future licensed local tide adapter reports nearest low and rising/falling
state; +/-90 minutes is only a ranking heuristic, not a reef exposure guarantee.
Fresh, attributed predictions require verified local station coverage. The
production collector has no such feed and does not publish invented tide times.

Local commands: `python forecast.py` collects and writes the archive/publication;
`python forecast_health.py` checks current files; the existing unittest discovery
runs all offline tests. Live source verification and deployment details follow.


### Initial verification on 18 October 2026

All 20 offline tests passed, covering existing NCI behaviour, command
permissions, forecast units/timestamps/schema, bounded retries, failed-attempt
publication, missing sources, assessment gates, freshness and accuracy matching.
A live local run fetched all five documented APIs successfully (168 valid hours
each); the first real snapshot is included in the archive. Both marine locations
returned the same coarse offshore cell: this is not beach-specific surf data.
The forecast health check passed. No live forecasts were fabricated.

The existing hourly workflow and Pages source are reused. A deployment is only
verified when a specific GitHub Actions run and its published JSON are checked;
local tests alone do not establish hosted execution.


### Calibration deployment verified — 19 October 2026

[CALIBRATION_REPORT.md](CALIBRATION_REPORT.md) records the successful deployment,
29 passing tests, published seven-day windows, endpoint checks and the current
small-sample accuracy metrics. All observation history was preserved.

## Daily report tide context and personal gear learning

[DAILY_REPORT.md](DAILY_REPORT.md) is the reusable procedure for reports requested
in chat: consult current ADMIRALTY tide information, cite the source and align it
with UK-local wind session windows. Official Met Office beach pages displaying
ADMIRALTY predictions provide an accessible fallback to EasyTide. Name the actual
reference station (currently Salcombe) and explain uncertainty at South Milton.
**Owner-confirmed local observation (19 October 2026): At South Milton, the reef always exposes at low tide.** Do not describe reef exposure at low water as uncertain or suggest that neap low tides may leave it submerged. The extent and duration of exposure, water depth, surf and launch safety still vary and require local checks. This observation does not supply a tide time or replace a verified tide forecast.

Tides are report context, not a new archived dataset. The hourly JSON still shows
TIDE UNKNOWN until an automatic feed is separately configured. This document does
not create scheduled report delivery or install instructions in other GPT chats.

The owner's actual wing and foil choices, performance comments and retrospective
better choices will inform personal recommendations over time. The procedure
keeps these separate from forecasts and Prawle measurements.


## Existing 05:00 ChatGPT forecast task

The owner confirms the active **Local Wind & Swell Check** ChatGPT task runs at
**05:00 Europe/London**, reading:

- https://dancollier-git.github.io/south-devon-wind/forecast.json
- https://dancollier-git.github.io/south-devon-wind/assessments.json

No additional scheduler is needed. The task is managed in ChatGPT; this
repository does not change its instructions or claim to inspect its delivery.
The hourly Actions cron stays `17 * * * *` UTC (local :17 under both BST/GMT).
05:00 London is 04:00 UTC during BST and 05:00 UTC during GMT. The prior hour's
scheduled run supplies the morning report, subject to GitHub scheduling delays.
On 19 October, recent scheduled starts were around :33–:53 rather than :17, so
neither exact start time nor guaranteed publication before 05:00 is promised.

Every successful collection regenerates both files from the same snapshot time,
archives forecasts, then commits and deploys `docs` to Pages. The serialized job
checks out current main; observation and forecast failures are published before
the final source-health failure. After deployment, `publication_check.py` fetches
both public files and compares their full JSON against this run, using unique
query parameters and bounded retries to allow CDN propagation. A mismatched,
unreachable or old publication fails the workflow; published source failures
are still checked separately. The check adds no weather/tide requests.

The report should recalculate age from `forecast.json.retrieved_at` and
`assessments.json.generated_at`. Older than 26 hours, future timestamps,
source errors or mismatched generation times must be called out rather than
presented as current. Retrieval freshness does not establish model-run age.
Tides remain live report context as described in DAILY_REPORT.md.

## Permanent owner session log — ChatGPT handover

**Repository:** `dancollier-git/south-devon-wind`  
**Canonical owner observations:** [`data/sessions.json`](data/sessions.json)

When the owner says “log my session”, “I went wingfoiling”, “I SUP surfed”, or provides a retrospective observation, ChatGPT should use its connected GitHub tools to read this README and the **latest** `data/sessions.json`, then append a structured entry and commit the updated file to the same repository. This is the persistent source of truth across conversations, **not** ChatGPT's memory or the forecast archive. Confirm the successful commit and link the record; never say it was saved before the GitHub write succeeds. If write access is unavailable, clearly say it was not saved and offer a copyable entry for later submission.

### Recording rules

- Accept informal, conversational or voice-dictated observations; do not require a form. Clarify only essential ambiguity such as which day or spot; leave other missing values `null` or absent, never invent details.
- Store an entry in the top-level `sessions` array, keeping `schema_version` and existing entries unchanged. Suggested fields: `id` (stable unique date/spot/session identifier), `date_local` (YYYY-MM-DD), `location`, `sport` (`wingfoil` or `sup_surf`), `start_local`, `end_local`, `gear` (board, wing, front foil, mast, paddle as applicable), `observations` (felt wind, gusts, direction, swell, breaking surf, tide, launch, quality, difficulty), `rating_1_to_5`, `notes`, `recorded_at` and `source`: `owner_reported`. Keep units explicit when known.
- Preserve the owner's original words in `notes` as closely as practical, with concise structured interpretation separately. Mark estimates and subjective judgements as such. Do not turn felt wind into measured wind or offshore swell into breaking surf.
- Avoid duplicates: check for an existing entry with the same date, spot, sport and time; amend that entry only if the owner is correcting or extending it. For any update, first fetch the current blob SHA and use GitHub's SHA-checked file update; on conflict, re-fetch and merge rather than overwriting someone else's entries.
- Where available, attach the **forecast issued before the session**, its retrieval timestamp and the applicable forecast hour, distinguishing it from later forecasts; never use a hindsight forecast as if it had been available beforehand. If a pre-session snapshot cannot be verified, leave forecast comparison unknown. Keep forecast/observations distinct.
- Do not modify the hourly forecast collector or its automated files when recording a session. The session log is manual owner-confirmed evidence, not a live weather feed.

### South Milton reef exposure calibration and observation completeness

The owner confirms that the South Milton reef **always exposes at low tide**, including neaps. The useful on-water window is bounded by the actual **first exposure** and **re-covering** of the reef, not simply the time of predicted low water. Collect owner-reported local clock times (Europe/London) on each visit:
- `reef_first_exposed_local`: when the reef first becomes exposed on the falling tide.
- `reef_recovered_local`: when the reef becomes covered again on the rising tide.
- `reef_observation_precision`: exact / approximate / not observed, with notes describing the visible landmark and any uncertainty.
- `tide_reference`: reference station, predicted low-water time and height, and source **only when verified**; otherwise null. Record spring/neap context only from a verified tide range or height, never guessed.

Keep these fields in a session entry's `observations.reef` object, or record a reef-only `observation` in a future compatible schema; never fabricate an exposure/recovery time or treat an unseen boundary as observed. Preserve partial records. Over multiple observations, compare exposure and recovery offsets from predicted low water against tidal range/height to estimate future usable windows; distinguish owner observations from model estimates and do not change production forecast rules without review.

**Interactive completion check:** When the owner reports a visit or session, acknowledge and save what they supplied, then check for missing relevant observations. Explicitly tell them what is incomplete and ask **one short follow-up question at a time**, prioritising reef first-exposure and re-covering times for South Milton, then tide/launch, actual wind and gustiness, wing/foil choice, waves and session quality. Example: “I've logged your launch and wind. We haven't completed the reef exposure time — did you see when it first uncovered?” If the owner didn't witness a boundary, record `not observed` and move on; do not pressure them or imply they must wait at the beach. Distinguish `not observed` from `not yet answered`. For other locations or SUP sessions, only ask applicable questions. The record may remain partial when the owner stops or says they don't know; do not claim it is complete. A future proactive reminder outside the conversation requires a separately scheduled ChatGPT task, not this README alone.

### Using the history

Before personalised recommendations, read this log alongside current `docs/forecast.json`, `docs/assessments.json` and `config/wingfoil.json`. Compare the owner's reported enjoyment, gear choices and real launch conditions against the *contemporaneous* forecast where possible. Treat small samples cautiously and **do not** silently change wind thresholds or assert a proven calibration from one session. The owner can request corrections or deletion of a session entry.

**Quick prompt:** “South Milton this morning, 10–12, 4.5 m wing and 900 foil. Gusty but brilliant, launch flat. Log that.”


## Prawle wind-direction and speed calibration — working hypothesis (20 October 2026)

**Status: owner hypothesis, not validated and not an operational correction.** The owner expects the difference between Open-Meteo model wind direction and NCI Prawle Point observed direction to depend on the forecast wind sector:

| Forecast wind sector | Hypothesised directional deflection |
|---|---|
| N | Large |
| NE and E | Large |
| NW | Smaller than the N-sector error (potentially moderate) |
| S, SW and W | Small |

This is an initial qualitative ranking, **not** a set of numerical adjustments. The sign of the offset (clockwise versus anticlockwise) is not assumed to be constant between sectors. Wind-speed offset is **unknown** and must be estimated independently rather than inferred from the directional hypothesis. No forecast thresholds, GO/WATCH classifications, or published wind speeds should be adjusted automatically based on this hypothesis.

### Evidence motivating the hypothesis

On **19 October 2026**, the archived early-morning Open-Meteo Prawle forecast anticipated a north-to-east shift, but afternoon NCI Prawle observations stayed closer to E/ESE than the forecast's ESE/SE, with several comparisons approximately **20–35 degrees anticlockwise** of forecast. The same day's Prawle sustained wind was also materially stronger than the model's forecast. This is **one day's evidence**, at an exposed headland, not proof of topographic causation or a transferable beach correction.

### Analysis methodology for future observations

- Compare **pre-observation archived forecasts** for the **Prawle location** with fresh, valid NCI Prawle measurements at matched valid times. Preserve original snapshot retrieval timestamp, forecast valid hour, observation time, station, model and matching tolerance (for example, nearest hour within 30 minutes). Never use a later revised forecast as a purported earlier prediction. Forecast retrieval time is not necessarily model issue time.
- Group comparisons by **forecast direction sector**, not observed sector, to avoid conditioning groups on the outcome. Use explicit, non-overlapping compass bins (for example eight 45-degree sectors centred on N, NE, E, SE, S, SW, W and NW). Keep sample counts per sector and check whether results change with wind strength.
- Define signed angular error in degrees as `((observed_deg - forecast_deg + 540) % 360) - 180`. Negative means observed wind direction is anticlockwise from forecast; positive means clockwise. Use circular statistics for mean signed direction bias, alongside mean absolute angular error, distribution/spread and sample count. Handle wraparound near 0/360 degrees correctly.
- Separately compute sustained wind **speed error = observed_knots - forecast_knots**, its mean signed bias, mean absolute error, spread and sample count by forecast sector; optionally repeat for gusts with like-for-like measurement definitions. Note that existing `docs/accuracy.json` uses the opposite sign convention (**forecast minus observed**) for speed; label every result explicitly and do not silently mix conventions.
- Avoid treating densely sampled readings from the same weather event as independent proof: inspect multiple **different days and weather systems**, including all relevant sectors, and report uncertainty and missing-sector coverage. Look for relationships between direction error, speed, gustiness and wind sector, but do not assume causation.
- Prawle is an elevated coastal observation point; any eventual model-to-Prawle calibration is **not automatically** a model-to-South-Milton or model-to-Bigbury calibration. Validate against owner-confirmed on-water and beach conditions separately before using it for spot recommendations.
- Preserve raw source records and archived forecast snapshots. Keep hypotheses and descriptive analysis separate from operational thresholds. Propose numerical corrections only after adequate representative data and explicit owner review; do not implement corrections or change collector/reporting behaviour as part of this documentation update.


### Prawle observation quality (5 December 2026)

Weather Underground dashboard fallback retired after repeated HTTP 403 responses. NCI is the sole observation source pending an authorised independent replacement. Fresh otherwise-valid zero sustained wind is archived with `status: unverified`, `quality_flags` explaining the lack of independent confirmation, and `wind_alert: false`. This is a successful collection, not a verified calm reading; exclude it from calibration and alerts. Genuine feed errors, stale readings and sensor warnings remain failures. Historical observations are unchanged.
