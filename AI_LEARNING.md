# AI learning and local calibration — agreed design requirements

Agreed 4 December 2026. Future development specification, not an implemented model or a change to operational thresholds.

## Three evidence layers

1. Archived, pre-event forecasts: model, requested/returned location, retrieval time, valid time, lead time, wind/gust/direction, offshore swell, period, tide and weather.
2. Time-matched NCI Prawle measurements: sustained wind, gusts, direction, source, quality and timestamps. Elevated station readings are not beach wind.
3. Owner-reported experiences: location, time, equipment, subjective usable wind, gust/lull response, waves, tide, reef, launch, enjoyment, riding style, and retrospective gear preference. Capture occasional beach-only observations too. Preserve original comments and unknowns.

## Two linked learning processes

- Automatically compare pre-event model forecasts to subsequent Prawle observations, whether or not the owner records a session. Stratify by model, forecast sector, strength, gustiness, lead time and geography; retain independent weather-event counts and uncertainty. Follow README accuracy methodology and distinguish model-to-station estimates from beach estimates.
- Match occasional owner experiences to contemporaneous Prawle records and archived forecasts. Learn gear combinations and session quality directly from those relationships; exact water-level wind is not essential for useful gear recommendations. Never fabricate missing observations or require frequent owner input.

Illustrative hypotheses only, not historical matched observations or established rules: a model prediction of 16 kn may correspond to 22 kn at Prawle, with a 4.5 m wing/1100 foil or 5 m wing/900 foil being possible alternatives in otherwise comparable conditions. Around 20 kn at Prawle could indicate 5 m weather; being very overpowered on 4.5 m at 30 kn would motivate investigating smaller wings. Do not treat these conversational examples as training labels without verified session/time evidence.

## Proactive pattern discovery

AI should look beyond wind-speed correction and proactively discover combinations associated with exceptional sessions: downwind/flagged-wing riding, long wave rides, clean swell, river peeling waves, reef shelter, equipment performance and overall enjoyment. Match reports of excellent or disappointing waves to archived swell height, period, direction, relative wind/swell alignment, gustiness, tide, location and equipment. Distinguish offshore modelled swell, modelled surf and actual reported wave quality. Search for repeatable patterns across separate events and report counterexamples, missing data and uncertainty. Avoid assuming causation or extrapolating a single good session.

When future forecast conditions resemble genuinely supported enjoyable sessions, surface a concise personalised opportunity in the briefing, e.g. "Potentially excellent downwinding — similar to previous long flagged-wing rides." For sparse evidence label this a hypothesis, not a promise.

## Website outputs and feedback loop

Four tabs:
- **Briefing:** primary visual daily briefing, independent Next possible Wingfoil and Next possible SUP Surf cards, seven-day suitability matrix; clearly label original vs approved locally calibrated estimates, likely equipment options and special session-quality insights. No correction when evidence insufficient. No safety guarantee.
- **Forecast:** seven days hourly weather/wind/gust/direction/swell/modelled surf/rainfall probability and amount/temperature/cloud/daylight, regional tide events and labelled interpolated curves. Original forecasts always preserved; optional approved local overlays.
- **Insights:** separate forecast-v-Prawle objective statistics and three-way local learning. Show sample counts, evidence, uncertainty, model/location/sector, proposed corrections and equipment or session-quality hypotheses.
- **Observe:** owner-only voice or typed input, journal, original words, structured facts, editable AI interpretation comments, outstanding questions, and accumulated learning/forecast implications. Ask one relevant follow-up at a time. Both ChatGPT and website should feed the same canonical dataset securely. Owner can correct misunderstandings.

Maintain equipment inventory and learn wing/foil combinations, not just wing size. Refine a forecast-based suggestion using fresh Prawle readings when available. Preserve distinctions between forecast, station, subjective experience and calibrated estimates.

## Governance

Store analysis/proposals separately from raw evidence. Validate on separate weather events and unseen data where feasible; show confidence and data coverage. Owner review required before changing production calibration or thresholds. Keep gear recommendations and personal records owner-only; the current repository is public, so private data needs genuinely private storage before expanding capture. Never place credentials in frontend code. Continue collection and the daily briefing even with no owner observations. Do not disrupt existing schedules or collectors. Read README and current production implementation before development.
