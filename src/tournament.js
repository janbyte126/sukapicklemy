export function nextPowerOf2(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

export function buildBracket(players) {
  const size = nextPowerOf2(players.length);
  const seeded = [...players];
  while (seeded.length < size) seeded.push(null); // bye

  // standard bracket seeding order for fairness
  const order = seedOrder(size);
  const slots = order.map((seedIdx) => seeded[seedIdx] ?? null);

  const round0 = [];
  for (let i = 0; i < slots.length; i += 2) {
    const p1 = slots[i];
    const p2 = slots[i + 1];
    round0.push({
      id: `r0-${i / 2}`,
      p1,
      p2,
      score1: "",
      score2: "",
      winner: p2 == null ? p1 : p1 == null ? p2 : null,
    });
  }

  const rounds = [round0];
  let count = round0.length;
  let r = 1;
  while (count > 1) {
    count = count / 2;
    const round = [];
    for (let i = 0; i < count; i++) {
      round.push({
        id: `r${r}-${i}`,
        p1: null,
        p2: null,
        score1: "",
        score2: "",
        winner: null,
      });
    }
    rounds.push(round);
    r++;
  }
  return advanceWinners(rounds);
}

// Recursive standard tournament seed order, e.g. size 8 -> [1,8,5,4,3,6,7,2] (0-indexed)
function seedOrder(size) {
  if (size === 1) return [0];
  const prev = seedOrder(size / 2);
  const out = [];
  prev.forEach((s) => {
    out.push(s);
    out.push(size - 1 - s);
  });
  return out;
}

function winnerOf(m) {
  const s1 = parseInt(m.score1, 10);
  const s2 = parseInt(m.score2, 10);
  if (!m.p1 || !m.p2 || isNaN(s1) || isNaN(s2) || s1 === s2) return null;
  return s1 > s2 ? m.p1 : m.p2;
}

// Fills every later round from the winners feeding into it. When a match's
// pairing changes its scores no longer apply, but they are remembered in
// `saved` and come back if the same pairing returns. That matters because a
// score passes through other values while it is being retyped.
function advanceWinners(rounds) {
  const next = rounds.map((round) => round.map((m) => ({ ...m })));
  for (let r = 1; r < next.length; r++) {
    next[r].forEach((m, i) => {
      const p1 = next[r - 1][i * 2].winner;
      const p2 = next[r - 1][i * 2 + 1].winner;
      if (p1 !== m.p1 || p2 !== m.p2) {
        if (m.score1 !== "" || m.score2 !== "") {
          m.saved = { p1: m.p1, p2: m.p2, score1: m.score1, score2: m.score2 };
        }
        const restore = m.saved && m.saved.p1 === p1 && m.saved.p2 === p2;
        m.score1 = restore ? m.saved.score1 : "";
        m.score2 = restore ? m.saved.score2 : "";
        m.p1 = p1;
        m.p2 = p2;
      }
      m.winner = winnerOf(m);
    });
  }
  return next;
}

export function scoreBracketMatch(rounds, roundIdx, matchId, which, value) {
  const next = rounds.map((round) => round.map((m) => ({ ...m })));
  const match = next[roundIdx].find((m) => m.id === matchId);
  if (!match) return rounds;
  if (which === 1) match.score1 = value;
  else match.score2 = value;
  match.winner = winnerOf(match);
  return advanceWinners(next);
}

export function roundLabel(roundIdx, totalRounds) {
  const remaining = totalRounds - roundIdx;
  if (remaining === 1) return "Final";
  if (remaining === 2) return "Semifinals";
  if (remaining === 3) return "Quarterfinals";
  return `Round ${roundIdx + 1}`;
}

// Round-robin schedule via the circle method: every player faces every
// other player exactly once, spread across the minimum number of rounds.
// Deterministic given roundIndex, so a single round can be recomputed later
// to extend an existing schedule without disturbing earlier rounds.
export function buildLeagueRound(players, roundIndex) {
  const list = [...players];
  if (list.length % 2 !== 0) list.push(null); // bye slot
  const n = list.length;
  const half = n / 2;

  let arr = [...list];
  for (let i = 0; i < roundIndex % (n - 1); i++) {
    arr = [arr[0], arr[n - 1], ...arr.slice(1, n - 1)];
  }

  const round = [];
  for (let i = 0; i < half; i++) {
    const p1 = arr[i];
    const p2 = arr[n - 1 - i];
    if (p1 == null || p2 == null) continue; // skip bye match
    round.push({
      id: `l${roundIndex}-${i}`,
      p1,
      p2,
      score1: "",
      score2: "",
      winner: null,
    });
  }
  return round;
}

export function buildLeague(players) {
  const numRounds = players.length % 2 === 0 ? players.length - 1 : players.length;
  const rounds = [];
  for (let r = 0; r < numRounds; r++) {
    const round = buildLeagueRound(players, r);
    if (round.length) rounds.push(round);
  }
  return rounds;
}

export function computeStandings(rosterNames, leagueRounds, isMixer) {
  const table = {};
  rosterNames.forEach((p) => {
    table[p] = { name: p, wins: 0, losses: 0, pf: 0, pa: 0, played: 0 };
  });
  leagueRounds.flat().forEach((m) => {
    const s1 = parseInt(m.score1, 10);
    const s2 = parseInt(m.score2, 10);
    if (isNaN(s1) || isNaN(s2) || s1 === s2) return;
    const side1 = isMixer ? m.p1Individuals : [m.p1];
    const side2 = isMixer ? m.p2Individuals : [m.p2];
    if (!side1 || !side2) return;
    side1.forEach((name) => {
      const row = table[name];
      if (!row) return;
      row.played += 1;
      row.pf += s1;
      row.pa += s2;
    });
    side2.forEach((name) => {
      const row = table[name];
      if (!row) return;
      row.played += 1;
      row.pf += s2;
      row.pa += s1;
    });
    const winSide = s1 > s2 ? side1 : side2;
    const loseSide = s1 > s2 ? side2 : side1;
    winSide.forEach((name) => table[name] && (table[name].wins += 1));
    loseSide.forEach((name) => table[name] && (table[name].losses += 1));
  });
  return Object.values(table).sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    const diffA = a.pf - a.pa;
    const diffB = b.pf - b.pa;
    if (diffB !== diffA) return diffB - diffA;
    return b.pf - a.pf;
  });
}

