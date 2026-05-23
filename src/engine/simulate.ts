import type { Team, Match, GroupStanding, GroupResult, SimulationResult, SimConfig } from '../types';

export const DEFAULT_SIM_CONFIG: SimConfig = {
  k: 1.0,
  rho: -0.13,
};

// --- PRNG ---

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let rng = Math.random;

export function setSimulationSeed(seed: number) {
  rng = mulberry32(seed);
}

// --- Dixon-Coles model ---
// λ_home = exp(0.30 + k·Δr + γ + hostAdv),  μ_away = exp(0.30 − k·Δr + hostAdv)
// hostAdv = HOST_ADV when the team is a 2026 WC host nation (MX, US, CA)
//
// Low-score correction τ (ρ ≈ −0.13):
//   0-0: τ = 1 − λμρ  → increases 0-0 probability
//   1-1: τ = 1 − ρ    → increases 1-1 probability
//   0-1: τ = 1 + λρ   → decreases 0-1 probability
//   1-0: τ = 1 + μρ   → decreases 1-0 probability

const MAX_GOALS = 15;
const LAMBDA_MAX = 6.0;

// Host nations always receive a home-soil log-boost regardless of home/away designation
export const HOST_CODES = new Set(['mx', 'us', 'ca']);
export const HOST_ADV = 0.20;

function simulateMatch(home: Team, away: Team, cfg: SimConfig): Match {
  const dr = (home.rating - away.rating) / 100;
  const homeAdv = HOST_CODES.has(home.code) ? HOST_ADV : 0;
  const awayAdv = HOST_CODES.has(away.code) ? HOST_ADV : 0;
  const lambda = Math.min(LAMBDA_MAX, Math.exp(0.30 + cfg.k * dr + homeAdv));
  const mu = Math.min(LAMBDA_MAX, Math.exp(0.30 - cfg.k * dr + awayAdv));
  const rho = cfg.rho;

  const r = rng();
  let cumul = 0;

  // Pre-compute Poisson PMF via recurrence: p(k) = p(k-1) * lambda / k
  let ph = Math.exp(-lambda);
  let phArr = [ph];
  for (let i = 1; i <= MAX_GOALS; i++) {
    ph = ph * lambda / i;
    phArr.push(ph);
  }

  let pa = Math.exp(-mu);
  let paArr = [pa];
  for (let i = 1; i <= MAX_GOALS; i++) {
    pa = pa * mu / i;
    paArr.push(pa);
  }

  for (let h = 0; h <= MAX_GOALS; h++) {
    for (let a = 0; a <= MAX_GOALS; a++) {
      let t = 1.0;
      if (h <= 1 && a <= 1) {
        if      (h === 0 && a === 0) t = 1 - lambda * mu * rho;
        else if (h === 0 && a === 1) t = 1 + lambda * rho;
        else if (h === 1 && a === 0) t = 1 + mu * rho;
        else                         t = 1 - rho;
      }
      cumul += phArr[h] * paArr[a] * t;
      if (r <= cumul) {
        return { home: home.code, away: away.code, homeGoals: h, awayGoals: a, played: true };
      }
    }
  }

  // Fallback for floating-point edge: return the last cell
  return { home: home.code, away: away.code, homeGoals: MAX_GOALS, awayGoals: MAX_GOALS, played: true };
}

function simulatePenalties(home: Team, away: Team): { home: number; away: number } {
  // Penalty probability influenced by rating (±5% max effect)
  const base = 0.75;
  const bias = 0.05 * (home.rating - away.rating) / 100;
  const pH = Math.min(0.85, Math.max(0.55, base + bias));
  const pA = Math.min(0.85, Math.max(0.55, base - bias));

  let ph = 0, pa = 0;
  while (ph === pa) {
    ph = 0; pa = 0;
    for (let i = 0; i < 5; i++) {
      if (rng() < pH) ph++;
      if (rng() < pA) pa++;
    }
    if (ph === pa) {
      if (rng() < 0.5 + bias) ph++; else pa++;
    }
  }
  return { home: ph, away: pa };
}

function simulateKnockoutMatch(home: Team, away: Team, cfg: SimConfig): Match {
  const m = simulateMatch(home, away, cfg);
  if (m.homeGoals === m.awayGoals) {
    m.penalties = simulatePenalties(home, away);
  }
  return m;
}

function getWinner(match: Match): string {
  if (!match.penalties) {
    return match.homeGoals! > match.awayGoals! ? match.home : match.away;
  }
  return match.penalties.home > match.penalties.away ? match.home : match.away;
}

// --- Group stage ---

