export type Confederation = 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';

export type SimConfig = {
  k: number;      // strength spread: how much Δrating translates to Δgoals (default 1.0)
  rho: number;    // Dixon-Coles low-score correction (default -0.13)
};

export type Team = {
  code: string;
  name: string;
  confederation: Confederation;
  rating: number;
  group: string;
};

export type Match = {
  home: string;
  away: string;
  homeGoals?: number;
  awayGoals?: number;
  penalties?: { home: number; away: number };
  played: boolean;
};

export type GroupStanding = {
  teamCode: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
};

export type GroupResult = {
  group: string;
  standings: GroupStanding[];
  matches: Match[];
};

export type Bracket = {
  r32: Match[];
  r16: Match[];
  qf: Match[];
  sf: Match[];
  third: Match;
  final: Match;
};

export type SimulationResult = {
  groups: GroupResult[];
  bracket: Bracket;
  champion: string;
  runnerUp: string;
  thirdPlace: string;
};
