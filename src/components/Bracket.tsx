import { useState } from 'react';
import type { Bracket as BracketType, Match, Team } from '../types';
import { flagUrl, flagEmoji } from '../utils/flag';

// ── Layout constants ──────────────────────────────────────────────────────────
const SLOT_H  = 82;   // px per R32 slot (total height = 8 × SLOT_H)
const MATCH_H = 70;   // fixed match-card height
const MATCH_W = 162;  // match-card width
const CONN_W  = 22;   // connector SVG width
const N       = 8;    // R32 matches per arm
const TOTAL_H = N * SLOT_H;   // 656 px
const CONN_CLR = '#475569';   // slate-600

// Center y of a match slot: round r, position i within that round
function sc(r: number, i: number): number {
  return (2 * i + 1) * SLOT_H * (1 << r) / 2;
}
// Top y of a match card inside its slot
function st(r: number, i: number): number {
  return sc(r, i) - MATCH_H / 2;
}

// ── Primitives ────────────────────────────────────────────────────────────────

function FlagImg({ code, name }: { code: string; name: string }) {
  const [err, setErr] = useState(false);
  return !err
    ? <img src={flagUrl(code)} alt={name} className="w-5 h-3.5 object-cover rounded-sm flex-shrink-0" onError={() => setErr(true)} />
    : <span className="text-sm">{flagEmoji(code)}</span>;
}

function getWinner(m: Match): string {
  if (!m.penalties) return m.homeGoals! > m.awayGoals! ? m.home : m.away;
  return m.penalties.home > m.penalties.away ? m.home : m.away;
}

function MatchCard({ match, teams, gold }: { match: Match; teams: Team[]; gold?: boolean }) {
  const home = teams.find(t => t.code === match.home);
  const away = teams.find(t => t.code === match.away);
  if (!home || !away) return null;

  const winner = getWinner(match);
  const hw = winner === match.home;
  const rowH = match.penalties ? 26 : 35;

  return (
    <div
      className={`overflow-hidden rounded border bg-slate-800 ${gold ? 'border-yellow-500/70' : 'border-slate-600'}`}
      style={{ width: MATCH_W, height: MATCH_H }}
    >
      <div
        className={`flex items-center gap-1 px-1.5 border-b border-slate-700/50 ${hw ? 'text-white font-semibold' : 'text-slate-400'}`}
        style={{ height: rowH, lineHeight: 1 }}
      >
        <FlagImg code={home.code} name={home.name} />
        <span className="flex-1 truncate text-[11px]">{home.name}</span>
        <span className="font-mono text-[11px] tabular-nums ml-0.5">{match.homeGoals}</span>
      </div>
      <div
        className={`flex items-center gap-1 px-1.5 ${!hw ? 'text-white font-semibold' : 'text-slate-400'}`}
        style={{ height: rowH, lineHeight: 1 }}
      >
        <FlagImg code={away.code} name={away.name} />
        <span className="flex-1 truncate text-[11px]">{away.name}</span>
        <span className="font-mono text-[11px] tabular-nums ml-0.5">{match.awayGoals}</span>
      </div>
      {match.penalties && (
        <div
          className="text-[9px] text-yellow-400 bg-yellow-900/40 text-center"
          style={{ height: 18, lineHeight: '18px' }}
        >
          pen {match.penalties.home}–{match.penalties.away}
        </div>
      )}
    </div>
  );
}

// ── Round column ──────────────────────────────────────────────────────────────
// Renders match cards absolutely positioned within a TOTAL_H-tall container.

function RoundCol({ r, matches, teams, gold }: { r: number; matches: Match[]; teams: Team[]; gold?: boolean }) {
  return (
    <div className="relative flex-shrink-0" style={{ width: MATCH_W, height: TOTAL_H }}>
      {matches.map((m, i) => (
        <div key={i} className="absolute" style={{ top: st(r, i), left: 0 }}>
          <MatchCard match={m} teams={teams} gold={gold} />
        </div>
      ))}
    </div>
  );
}

// ── Connector SVGs ────────────────────────────────────────────────────────────

// Left arm: N → N/2  (each pair of matches on the left converges to one on the right)
function ConvConn({ r }: { r: number }) {
  const pairs = (N >> r) >> 1;
  const x = CONN_W / 2;
  return (
    <svg className="flex-shrink-0" width={CONN_W} height={TOTAL_H}>
      {Array.from({ length: pairs }, (_, i) => {
        const y0 = sc(r,     2 * i);
        const y1 = sc(r,     2 * i + 1);
        const ym = sc(r + 1, i);
        return (
          <g key={i} stroke={CONN_CLR} strokeWidth={1} fill="none">
            <line x1={0}      y1={y0} x2={x}      y2={y0} />
            <line x1={x}      y1={y0} x2={x}      y2={y1} />
            <line x1={0}      y1={y1} x2={x}      y2={y1} />
            <line x1={x}      y1={ym} x2={CONN_W} y2={ym} />
          </g>
        );
      })}
    </svg>
  );
}

// Right arm: N/2 → N  (one match on the left branches to two on the right)
function DivConn({ toR }: { toR: number }) {
  const sources = (N >> toR) >> 1;
  const x = CONN_W / 2;
  return (
    <svg className="flex-shrink-0" width={CONN_W} height={TOTAL_H}>
      {Array.from({ length: sources }, (_, i) => {
        const ys = sc(toR + 1, i);
        const y0 = sc(toR,     2 * i);
        const y1 = sc(toR,     2 * i + 1);
        return (
          <g key={i} stroke={CONN_CLR} strokeWidth={1} fill="none">
            <line x1={0}      y1={ys} x2={x}      y2={ys} />
            <line x1={x}      y1={y0} x2={x}      y2={y1} />
            <line x1={x}      y1={y0} x2={CONN_W} y2={y0} />
            <line x1={x}      y1={y1} x2={CONN_W} y2={y1} />
          </g>
        );
      })}
    </svg>
  );
}