// Official 2026 WC group stage match schedule (home, away) per group
const GROUP_MATCH_ORDERS: Record<string, [string, string][]> = {
  A: [['mx','za'],['kr','cz'],['cz','za'],['mx','kr'],['cz','mx'],['za','kr']],
  B: [['ca','ba'],['qa','ch'],['ch','ba'],['ca','qa'],['ch','ca'],['ba','qa']],
  C: [['br','ma'],['ht','gb-sct'],['gb-sct','ma'],['br','ht'],['gb-sct','br'],['ma','ht']],
  D: [['us','py'],['au','tr'],['us','au'],['tr','py'],['tr','us'],['py','au']],
  E: [['de','cw'],['ci','ec'],['de','ci'],['ec','cw'],['cw','ci'],['ec','de']],
  F: [['nl','jp'],['se','tn'],['nl','se'],['tn','jp'],['jp','se'],['tn','nl']],
  G: [['be','eg'],['ir','nz'],['be','ir'],['nz','eg'],['eg','ir'],['nz','be']],
  H: [['es','cv'],['sa','uy'],['es','sa'],['uy','cv'],['cv','sa'],['uy','es']],
  I: [['fr','sn'],['iq','no'],['fr','iq'],['no','sn'],['no','fr'],['sn','iq']],
  J: [['ar','dz'],['at','jo'],['ar','at'],['jo','dz'],['dz','at'],['jo','ar']],
  K: [['pt','cd'],['uz','co'],['pt','uz'],['co','cd'],['co','pt'],['cd','uz']],
  L: [['gb-eng','hr'],['gh','pa'],['gb-eng','gh'],['pa','hr'],['pa','gb-eng'],['hr','gh']],
};

function simulateGroupStage(teams: Team[], cfg: SimConfig): GroupResult[] {
  const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  return groups.map(group => {
    const groupTeams = teams.filter(t => t.group === group);
    const order = GROUP_MATCH_ORDERS[group];
    const matches: Match[] = order.map(([hCode, aCode]) => {
      const h = groupTeams.find(t => t.code === hCode)!;
      const a = groupTeams.find(t => t.code === aCode)!;
      return simulateMatch(h, a, cfg);
    });

    const map: Record<string, GroupStanding> = {};
    for (const t of groupTeams) {
      map[t.code] = { teamCode: t.code, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 };
    }

    for (const m of matches) {
      const h = map[m.home], a = map[m.away];
      h.played++; a.played++;
      h.gf += m.homeGoals!; h.ga += m.awayGoals!;
      a.gf += m.awayGoals!; a.ga += m.homeGoals!;
      h.gd = h.gf - h.ga; a.gd = a.gf - a.ga;
      if (m.homeGoals! > m.awayGoals!)      { h.won++; h.points += 3; a.lost++; }
      else if (m.homeGoals! < m.awayGoals!) { a.won++; a.points += 3; h.lost++; }
      else                                   { h.drawn++; h.points++; a.drawn++; a.points++; }
    }

    const standings = Object.values(map).sort((a, b) =>
      b.points - a.points || b.gd - a.gd || b.gf - a.gf
    );

    return { group, standings, matches };
  });
}

function getBestThirds(groups: GroupResult[]): GroupStanding[] {
  return groups
    .map(g => g.standings[2])
    .sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf)
    .slice(0, 8);
}

// Official R32 third-place slot eligibility (matchIdx = index in r32 array, matches 73–88)
// M74=r32[1], M77=r32[4], M79=r32[6], M80=r32[7], M81=r32[8], M82=r32[9], M85=r32[12], M87=r32[14]
const THIRD_SLOTS: [number, string[]][] = [
  [1,  ['A','B','C','D','F']],
  [4,  ['C','D','F','G','H']],
  [6,  ['C','E','F','H','I']],
  [7,  ['E','H','I','J','K']],
  [8,  ['B','E','F','I','J']],
  [9,  ['A','E','H','I','J']],
  [12, ['E','F','G','I','J']],
  [14, ['D','E','I','J','L']],
];

// Greedy bipartite assignment: most-constrained-slot-first
function assignThirds(thirds: GroupStanding[], groupResults: GroupResult[]): Record<number, string> {
  const teamGroup: Record<string, string> = {};
  for (const gr of groupResults) {
    for (const s of gr.standings) teamGroup[s.teamCode] = gr.group;
  }

  const assigned: Record<number, string> = {};
  const used = new Set<string>();

  for (let pass = 0; pass < 8; pass++) {
    let bestSlotIdx = -1, bestCount = Infinity;
    for (const [idx, groups] of THIRD_SLOTS) {
      if (idx in assigned) continue;
      const count = thirds.filter(t => !used.has(t.teamCode) && groups.includes(teamGroup[t.teamCode])).length;
      if (count < bestCount) { bestCount = count; bestSlotIdx = idx; }
    }
    if (bestSlotIdx === -1) break;
    const slot = THIRD_SLOTS.find(([i]) => i === bestSlotIdx)!;
    const eligible = thirds.filter(t => !used.has(t.teamCode) && slot[1].includes(teamGroup[t.teamCode]));
    if (eligible.length > 0) {
      assigned[bestSlotIdx] = eligible[0].teamCode;
      used.add(eligible[0].teamCode);
    }
  }

  // Fallback: if greedy left any slot unassigned, fill with any remaining team
  const unassignedTeams = thirds.filter(t => !used.has(t.teamCode));
  for (const [idx] of THIRD_SLOTS) {
    if (!(idx in assigned) && unassignedTeams.length > 0) {
      assigned[idx] = unassignedTeams.shift()!.teamCode;
    }
  }

  return assigned;
}

