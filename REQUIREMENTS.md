# Medan Ahlam (ميدان الأحلام) - Requirements and status

Source: the owner's requests, as relayed on 1 Dec 2026. Status: BUILT = coded and browser-tested. CODED = written, not tested enough. NOT BUILT = not started. UNTESTED = no real-device test.

## Modes (all in 3D, 11v11, landscape broadcast view, joystick and buttons)
| # | Requirement | Status |
|---|---|---|
| 1 | Coach mode 1970-2050, switchable from the main menu | NOT BUILT (menu has a Coach entry, text still says 1930) |
| 2 | Men and women, 2000 to now | NOT BUILT |
| 3 | Player mode from 1990: no retirement, health declines with age, moves between clubs, plays with joystick | NOT BUILT |
| 4 | Big PlayStation-like 3D player mode (last) | NOT BUILT |
| 5 | 3D 11v11 match, landscape, side-on broadcast camera, joystick + buttons | BUILT (desktop keyboard tested; touch UNTESTED) |

## Main menu order
Modes, Lineup, Injuries and medical staff, News and newspapers, Transfers and negotiations, then the rest. CODED (order is right; screens use their own generated squad, not the data pack yet).

## Extras
Analysis studio, press conferences, fans and tifo, family events, all leagues, every player in the world (unborn locked until birth), all-time ranking, stadium upgrades and tickets: all NOT BUILT. Leagues: 5 leagues in the data pack (eng, es, it, de, fr), no Egyptian league.

## Rules
| Requirement | Status |
|---|---|
| Each player plays only his own position (GK only GK) | CODED in the match picker; no position swapping in the match. Not fully checked |
| Positions as letters with clear names | CODED in the menu; names legend NOT BUILT |
| Real transfer windows (summer Jul-Aug, winter Jan) | NOT BUILT |
| Replacements only after a red card or a pre-match injury, same position | NOT BUILT |
| Real player names from Wikidata, estimated ratings | NOT BUILT. Current pack is fictional names. Real names are a legal/rights call for the owner if the game goes public |
| Injuries and healing | CODED in the menu only |
| Captain | NOT BUILT |
| Referee with cards and penalties | CODED (cards, penalties); penalties not exercised in a test |
| In-match coach suggestions | NOT BUILT |
| Stadium, tickets, income | NOT BUILT |
| Awards | NOT BUILT |
| Era swap by season (squads for 2027-2050) | BUILT (?season=YYYY, tested 2030). 1970-2026 squads NOT BUILT |

## Look and feel
| Requirement | Status |
|---|---|
| Calm, eye-friendly colors, nothing neon | CODED |
| Ronaldo-inspired mood, no photos or logos | NOT BUILT (no photos or logos used) |
| Graphics as real as possible, original (no real faces, logos, kits) | Basic low-poly only |
| Original commentators, no voice clones | Text commentary line only |
| Quality low/medium/high switch | CODED, UNTESTED on phones |

## Delivery
After each mode: web link (laptop and phone) and APK, tested before sending, with notes on what is untested. No purchases or paid tools. Web and APK pipeline: BUILT (APK contents verified by unzipping).

