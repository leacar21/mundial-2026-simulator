import { useState } from 'react';
import type { Match, Team } from '../types';
import { flagUrl, flagEmoji } from '../utils/flag';

type Props = {
  match: Match;
  teams: Team[];
  highlight?: boolean;
};

function FlagImg({ code, name }: { code: string; name: string }) {
  const [err, setErr] = useState(false);
  return !err ? (
    <img
      src={flagUrl(code)}
      alt={name}
      className="w-6 h-4 object-cover rounded-sm inline-block"
      onError={() => setErr(true)}
    />
  ) : (
    <span className="text-base leading-none">{flagEmoji(code)}</span>
  );
}

export function MatchCard({ match, teams, highlight }: Props) {
  const home = teams.find(t => t.code === match.home);
  const away = teams.find(t => t.code === match.away);
  if (!home || !away) return null;

  const homeWon = match.played && (
    match.penalties
      ? match.penalties.home > match.penalties.away
      : match.homeGoals! > match.awayGoals!
  );
  const awayWon = match.played && !homeWon;

  return (
    <div className={`flex items-center gap-2 text-sm rounded-md px-2 py-1.5 ${highlight ? 'bg-slate-600' : 'bg-slate-700/50'}`}>
      <div className={`flex items-center gap-1.5 flex-1 justify-end ${homeWon ? 'text-white font-semibold' : 'text-slate-400'}`}>
        <span className="truncate text-right max-w-[80px]">{home.name}</span>
        <FlagImg code={home.code} name={home.name} />
      </div>
      <div className="flex items-center gap-1 font-mono text-xs font-bold text-center min-w-[60px] justify-center">
        {match.played ? (
          <>
            <span className={homeWon ? 'text-white' : 'text-slate-400'}>{match.homeGoals}</span>
            <span className="text-slate-500">–</span>
            <span className={awayWon ? 'text-white' : 'text-slate-400'}>{match.awayGoals}</span>
            {match.penalties && (
              <span className="text-xs text-yellow-400 ml-1">
                ({match.penalties.home}–{match.penalties.away}p)
              </span>
            )}
          </>
        ) : (
          <span className="text-slate-500">vs</span>
        )}
      </div>
      <div className={`flex items-center gap-1.5 flex-1 ${awayWon ? 'text-white font-semibold' : 'text-slate-400'}`}>
        <FlagImg code={away.code} name={away.name} />
        <span className="truncate max-w-[80px]">{away.name}</span>
      </div>
    </div>
  );
}