// Straight horizontal: SF ↔ Final  (both at sc(3,0) = TOTAL_H/2)
function StraightConn() {
  const y = sc(3, 0);
  return (
    <svg className="flex-shrink-0" width={CONN_W} height={TOTAL_H}>
      <line x1={0} y1={y} x2={CONN_W} y2={y} stroke={CONN_CLR} strokeWidth={1} />
    </svg>
  );
}

// ── Round label row ───────────────────────────────────────────────────────────

function Label({ w, text, gold }: { w: number; text: string; gold?: boolean }) {
  return (
    <div
      className={`flex-shrink-0 text-center text-[10px] font-semibold uppercase tracking-wider pb-2 ${gold ? 'text-yellow-400' : 'text-slate-500'}`}
      style={{ width: w }}
    >
      {text}
    </div>
  );
}

// ── Champion banner ───────────────────────────────────────────────────────────

function ChampionBanner({ champion, runnerUp, thirdPlace, teams }: {
  champion: string; runnerUp: string; thirdPlace: string; teams: Team[];
}) {
  const c  = teams.find(t => t.code === champion);
  const r  = teams.find(t => t.code === runnerUp);
  const tp = teams.find(t => t.code === thirdPlace);

  return (
    <div className="flex flex-wrap gap-4 justify-center my-6">
      {[
        { team: c,  label: '🥇 Campeón',      bg: 'bg-yellow-900/40 border-yellow-500' },
        { team: r,  label: '🥈 Finalista',     bg: 'bg-slate-700/60 border-slate-500'  },
        { team: tp, label: '🥉 Tercer lugar',  bg: 'bg-orange-900/40 border-orange-600'},
      ].map(({ team, label, bg }) => team ? (
        <div key={team.code} className={`flex flex-col items-center gap-2 rounded-xl border px-6 py-4 ${bg}`}>
          <span className="text-xs text-slate-400">{label}</span>
          <img src={flagUrl(team.code)} alt={team.name} className="w-16 h-11 object-cover rounded shadow-lg" onError={e => (e.currentTarget.style.display = 'none')} />
          <span className="font-bold text-white text-sm">{team.name}</span>
        </div>
      ) : null)}
    </div>
  );
}

// ── Main bracket component ────────────────────────────────────────────────────

type Props = {
  bracket: BracketType;
  teams: Team[];
  champion: string;
  runnerUp: string;
  thirdPlace: string;
};

export function Bracket({ bracket, teams, champion, runnerUp, thirdPlace }: Props) {
  // Left arm R32 order: which r32 indices feed into which r16
  //  r16[0] ← r32[0], r32[2]
  //  r16[1] ← r32[1], r32[4]
  //  r16[2] ← r32[3], r32[5]
  //  r16[3] ← r32[6], r32[7]
  const leftR32 = [0, 2, 1, 4, 3, 5, 6, 7].map(i => bracket.r32[i]);
  const leftR16 = bracket.r16.slice(0, 4);
  const leftQF  = bracket.qf.slice(0, 2);
  const leftSF  = [bracket.sf[0]];

  // Right arm R32 order:
  //  r16[4] ← r32[10], r32[11]
  //  r16[5] ← r32[8],  r32[9]
  //  r16[6] ← r32[13], r32[15]
  //  r16[7] ← r32[12], r32[14]
  const rightSF  = [bracket.sf[1]];
  const rightQF  = bracket.qf.slice(2, 4);
  const rightR16 = bracket.r16.slice(4, 8);
  const rightR32 = [10, 11, 8, 9, 13, 15, 12, 14].map(i => bracket.r32[i]);

  const COLS_W = 9 * MATCH_W + 8 * CONN_W; // total width of bracket tree

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Eliminatorias</h2>

      <ChampionBanner champion={champion} runnerUp={runnerUp} thirdPlace={thirdPlace} teams={teams} />

      <div className="overflow-x-auto pb-4">
        {/* Round labels */}
        <div className="flex" style={{ width: COLS_W }}>
          <Label w={MATCH_W} text="R32" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="Octavos" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="Cuartos" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="Semis" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="⚽ Final" gold />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="Semis" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="Cuartos" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="Octavos" />
          <Label w={CONN_W}  text="" />
          <Label w={MATCH_W} text="R32" />
        </div>

        {/* Bracket tree */}
        <div className="flex" style={{ width: COLS_W }}>
          {/* ── Left arm (R32 → SF) ── */}
          <RoundCol r={0} matches={leftR32} teams={teams} />
          <ConvConn r={0} />
          <RoundCol r={1} matches={leftR16} teams={teams} />
          <ConvConn r={1} />
          <RoundCol r={2} matches={leftQF}  teams={teams} />
          <ConvConn r={2} />
          <RoundCol r={3} matches={leftSF}  teams={teams} />
          <StraightConn />

          {/* ── Final (center) ── */}
          <RoundCol r={3} matches={[bracket.final]} teams={teams} gold />

          {/* ── Right arm (SF → R32) ── */}
          <StraightConn />
          <RoundCol r={3} matches={rightSF}  teams={teams} />
          <DivConn toR={2} />
          <RoundCol r={2} matches={rightQF}  teams={teams} />
          <DivConn toR={1} />
          <RoundCol r={1} matches={rightR16} teams={teams} />
          <DivConn toR={0} />
          <RoundCol r={0} matches={rightR32} teams={teams} />
        </div>

        {/* Third place match */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">🥉 Tercer puesto</span>
          <MatchCard match={bracket.third} teams={teams} />
        </div>
      </div>
    </div>
  );
}