## Additional details (every small point the owner asked for)
- Language: Arabic UI, RTL, Egyptian dialect in text. Original commentary lines (no voice clones, no real commentator).
- Modes: coach 1970-2050; men and women 2000-now; player career from 1990 (no retirement, health declines with age, club moves, joystick play); big PlayStation-like 3D player mode last. All in 3D. Each mode ships as web link + APK so he can try it on phone and laptop and decide. Status: NOT BUILT except the shared 3D match.
- Players: real names for his own use from a Wikidata-only dataset (players-real.json, being built by another agent; not arrived yet) with estimated ratings (no licensed data). Used for 1970-2026 squads where available, generated otherwise. 2027-2050 are generated (season generator, BUILT). Every player in the world, unborn ones locked until birth: NOT BUILT. Rights note: real player and club names are for his own use. A public release needs a rights review, and ratings are estimates.
- Each player plays only his own position (a GK is only a GK). Positions as letters (GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST) with clear Arabic names beside them.
- Squad: 11 starters, bench, shirt cards with rating on the shirt. Lineup screen. CODED (menu squad not yet from the data pack).
- Substitutions: only after a red card or an injury before the match, same position only. NOT BUILT.
- Transfers: real windows, summer Jul-Aug and winter Jan, negotiations, buy/sell. Only the market UI is CODED, no window rules.
- Medical: injuries, healing (paid instant heal in menu CODED), medical staff NOT BUILT.
- News and newspapers; press conferences; fans and tifo; family events (e.g. a relative's death affecting a player); analysis studio: NOT BUILT.
- Stadium and tickets with income, stadium upgrades; all-time ranking; awards: NOT BUILT.
- Match: captain, referee with cards and penalties, coach suggestions during the match, joystick + buttons. Referee/cards CODED. Captain and suggestions NOT BUILT.
- All leagues: 5 leagues in the pack; the rest NOT BUILT. Egyptian league is not in the free data (openfootball has none). Loader is tolerant of its absence.
- Look: calm eye-friendly colors, nothing neon; Ronaldo-inspired mood without his image; graphics as close to real as possible but original (no real faces, logos or kits); low/medium/high quality switch for phones.
- Allowed tools: openfootball (CC0), yuka (MIT, AI), three.js (MIT), Kenney CC0 UI/sound, CC0 crowd sounds. Not allowed: GPL projects, scraped Transfermarkt data, purchases, paid tools.
- Delivery: after each mode send web link + APK, tested first, with an honest tested/untested list. No questions to him unless truly blocked.

## Added 1 Dec 2026, 7:50 AM
- Player versions: each real player has several versions, one per season or club (source: Wikidata P54 club, start, end). Tapping a player shows a list: year, club, rating, price. Ratings per version are estimated and flagged. Prices are in-game values from rating, age and club level (no real market data). Versions with thin data are marked. NOT BUILT.
- Players differ from each other: match behaviour follows each player's own attributes (pace, shooting, passing, dribbling, defending, physical) and position role. Versions of the same player differ too. PARTLY BUILT: speed, shot accuracy and power, pass power, tackle and dribble duels already read the attributes. Role-based behaviour and traits NOT BUILT.
- Real-name squads: data/players-real.json (Wikidata only, estimated ratings, 24 per club, 96 clubs) is now the default squad source in the match. The fictional pack is a fallback (?pack=fictional). Wikidata lags transfers, so squads are plausible, not certified current rosters. A corrected players-real-v2.json (current clubs) is expected and will replace it. BUILT and browser-tested (names load, no errors).
- Match test hooks: ?speed=N (faster sim), ?auto=1 (AI plays both teams), used for testing only.

## Clarification 1 Dec 2026, 7:54 AM: player versions
One version per season for every year of a player's career up to retirement. Each version has that year's club (Wikidata P54 start/end dates), estimated rating, and its own in-game price (from rating, age, club level; no real market data). Years with thin Wikidata data are flagged. Tapping a player lists all his season versions. Replaces the earlier "per season or club" wording. NOT BUILT. Data need: career history per player (club + years) from Wikidata, to be fetched by the data task. Until then the game only has the current season per player.

## Decision 1 Dec 2026, 7:55 AM: invented career stints
Missing career data may be filled with invented stints. Each stint carries source: "wikidata" or "invented". The versions screen shows an "invented" label (Arabic: "مُختلَق") on every invented stint and its season versions. Wikidata-sourced stints show no label. NOT BUILT.

## Added 1 Dec 2026, 8:21 AM: Legends
A "Legends" section for retired players and players no longer in the 96 clubs. They keep season versions at the clubs where they played, shown in each club's history, with the same invented-label rules (source wikidata or invented, "مُختلَق" label on invented). Data: legends.json from the squad-correction task (not arrived). careers.json (2304 players keyed by wikidata_qid, stint sources wikidata / mixed / invented) arrived 7:57; 298 players have fully invented careers, invented clubs are random same-country picks, retired_year is mostly null so an in-game retirement age rule is needed. Mixed stints are labeled invented too. Key on qid. NOT BUILT.

## Update 1 Dec 2026, 8:25 AM: squads v2 and legends
- Default squad source is now data/players-real-v2.json (2858 players, 27-30 per club, 3+ GK each, flags current_verified / web_confirmed). Fallback order: v2, then players-real.json (v1), then the fictional pack. Caveat: 51% of players rest on an open Wikidata statement without a squad-list match (mostly reserves and youth), so squads are plausible, not certified rosters.
- Match picker: a player plays only his own position. If a club has no player for a slot, it takes the best player from the same line (defender, midfielder, forward), never a goalkeeper outfield. 10 clubs lack at least one needed position in v2, so this fallback applies there.
- data/legends.json (937 retired or moved-out players) is in the repo. Legends section NOT BUILT.
- careers.json covers 2304 players keyed by qid. 1492 of the 2858 v2 players have no career record yet (they were not in v1). Their careers will be generated with the invented rules and labeled invented. careers.json is not in the repo yet (3.9 MB), to be added with the versions feature.

## Added 1 Dec 2026, 8:40-8:50 AM
- Difficulty (BUILT, tested): Easy (default), Normal, Hard; button "المستوى" in the match top bar (saved on the device, ?diff=easy|normal|hard). The opponent AI is slower, reacts late (lagged view of the ball), tackles less and shoots less accurately on Easy. Control aids (BUILT): auto-switch to the nearest player (loose ball) or the ball carrier after a pass, shoot assist (less random spread), pass aims toward the stick direction, bigger touch buttons (88 px) and joystick (168 px), joystick dead-zone tuning (10% with rescaling). Tested in desktop Chrome only. Not tested with a real finger.
- Real looks, free-licensed photos only: Wikimedia Commons images linked from Wikidata P18, license and author recorded, shown on the player card/profile with attribution (not on the 3D model). Fetch thumbnails at runtime, do not bundle. In the 3D match: per-player skin tone, hair color and style, height and build, real club kit colors (no logos, no crests). Game stays private for his own use. Status: NOT BUILT. First count: 152 of the first 225 v2 players checked have a P18 image (about 68%); full count pending because Wikidata rate-limited the checker.
- Coach mode career start: Egyptian 4th division coach; promotion to the top flight makes job offers possible; offers are rare and tied to achievements (promotion, title, strong results), not every season. 4 Egyptian tiers with promotion and relegation. Egyptian pyramid club list comes from a Wikidata task; 4th-division squads are generated and labeled generated. NOT BUILT.
- Gift codes: a codes screen with an editable JSON table (code, amount, one-time flag) stored on the device. He chooses names and small amounts. NOT BUILT. Ask him for the list when the screen is ready.

## Correction 1 Dec 2026, 8:50 AM: job offers (replaces "rare offers")
After every finished season, job offers come, based on what he achieved with the club that season and over his whole journey (results, promotion, titles, finishing position). Better results bring more and bigger offers; a bad season brings few or none. He is free to stay or move. NOT BUILT.

## 8. New requirements (1 Dec, 9:00-9:10) and status
- Arabic names everywhere: players via Wikidata Arabic label else approximate transliteration; clubs hand-written (96). BUILT (labels 1614 of 2734 so far).
- Player card that fits a phone and closes (X, outside tap, back button). BUILT in Coach mode; back button untested on a real phone.
- Season = 3 competitions: league, Egypt Cup (all 262 clubs knockout), League Cup (own group knockout). BUILT (rounds are not exactly 30 each: league 12-38 depending on group size, cups 5-9 rounds). Ahmed's "30 matches each" needs a decision.
- Press/news with scorers, cards, referee for all matches; substitutions by tap; development section; academy; clean finances with 9-digit money format; negotiation; dressing room; player mode (national team, World Cup, contract/raise/leave decisions); stadium development; training styles and tactics; goal animation with scorer and minute; own name and photo field; league and team entry at Coach start for all leagues at tier 4; AI coach replaces him on promotion; treasury and awards; ticket price and fan complaints; full-season league statistics; end-of-season awards; contracts (start, end, renewal cost, why leave); pre-match opponent coach record and star player. NOT BUILT.
- Photos from any public source for personal use, best face photo first, keep license/author where known. NOT BUILT.
- Much bigger player database (tens of thousands, all leagues with published squad lists, loaded per league on demand). NOT BUILT (needs data tasks).
- Commentary voices: 32 original Egyptian-Arabic lines written; audio files pending from main (tools speak). Player code BUILT (plays audio/<event><n>.mp3, skips missing files).
- Calm colors only.

## 9. Audio and intro (1 Dec)
- audio/real1-3.mp3: three short cuts of a REAL voice clip (a friend of Ahmed, used with his OK, private game). real1 "الشغف في قلبه، القتال حتى اللحظات الأخيرة" (second-half goals, ~25%), real2/real3 (full time, ~40%). The other 31 commentary clips are generated voices (original, not a real person).
- Crowd loop is synthesized. Intro is original art with a synthesized whoosh.