// --- Main simulate ---

export function simulate(teams: Team[], config?: Partial<SimConfig>, seed?: number): SimulationResult {
  const cfg: SimConfig = { ...DEFAULT_SIM_CONFIG, ...config };

  if (seed !== undefined) setSimulationSeed(seed);
  else rng = Math.random;

  const groups = simulateGroupStage(teams, cfg);
  const thirds = getBestThirds(groups);
  const ta = assignThirds(thirds, groups);

  const getTeam = (code: string) => teams.find(t => t.code === code)!;
  const g = groups;
  const s = (gi: number, rank: number) => g[gi].standings[rank].teamCode;

  // R32 — official FIFA 2026 bracket (matches 73–88)
  const r32Codes: [string, string][] = [
    [s(0,1), s(1,1)],    // M73: RU-A vs RU-B
    [s(4,0), ta[1]],     // M74: W-E  vs 3rd(A/B/C/D/F)
    [s(5,0), s(2,1)],    // M75: W-F  vs RU-C
    [s(2,0), s(5,1)],    // M76: W-C  vs RU-F
    [s(8,0), ta[4]],     // M77: W-I  vs 3rd(C/D/F/G/H)
    [s(4,1), s(8,1)],    // M78: RU-E vs RU-I
    [s(0,0), ta[6]],     // M79: W-A  vs 3rd(C/E/F/H/I)
    [s(11,0), ta[7]],    // M80: W-L  vs 3rd(E/H/I/J/K)
    [s(3,0), ta[8]],     // M81: W-D  vs 3rd(B/E/F/I/J)
    [s(6,0), ta[9]],     // M82: W-G  vs 3rd(A/E/H/I/J)
    [s(10,1), s(11,1)],  // M83: RU-K vs RU-L
    [s(7,0), s(9,1)],    // M84: W-H  vs RU-J
    [s(1,0), ta[12]],    // M85: W-B  vs 3rd(E/F/G/I/J)
    [s(9,0), s(7,1)],    // M86: W-J  vs RU-H
    [s(10,0), ta[14]],   // M87: W-K  vs 3rd(D/E/I/J/L)
    [s(3,1), s(6,1)],    // M88: RU-D vs RU-G
  ];

  const r32 = r32Codes.map(([h, a]) => simulateKnockoutMatch(getTeam(h), getTeam(a), cfg));
  const w32 = r32.map(getWinner);

  // R16 — official pairings (matches 89–96)
  const R16_PAIRS = [[0,2],[1,4],[3,5],[6,7],[10,11],[8,9],[13,15],[12,14]];
  const r16 = R16_PAIRS.map(([a, b]) =>
    simulateKnockoutMatch(getTeam(w32[a]), getTeam(w32[b]), cfg)
  );
  const w16 = r16.map(getWinner);

  // QF — sequential pairing of R16 winners
  const qf: Match[] = [];
  for (let i = 0; i < 8; i += 2)
    qf.push(simulateKnockoutMatch(getTeam(w16[i]), getTeam(w16[i + 1]), cfg));
  const qfWinners = qf.map(getWinner);

  const sf: Match[] = [
    simulateKnockoutMatch(getTeam(qfWinners[0]), getTeam(qfWinners[1]), cfg),
    simulateKnockoutMatch(getTeam(qfWinners[2]), getTeam(qfWinners[3]), cfg),
  ];
  const sfWinners = sf.map(getWinner);
  const sfLosers = sf.map(m => getWinner(m) === m.home ? m.away : m.home);

  const third = simulateKnockoutMatch(getTeam(sfLosers[0]), getTeam(sfLosers[1]), cfg);
  const final = simulateKnockoutMatch(getTeam(sfWinners[0]), getTeam(sfWinners[1]), cfg);

  const champion = getWinner(final);
  const runnerUp = champion === final.home ? final.away : final.home;
  const thirdPlace = getWinner(third);

  return { groups, bracket: { r32, r16, qf, sf, third, final }, champion, runnerUp, thirdPlace };
}