export function shuffleArray(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const partnerKey = (a, b) => [a, b].sort().join("::");

// Builds a single "mixer" round: randomly re-pairs individual players into
// fresh teams, then those teams face off. Tries a handful of shuffles to
// minimize repeat partnerships already recorded in `history` (mutated with
// this round's pairings before returning). Anyone left over when the roster
// doesn't divide evenly sits out.
export function buildOneMixerRound(players, history, roundIndex) {
  let bestTeams = null;
  let bestSitOut = null;
  let bestRepeats = Infinity;

  for (let attempt = 0; attempt < 60; attempt++) {
    const shuffled = shuffleArray(players);
    const sitOut = shuffled.length % 2 === 1 ? [shuffled[shuffled.length - 1]] : [];
    const usable = sitOut.length ? shuffled.slice(0, -1) : shuffled;
    const teams = [];
    for (let i = 0; i < usable.length; i += 2) {
      teams.push([usable[i], usable[i + 1]]);
    }
    const repeats = teams.filter((t) => history.has(partnerKey(t[0], t[1]))).length;
    if (repeats < bestRepeats) {
      bestRepeats = repeats;
      bestTeams = teams;
      bestSitOut = sitOut;
      if (repeats === 0) break;
    }
  }

  bestTeams.forEach((t) => history.add(partnerKey(t[0], t[1])));
  const teamOrder = shuffleArray(bestTeams);
  const matches = [];
  const sittingThisRound = [...bestSitOut];

  for (let i = 0; i < teamOrder.length; i += 2) {
    if (i + 1 < teamOrder.length) {
      const t1 = teamOrder[i];
      const t2 = teamOrder[i + 1];
      matches.push({
        id: `m${roundIndex}-${i / 2}`,
        p1: t1.join(" / "),
        p2: t2.join(" / "),
        p1Individuals: t1,
        p2Individuals: t2,
        score1: "",
        score2: "",
        winner: null,
      });
    } else {
      sittingThisRound.push(...teamOrder[i]);
    }
  }

  return { matches, sitting: sittingThisRound };
}

export function buildMixerLeague(players, numRounds) {
  const history = new Set();
  const rounds = [];
  const sitting = [];
  for (let r = 0; r < numRounds; r++) {
    const { matches, sitting: sit } = buildOneMixerRound(players, history, r);
    rounds.push(matches);
    sitting.push(sit);
  }
  return { rounds, sitting };
}

// Rebuilds the partner-history set from rounds already on screen, so an
// added round avoids repeating pairings that already happened.
export function partnerHistoryFrom(leagueRounds) {
  const history = new Set();
  leagueRounds.forEach((round) => {
    round.forEach((m) => {
      if (m.p1Individuals) history.add(partnerKey(m.p1Individuals[0], m.p1Individuals[1]));
      if (m.p2Individuals) history.add(partnerKey(m.p2Individuals[0], m.p2Individuals[1]));
    });
  });
  return history;
}
