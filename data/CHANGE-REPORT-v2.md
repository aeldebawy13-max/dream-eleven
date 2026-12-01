# players-real v2 — change report

Date: 2026-12-01. Source of truth for membership: Wikidata P54 statements (CC0) with statement-level start/end parsing; live web (Wikipedia current squad lists + player articles) used read-only to confirm or correct membership and to find missing current players. No Transfermarkt/FIFA/EA or other licensed data used anywhere. All ratings remain estimates (ratings_estimated: true).

## Headline numbers

- Original file: 2,304 players, 96 clubs.
- Final file players-real-v2.json: 2858 players, 96 clubs, 27-30 per club, every club has 3+ goalkeepers.
- legends.json (new): 937 removed players kept for the game's Legends feature, each with status retired/other_club, last_known_club, wikidata_qid.

## What happened to the 2,304 originals

- 1039 confirmed still at their listed club (open P54 statement, latest open = listed club).
- 23 initially computed as in-pack moves; after individual web checks of all 23: 3 reverted to their original club (Lewis-Potter -> Brentford, Cristante -> Roma, Zerbin -> Frosinone), 3 moved to a different pack club (Ola Aina -> Nottingham Forest, Hollerbach -> Mainz, Terrier -> Leverkusen), 1 confirmed correct (Karazor -> Stuttgart), 16 removed (retired, free agents, or playing outside the 96 clubs; now in legends.json).
- 354 moved outside the 96 clubs -> legends.json with status other_club and their new club (includes the 16 from the move re-check).
- 904 dropped as stale (Wikidata start before 2020 and not on the club's current squad list) -> legends.json, classified by Wikidata: 258 with another current club (other_club), the rest retired.
- Note: of the 904+338 removed by the first pass, 321 were re-confirmed during the web cross-check (current squad list or clean open statement) and are in v2; legends.json therefore contains every original player who is NOT in v2: 937 total.

## Additions

- Squads rebuilt to ~30 per club from Wikidata players with an open P54 statement at the club (reserves/youth included, flagged squad_role) plus names from the clubs' current Wikipedia squad lists resolved to Wikidata.
- Goalkeeper corrections after the cross-check: 24 stale or wrong-position GKs removed across 10 clubs (e.g. Coventry's Charles-Cook/Burge/Marosi, all gone; a women's-team keeper at Rayo; two outfield players mis-positioned as GK). 27 current GKs added from current squad lists, all resolved to Wikidata items, e.g. Jan Oblak and Axel Werner (Atletico had no Oblak at all in v1; Werner moved Atletico -> Elche).

## Verification tiers (per club: n / wikidata-verified / web-confirmed / neither)

Tier definitions: verified = open P54 statement with start >= 2020 at the listed club. web = player appears on the club's current Wikipedia squad list (Dec 2026 fetch). neither = open Wikidata statement at the club without a recent start date (typical for reserves and youth players, where Wikidata rarely records start dates) or, for ~25 web-found GKs, a current squad-list place that Wikidata has not caught up with.

| club | n | verified | web | neither |
|---|---|---|---|---|
| de.1-1-fc-koln | 30 | 9 | 8 | 18 |
| de.1-1-fc-union-berlin | 30 | 6 | 6 | 22 |
| de.1-1-fsv-mainz-05 | 30 | 6 | 6 | 22 |
| de.1-bayer-04-leverkusen | 30 | 16 | 14 | 13 |
| de.1-borussia-dortmund | 30 | 17 | 16 | 12 |
| de.1-borussia-monchengladbach | 30 | 9 | 9 | 18 |
| de.1-eintracht-frankfurt | 30 | 14 | 12 | 12 |
| de.1-fc-augsburg | 30 | 9 | 10 | 19 |
| de.1-fc-bayern-munchen | 30 | 18 | 19 | 8 |
| de.1-fc-schalke-04 | 30 | 10 | 8 | 20 |
| de.1-hamburger-sv | 30 | 10 | 11 | 18 |
| de.1-rb-leipzig | 30 | 15 | 14 | 13 |
| de.1-sc-freiburg | 30 | 5 | 9 | 20 |
| de.1-sc-paderborn-07 | 30 | 1 | 0 | 29 |
| de.1-sv-07-elversberg | 30 | 3 | 2 | 27 |
| de.1-sv-werder-bremen | 30 | 11 | 11 | 17 |
| de.1-tsg-1899-hoffenheim | 30 | 7 | 9 | 21 |
| de.1-vfb-stuttgart | 27 | 12 | 13 | 13 |
| eng.1-afc-bournemouth | 30 | 10 | 11 | 17 |
| eng.1-arsenal-fc | 30 | 22 | 23 | 5 |
| eng.1-aston-villa-fc | 30 | 20 | 25 | 5 |
| eng.1-brentford-fc | 30 | 8 | 12 | 17 |
| eng.1-brighton-and-hove-albion-fc | 28 | 16 | 17 | 10 |
| eng.1-chelsea-fc | 29 | 24 | 23 | 4 |
| eng.1-coventry-city-fc | 30 | 5 | 9 | 21 |
| eng.1-crystal-palace-fc | 30 | 16 | 16 | 13 |
| eng.1-everton-fc | 30 | 8 | 9 | 20 |
| eng.1-fulham-fc | 30 | 9 | 13 | 17 |
| eng.1-hull-city-afc | 29 | 15 | 11 | 14 |
| eng.1-ipswich-town-fc | 30 | 14 | 10 | 15 |
| eng.1-leeds-united-fc | 30 | 15 | 14 | 14 |
| eng.1-liverpool-fc | 30 | 20 | 22 | 7 |
| eng.1-manchester-city-fc | 30 | 27 | 28 | 1 |
| eng.1-manchester-united-fc | 30 | 18 | 21 | 8 |
| eng.1-newcastle-united-fc | 30 | 23 | 24 | 3 |
| eng.1-nottingham-forest-fc | 30 | 16 | 17 | 13 |
| eng.1-sunderland-afc | 30 | 12 | 8 | 18 |
| eng.1-tottenham-hotspur-fc | 30 | 27 | 27 | 1 |
| es.1-athletic-club | 30 | 25 | 27 | 0 |
| es.1-ca-osasuna | 30 | 12 | 10 | 15 |
| es.1-club-atletico-de-madrid | 30 | 19 | 20 | 8 |
| es.1-deportivo-alaves | 30 | 17 | 11 | 11 |
| es.1-elche-cf | 30 | 5 | 7 | 22 |
| es.1-fc-barcelona | 30 | 27 | 28 | 2 |
| es.1-getafe-cf | 29 | 9 | 9 | 17 |
| es.1-levante-ud | 30 | 6 | 6 | 23 |
| es.1-malaga-cf | 30 | 7 | 3 | 23 |
| es.1-rayo-vallecano-de-madrid | 29 | 7 | 6 | 20 |
| es.1-rc-celta-de-vigo | 30 | 10 | 9 | 16 |
| es.1-rc-deportivo-la-coruna | 29 | 26 | 16 | 3 |
| es.1-rcd-espanyol-de-barcelona | 30 | 23 | 17 | 5 |
| es.1-real-betis-balompie | 30 | 15 | 12 | 13 |
| es.1-real-madrid-cf | 30 | 17 | 20 | 5 |
| es.1-real-racing-club-de-santander | 30 | 13 | 8 | 17 |
| es.1-real-sociedad-de-futbol | 30 | 23 | 24 | 2 |
| es.1-sevilla-fc | 29 | 10 | 8 | 19 |
| es.1-valencia-cf | 29 | 7 | 5 | 21 |
| es.1-villarreal-cf | 30 | 14 | 13 | 14 |
| fr.1-aj-auxerre | 30 | 5 | 3 | 25 |
| fr.1-angers-sco | 30 | 6 | 5 | 23 |
| fr.1-as-monaco-fc | 29 | 11 | 13 | 15 |
| fr.1-es-troyes-ac | 30 | 1 | 6 | 24 |
| fr.1-fc-lorient | 30 | 7 | 4 | 22 |
| fr.1-le-havre-ac | 30 | 7 | 3 | 23 |
| fr.1-le-mans-fc | 30 | 5 | 6 | 22 |
| fr.1-lille-osc | 30 | 7 | 9 | 20 |
| fr.1-ogc-nice | 30 | 13 | 8 | 17 |
| fr.1-olympique-de-marseille | 30 | 16 | 15 | 9 |
| fr.1-olympique-lyonnais | 29 | 13 | 8 | 16 |
| fr.1-paris-fc | 30 | 6 | 4 | 24 |
| fr.1-paris-saint-germain-fc | 29 | 28 | 27 | 0 |
| fr.1-racing-club-de-lens | 30 | 14 | 12 | 14 |
| fr.1-rc-strasbourg-alsace | 30 | 9 | 5 | 21 |
| fr.1-stade-brestois-29 | 30 | 4 | 2 | 25 |
| fr.1-stade-rennais-fc-1901 | 30 | 12 | 8 | 17 |
| fr.1-toulouse-fc | 30 | 12 | 4 | 18 |
| it.1-ac-milan | 30 | 23 | 19 | 7 |
| it.1-ac-monza | 30 | 4 | 4 | 25 |
| it.1-acf-fiorentina | 30 | 13 | 12 | 13 |
| it.1-as-roma | 30 | 17 | 19 | 10 |
| it.1-atalanta-bc | 29 | 12 | 12 | 16 |
| it.1-bologna-fc-1909 | 30 | 10 | 10 | 18 |
| it.1-cagliari-calcio | 30 | 13 | 12 | 14 |
| it.1-como-1907 | 30 | 11 | 9 | 19 |
| it.1-fc-internazionale-milano | 30 | 13 | 12 | 17 |
| it.1-frosinone-calcio | 30 | 9 | 8 | 19 |
| it.1-genoa-cfc | 30 | 30 | 26 | 0 |
| it.1-juventus-fc | 28 | 26 | 25 | 1 |
| it.1-parma-calcio-1913 | 30 | 3 | 2 | 27 |
| it.1-ss-lazio | 29 | 10 | 14 | 14 |
| it.1-ssc-napoli | 27 | 18 | 16 | 7 |
| it.1-torino-fc | 29 | 13 | 13 | 15 |
| it.1-udinese-calcio | 30 | 11 | 9 | 19 |
| it.1-us-lecce | 30 | 8 | 7 | 20 |
| it.1-us-sassuolo-calcio | 30 | 6 | 7 | 21 |
| it.1-venezia-fc | 30 | 7 | 7 | 22 |
| TOTAL | 2858 | 1228 | 1161 | 1440 |

## 23 in-pack moves, settled individually

- Keane Lewis-Potter: reverted eng.1-hull-city-afc -> eng.1-brentford-fc (web-confirmed)
- Bryan Cristante: reverted it.1-atalanta-bc -> it.1-as-roma (web-confirmed)
- Alessio Zerbin: reverted it.1-ssc-napoli -> it.1-frosinone-calcio (web-confirmed)
- Ola Aina: moved it.1-torino-fc -> eng.1-nottingham-forest-fc (real current club, web-confirmed)
- Benedict Hollerbach: moved de.1-vfb-stuttgart -> de.1-1-fsv-mainz-05 (real current club, web-confirmed)
- Martin Terrier: moved fr.1-olympique-lyonnais -> de.1-bayer-04-leverkusen (real current club, web-confirmed)
- Atakan Karazor: stays at de.1-vfb-stuttgart (web-confirmed)
- Faiq Bolkiah: removed from eng.1-chelsea-fc -> Ratchaburi (Thailand)
- Luciano Vietto: removed from es.1-sevilla-fc -> San Lorenzo (Argentina)
- Pajtim Kasami: removed from it.1-ss-lazio -> no current club named in Wikipedia lead
- Santiago Vergini: removed from es.1-getafe-cf -> no current club named in Wikipedia lead
- Paulo Gazzaniga: removed from es.1-rayo-vallecano-de-madrid -> Girona (Spain, outside pack)
- Francis Uzoho: removed from es.1-rc-deportivo-la-coruna -> Omonia (Cyprus)
- Nacho Gil: removed from es.1-valencia-cf -> Tenerife (Spain, outside pack)
- Pol Lirola: removed from it.1-juventus-fc -> no current club named in Wikipedia lead
- Pau López: removed from it.1-as-roma -> FC Andorra (outside pack)
- Filippo Romagna: removed from it.1-juventus-fc -> no current club named in Wikipedia lead
- Diamante Crispino: removed from it.1-ssc-napoli -> retired
- Daniele Donnarumma: removed from it.1-ssc-napoli -> Catania (Italy, outside pack)
- Jacob Bruun Larsen: removed from de.1-vfb-stuttgart -> Burnley (England, outside pack)
- Hamadi Al Ghaddioui: removed from de.1-vfb-stuttgart -> Fortuna Köln (Germany, outside pack)
- Jean Marcelin: removed from fr.1-as-monaco-fc -> Rapid Wien (Austria)
- Mathyas Randriamamy: removed from fr.1-paris-saint-germain-fc -> UAE Third Division club

## Honest caveats

- 1440 of 2858 rostered players (50%) rest on a Wikidata open statement without a recent start date and no current squad-list match. This is mostly reserve/youth players where Wikidata is the only structured source; risk that some left on loan or permanently is real but unquantified.
- Lille and Inter squad tables failed the first parse and were re-parsed manually from wikitext; their web-confirmed counts are lower than comparable clubs partly for that reason.
- Wikidata quirks handled: end-date qualifiers with "unknown value" (e.g. Oblak's Atletico statement) count as not-open, so such players rely on the web-confirmed tier.
- Ratings are heuristic estimates (club baseline + sitelinks/caps/awards/age), always flagged ratings_estimated.
- Every rostered player has a wikidata_qid; ids are unique; no duplicate (club, player) pairs.