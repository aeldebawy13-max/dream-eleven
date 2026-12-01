# players-real.json — coverage and method report

Deliverable: `players-real.json`, 2,304 real named players, 24 per club for all 96 clubs,
same schema as the generated `players.json` plus two added fields:
`ratings_estimated: true` on every record, and `wikidata_qid` for provenance.

## Source and licence

Wikidata only, via the public SPARQL endpoint (query.wikidata.org) and the MediaWiki API.
Wikidata data is CC0 (public domain dedication). No Transfermarkt, FIFA/EA, Sofascore,
FBref or any other licensed database was used. No photos, likenesses or logos.

## Coverage

- **96 / 96 clubs reached a full 24-player squad.** No partial clubs, no invented names.
- Thinnest candidate pools (real players found per club): Le Mans 24, FC Lorient 25,
  Valencia 27, Sassuolo 28, Paderborn 28, SV Elversberg 30, Levante 31, Osasuna 32.
  These squads are complete but leave no bench margin, and small-club squads skew older
  because Wikidata memberships at small clubs are updated less often.
- 6 players have `nationality: "Unknown"` (no country statements in Wikidata).

## How squads were assembled

1. Each of the 96 club names was matched to a Wikidata item (wbsearchentities +
   instance-of/country verification). 93 matched automatically; 3 fixed manually:
   - **FC Barcelona → Q7156** and **Chelsea FC → Q9616**: their main entities are typed
     "multi-sport club", so the automatic football-club filter skipped them (Chelsea had
     matched the academy team instead).
   - **Stade Rennais FC 1901 → Q19509**: the "1901" suffix defeated the name search.
   - Note: English clubs carry country = United Kingdom (Q145) on Wikidata, not England.
2. Players pulled per club: P54 (member of sports team) statements with **no end date**,
   date of birth on/after 1985-01-01, male (these are the men's league squads).
3. Position from P413 labels mapped to the game's 10 slots; nationality from P1532
   (country for sport, so England/Scotland etc. resolve correctly) with P27 as fallback.
4. Global dedupe: a player listed at two clubs is kept at the one with the most recent
   membership start date.
5. Slot filling: primary position first, then related positions (e.g. CB→LB/RB),
   then any remaining real club players for still-empty slots. Goalkeeper gaps prefer
   players with no position statement (often untagged keepers). Because of this, some
   players sit at a secondary rather than their primary position, mostly at small clubs
   with thin Wikidata position data.

## Ratings method (all estimated, no licensed data)

Every record carries `ratings_estimated: true`. Overall = club base + open signals:

- **Club base**: the editorial club-strength average from our own generated pack
  (our prior estimate, not external data).
- **Prominence**: Wikidata sitelink count (+6 for 80+, down to −1 below 8).
- **National team caps**: sum of P1350 appearance qualifiers on P54 statements to
  national teams (+1 to +3).
- **Awards**: count of P166 award statements (+1 for 3+, +2 for 10+).
- **Age curve**: +1 at 26–29, −1 at ≤19, −2 at ≥34.
- Result clamped to 45–96, then the six attributes derived from overall with
  position-specific shapes (e.g. GK defending = shot-stopping) and seeded noise
  (seed 20261201, reproducible).

Observed range 51–86, avg 66. Top-rated: Haaland 86, Mbappé 85, Modrić 85, Courtois 84.
Spread inside a club is gentler than the generated pack's "16-point standout" rule;
realism was prioritised per the updated instruction.

## Caveats

1. Wikidata membership data lags real transfers, so some listed players have left the
   club (e.g. veterans still shown at small clubs) and some recent signings are missing.
   Squads are plausible, not a certified current roster.
2. Ages are computed from real dates of birth at season start 2026-08-15, clamped to 17–38.
3. Small-club position data is thin; some players fill slots at a secondary position.
4. Nationalities use sporting country where recorded; otherwise citizenship.
