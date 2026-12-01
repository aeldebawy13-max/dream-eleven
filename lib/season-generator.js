/*
 * season-generator.js
 *
 * Standalone season squad generator for a fictional football data pack.
 * Plain JavaScript, no dependencies. Runs in Node.js (>= 14) and in the browser.
 *
 * Input : the players.json array from the data pack (2026/27 baseline squads).
 * Output: a new players array for any season from 2027 to 2050.
 *
 * What it does per season step:
 *   - every player ages one year;
 *   - ratings rise until about age 25-28 and decline after about 31;
 *   - players retire between 34 and 39 (probability rises with age);
 *   - each club is refilled to its squad template with generated fictional
 *     youth players (age 16-19, original invented names, overall 35-70,
 *     a few high-potential);
 *   - fully deterministic for a given (players, season, seed) triple.
 *
 * No real or licensed player names are used or produced.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.SeasonGenerator = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var BASE_SEASON = 2026; // input players.json describes the 2026/27 squads
  var MIN_SEASON = 2027;
  var MAX_SEASON = 2050;

  var POSITIONS = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"];

  // Squad template each club is refilled toward (24 players).
  var SQUAD_TEMPLATE = {
    GK: 3, CB: 4, LB: 2, RB: 2, CDM: 2, CM: 3, CAM: 2, LW: 2, RW: 2, ST: 2
  };
  var MIN_SQUAD = 22;
  var MAX_SQUAD = 25;

  // Overall rating = position-weighted mean of the six attributes.
  var OVERALL_WEIGHTS = {
    GK:  { pace: 0.10, shooting: 0.10, passing: 0.15, dribbling: 0.10, defending: 0.35, physical: 0.20 },
    CB:  { pace: 0.10, shooting: 0.05, passing: 0.15, dribbling: 0.05, defending: 0.40, physical: 0.25 },
    LB:  { pace: 0.20, shooting: 0.10, passing: 0.15, dribbling: 0.10, defending: 0.30, physical: 0.15 },
    RB:  { pace: 0.20, shooting: 0.10, passing: 0.15, dribbling: 0.10, defending: 0.30, physical: 0.15 },
    CDM: { pace: 0.075, shooting: 0.075, passing: 0.25, dribbling: 0.10, defending: 0.30, physical: 0.20 },
    CM:  { pace: 0.10, shooting: 0.10, passing: 0.30, dribbling: 0.20, defending: 0.15, physical: 0.15 },
    CAM: { pace: 0.10, shooting: 0.20, passing: 0.30, dribbling: 0.25, defending: 0.075, physical: 0.075 },
    LW:  { pace: 0.25, shooting: 0.20, passing: 0.15, dribbling: 0.30, defending: 0.05, physical: 0.05 },
    RW:  { pace: 0.25, shooting: 0.20, passing: 0.15, dribbling: 0.30, defending: 0.05, physical: 0.05 },
    ST:  { pace: 0.20, shooting: 0.35, passing: 0.05, dribbling: 0.20, defending: 0.05, physical: 0.15 }
  };

  var ATTRIBUTES = ["pace", "shooting", "passing", "dribbling", "defending", "physical"];

  // ---------------------------------------------------------------------------
  // Deterministic PRNG helpers (xmur3 string hash + mulberry32)
  // ---------------------------------------------------------------------------

  function xmur3(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return h >>> 0;
    };
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rngFor(seed, season, step) {
    return mulberry32(xmur3(String(seed) + "|" + season + "|" + step)());
  }

  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  // ---------------------------------------------------------------------------
  // Fictional name generation (invented syllables, no real player names)
  // ---------------------------------------------------------------------------

  var SYLLABLE_SETS = [
    { first: ["Ari", "Bren", "Cas", "Dor", "El", "Fen", "Gal", "Har", "Iv", "Jor", "Kel", "Lom", "Mar", "Niv", "Ost", "Per", "Quil", "Ros", "Sen", "Tav", "Ul", "Vor", "Wil", "Yan", "Zel"],
      last: ["aran", "bek", "cor", "din", "esk", "fol", "gar", "holm", "ik", "jan", "kor", "lund", "mir", "nov", "or", "pin", "quer", "ros", "sen", "tek", "ur", "vik", "wer", "xan", "ov"] },
    { first: ["Abel", "Bako", "Ciro", "Davi", "Eno", "Faro", "Gio", "Hesa", "Ido", "Jalo", "Kimo", "Lero", "Mosi", "Nalo", "Oti", "Piri", "Quen", "Ravi", "Sulo", "Temo", "Udo", "Vito", "Wemi", "Yori", "Zubo"],
      last: ["adi", "bari", "ceni", "dolo", "ega", "fari", "gona", "hisi", "ila", "jumo", "kete", "lavi", "mani", "noro", "oka", "pulu", "qari", "rito", "sala", "tumi", "uva", "vero", "wani", "yalo", "zemi"] },
    { first: ["An", "Bel", "Cr", "Dv", "Er", "Fr", "Gr", "Hl", "Ir", "Jl", "Kr", "Lv", "Mr", "Nv", "Or", "Pr", "Qr", "Sr", "Tr", "Vr", "Wr", "Yr", "Zl", "Zm", "Br"],
      last: ["akov", "enko", "ic", "in", "kin", "lov", "mir", "nin", "off", "ovic", "ski", "tin", "ulin", "vin", "yev", "zin", "chev", "drov", "ev", "gov", "hov", "jic", "kov", "lyov", "man"] }
  ];

  function buildName(rng, usedNames) {
    for (var attempt = 0; attempt < 50; attempt++) {
      var set = SYLLABLE_SETS[randInt(rng, 0, SYLLABLE_SETS.length - 1)];
      var first = set.first[randInt(rng, 0, set.first.length - 1)] +
                  set.first[randInt(rng, 0, set.first.length - 1)].toLowerCase();
      var last = set.last[randInt(rng, 0, set.last.length - 1)] +
                 set.last[randInt(rng, 0, set.last.length - 1)];
      last = last.charAt(0).toUpperCase() + last.slice(1);
      var name = first + " " + last;
      if (!usedNames[name]) {
        usedNames[name] = true;
        return name;
      }
    }
    // Extremely unlikely fallback: append a numeric tag.
    var tag = randInt(rng, 100, 999);
    var fallback = "Player" + tag + " Generated";
    usedNames[fallback] = true;
    return fallback;
  }

  var NATIONALITY_POOL = [
    "England", "Spain", "Italy", "Germany", "France", "Brazil", "Argentina",
    "Portugal", "Netherlands", "Belgium", "Egypt", "Morocco", "Nigeria",
    "Senegal", "Ghana", "Japan", "South Korea", "USA", "Mexico", "Uruguay",
    "Colombia", "Croatia", "Denmark", "Sweden", "Norway", "Poland", "Turkey",
    "Algeria", "Cameroon", "Ivory Coast", "Australia", "Canada", "Chile",
    "Austria", "Switzerland", "Scotland", "Wales", "Ireland", "Greece", "Serbia"
  ];

  // ---------------------------------------------------------------------------
  // Core helpers
  // ---------------------------------------------------------------------------

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function computeOverall(position, attrs) {
    var w = OVERALL_WEIGHTS[position] || OVERALL_WEIGHTS.CM;
    var sum = 0;
    for (var i = 0; i < ATTRIBUTES.length; i++) {
      sum += (attrs[ATTRIBUTES[i]] || 50) * w[ATTRIBUTES[i]];
    }
    return clamp(Math.round(sum), 1, 99);
  }

  // Attribute delta range per age band: ratings rise until ~25-28, fall after ~31.
  function growthRange(age) {
    if (age <= 21) return [2, 5];
    if (age <= 24) return [1, 3];
    if (age <= 28) return [-1, 2]; // peak years
    if (age <= 30) return [-1, 1];
    if (age === 31) return [-2, 0];
    if (age === 32) return [-3, -1];
    if (age === 33) return [-4, -1];
    return [-5, -2];
  }

  function retirementChance(age) {
    if (age < 34) return 0;
    if (age === 34) return 0.10;
    if (age === 35) return 0.25;
    if (age === 36) return 0.45;
    if (age === 37) return 0.65;
    if (age === 38) return 0.85;
    return 1.0; // everyone retires by 39
  }

  function extractPlayers(input) {
    if (Array.isArray(input)) return input;
    if (input && Array.isArray(input.players)) return input.players;
    if (input && Array.isArray(input.data)) return input.data;
    throw new Error("players input must be an array, or an object with a 'players' (or 'data') array");
  }

  function clonePlayer(p) {
    var out = {};
    for (var k in p) {
      if (Object.prototype.hasOwnProperty.call(p, k)) out[k] = p[k];
    }
    // Tolerate alternate club field names; unknown extra fields pass through.
    if (out.club_id == null) out.club_id = out.club != null ? out.club : out.team_id;
    if (out.club_id == null) out.club_id = "unknown-club";
    if (typeof out.position !== "string" || !OVERALL_WEIGHTS[out.position]) out.position = "CM";
    if (typeof out.age !== "number" || !isFinite(out.age)) out.age = 25;
    return out;
  }

  function groupByClub(players) {
    var clubs = {};
    for (var i = 0; i < players.length; i++) {
      var cid = players[i].club_id;
      if (!clubs[cid]) clubs[cid] = [];
      clubs[cid].push(players[i]);
    }
    return clubs;
  }

  // ---------------------------------------------------------------------------
  // One season step
  // ---------------------------------------------------------------------------

  function makeYouth(rng, clubId, position, season, seq, usedNames) {
    var attrs = {};
    // A few youth are high-potential (top of, or slightly above, the 35-70 band).
    var highPotential = rng() < 0.08;
    var target = highPotential ? randInt(rng, 63, 75) : randInt(rng, 40, 62);
    for (var i = 0; i < ATTRIBUTES.length; i++) {
      attrs[ATTRIBUTES[i]] = clamp(target + randInt(rng, -8, 8), 1, 99);
    }
    return {
      id: "youth-" + season + "-" + seq,
      name: buildName(rng, usedNames),
      club_id: clubId,
      position: position,
      age: randInt(rng, 16, 19),
      nationality: NATIONALITY_POOL[randInt(rng, 0, NATIONALITY_POOL.length - 1)],
      overall: computeOverall(position, attrs),
      pace: attrs.pace,
      shooting: attrs.shooting,
      passing: attrs.passing,
      dribbling: attrs.dribbling,
      defending: attrs.defending,
      physical: attrs.physical
    };
  }

  function stepOneSeason(players, season, seed, usedNames) {
    var rng = rngFor(seed, season, "evolve");
    var survivors = [];
    var seq = 0;

    // Age, adjust ratings, retire.
    for (var i = 0; i < players.length; i++) {
      var p = clonePlayer(players[i]);
      if (typeof p.name !== "string" || !p.name) p.name = buildName(rng, usedNames);
      p.age = p.age + 1;
      var range = growthRange(p.age);
      var attrs = {};
      for (var a = 0; a < ATTRIBUTES.length; a++) {
        var key = ATTRIBUTES[a];
        var delta = randInt(rng, range[0], range[1]);
        // Pace and physical fade a little faster once past 30.
        if (p.age >= 31 && (key === "pace" || key === "physical")) delta -= 1;
        attrs[key] = clamp((p[key] != null ? p[key] : 50) + delta, 1, 99);
      }
      for (var k in attrs) p[k] = attrs[k];
      p.overall = computeOverall(p.position, attrs);
      if (p.age < 34 || rng() >= retirementChance(p.age)) {
        survivors.push(p);
        usedNames[p.name] = true;
      }
    }

    // Refill each club to its template with youth.
    var clubs = groupByClub(survivors);
    var youthRng = rngFor(seed, season, "youth");
    var result = [];
    var clubIds = Object.keys(clubs).sort();
    for (var c = 0; c < clubIds.length; c++) {
      var squad = clubs[clubIds[c]];
      var counts = {};
      for (var s = 0; s < squad.length; s++) {
        counts[squad[s].position] = (counts[squad[s].position] || 0) + 1;
      }
      // Fill missing template positions first, then top up to MIN_SQUAD.
      var target = Math.max(MIN_SQUAD, 24);
      for (var t = 0; t < POSITIONS.length; t++) {
        var pos = POSITIONS[t];
        var need = (SQUAD_TEMPLATE[pos] || 0) - (counts[pos] || 0);
        while (need > 0 && squad.length < MAX_SQUAD) {
          seq++;
          var y = makeYouth(youthRng, clubIds[c], pos, season, seq, usedNames);
          squad.push(y);
          counts[pos] = (counts[pos] || 0) + 1;
          need--;
        }
      }
      while (squad.length < target && squad.length < MAX_SQUAD) {
        var posAny = POSITIONS[randInt(youthRng, 0, POSITIONS.length - 1)];
        seq++;
        squad.push(makeYouth(youthRng, clubIds[c], posAny, season, seq, usedNames));
      }
      for (var r = 0; r < squad.length; r++) result.push(squad[r]);
    }
    return result;
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Generate squads for a target season from the 2026/27 baseline players.
   *
   * @param {Array|Object} playersInput  players.json content (array or {players:[...]}).
   * @param {number|string} targetSeason Season year, 2027..2050 (e.g. 2030).
   * @param {string|number} [seed="default-seed"]  Any string/number; same seed,
   *        same players and same season always give the same output.
   * @returns {Array} new players array for the target season.
   */
  function generateSeason(playersInput, targetSeason, seed) {
    var season = parseInt(targetSeason, 10);
    if (!isFinite(season)) throw new Error("season must be a number, e.g. 2030");
    if (seed === undefined || seed === null) seed = "default-seed";

    var players = extractPlayers(playersInput).map(clonePlayer);
    if (season <= BASE_SEASON) return players;
    if (season > MAX_SEASON) {
      throw new Error("season out of range: supported " + MIN_SEASON + ".." + MAX_SEASON);
    }

    var usedNames = {};
    for (var s = BASE_SEASON + 1; s <= season; s++) {
      players = stepOneSeason(players, s, seed, usedNames);
    }
    return players;
  }

  var api = {
    generateSeason: generateSeason,
    BASE_SEASON: BASE_SEASON,
    MIN_SEASON: MIN_SEASON,
    MAX_SEASON: MAX_SEASON,
    POSITIONS: POSITIONS
  };

  // ---------------------------------------------------------------------------
  // Node CLI: node season-generator.js <players.json> <season> [--seed S] [--out file]
  // ---------------------------------------------------------------------------

  if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
    var fs = require("fs");
    var args = process.argv.slice(2);
    if (args.length < 2) {
      console.error("Usage: node season-generator.js <players.json> <season> [--seed S] [--out file]");
      process.exit(1);
    }
    var inputPath = args[0];
    var targetSeason = args[1];
    var seed = "default-seed";
    var outPath = null;
    for (var i = 2; i < args.length; i++) {
      if (args[i] === "--seed" && i + 1 < args.length) seed = args[++i];
      else if (args[i] === "--out" && i + 1 < args.length) outPath = args[++i];
    }
    var input = JSON.parse(fs.readFileSync(inputPath, "utf8"));
    var output = generateSeason(input, targetSeason, seed);
    var json = JSON.stringify(output, null, 2) + "\n";
    if (outPath) {
      fs.writeFileSync(outPath, json, "utf8");
      console.log("Wrote " + output.length + " players for season " + targetSeason + " to " + outPath);
    } else {
      process.stdout.write(json);
    }
  }

  return api;
});
