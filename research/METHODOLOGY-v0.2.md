# Homisuite Digital Assessment — v0.2 draft

Exploratory self-assessment, not a validated benchmark. Preserve v0.1 records and scoring; never combine versions without calibration.

## Profile (unscored)
Country, rooms (1–19, 20–39, 40–79, 80–149, 150+), property type, independent/group, operating season, respondent role, number of departments, PMS use. Optional hotel name only at report request.

## Digital maturity (DMI)
Retain 24 process items across commercial, administrative, operations, workforce, integration and governance. Use observable behavioural anchors 0–4. Weights 15/15/25/15/20/10 are provisional. N/A and don't know are distinct missing codes; report coverage. Never infer efficiency from adoption.

## Operational friction (OFI)
Reference period: last 30 operating days. How often did the following occur?
1. A request was missed or delayed because information was not passed on.
2. A colleague had to ask again for information already communicated.
3. The same information had to be entered in multiple places.
4. A task was duplicated or left without a clear owner.
5. Room status differed between departments.
6. A shift handover omitted information needed by the next shift.
7. A language misunderstanding delayed work.
8. An external supplier confirmation required repeated chasing.
Options: never (0), once (1), several times but less than weekly (2), about weekly (3), several times per week or daily (4), don't know, not applicable. Equal-weight mean ×25; high means more friction. Minimum four observed items; show coverage and missing reasons. Frequency is not severity; do not claim costs or causal effects.

## Digital readiness (DRI)
How consistently are these conditions present today?
1. A person is responsible for improving procedures.
2. Staff can participate in decisions about new tools.
3. Time is allocated to training and testing.
4. Management can allocate a budget when a benefit is demonstrated.
5. Existing systems and data access are understood.
6. The hotel reviews results after changing a procedure.
Options: absent (0), informal/rare (1), partly established (2), generally established (3), consistently established (4), don't know, not applicable. Equal-weight mean ×25, minimum four observed items.

## Report
Free: DMI and brief interpretation only. Email unlock: three indices with coverage, six DMI dimensions, observed friction patterns, readiness barriers, relative strengths, three item-driven actions with owner and measurement, 30/60/90-day roadmap, methodology and uncertainty. No invented peer benchmarks or ROI. Commercial suggestions separate and optional.

## Interpretation
Provisional low/high threshold 50, sensitivity check at 40/60; avoid categorical diagnosis near boundary. Low DMI + low OFI may need no new technology. High DMI + high OFI warrants workflow review, not more software by default. Low readiness suggests organisational preparation first.

## UX
One question per screen; neutral background; solid purple selected card; heading and plain-language explanation; back/next; section and overall progress; no visible scoring; keyboard navigation and focus. Profile and 38 scored questions. No server persistence before report request. Marketing consent separate.

## Validation
Cognitive interviews 5–10, then 30–50 exploratory hotels across sizes; review missingness, completion, item discrimination, agreement with observed workflows and test-retest. Revisit weights and thresholds. Version instruments, scores and consent. No representative claims from convenience sample.

## Release gate
Implement separate v0.2 schema/RPC and server validation; test scoring and missingness; update privacy, report, retention, bilingual copy; verify mobile and delivery before enabling production.
