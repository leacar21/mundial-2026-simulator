import { useState } from 'react';
import type { GroupStanding, Team } from '../types';
import { flagUrl, flagEmoji } from '../utils/flag';

type Props = {
  standings: GroupStanding[];
  teams: Team[];
  qualifiedCodes: Set<string>;
};

function FlagImg({ code, name }: { code: string; name: string }) {
  const [err, setErr] = useState(false);
  return !err ? (
    <img src={flagUrl(code)} alt={name} className="w-5 h-3.5 object-cover rounded-sm inline-block" onError={() => setErr(true)} />
  ) : (
    <span className="text-sm">{flagEmoji(code)}</span>
  );
}

export function GroupTable({ standings, teams, qualifiedCodes }: Props) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-slate-500 border-b border-slate-700">
          <th className="text-left pb-1 font-normal">#</th>
          <th className="text-left pb-1 font-normal">Selección</th>
          <th className="pb-1 font-normal text-center">J</th>
          <th className="pb-1 font-normal text-center">G</th>
          <th className="pb-1 font-normal text-center">E</th>
          <th className="pb-1 font-normal text-center">P</th>
          <th className="pb-1 font-normal text-center">DG</th>
          <th className="pb-1 font-normal text-right">Pts</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((s, i) => {
          const team = teams.find(t => t.code === s.teamCode);
          const qualified = qualifiedCodes.has(s.teamCode);
          return (
            <tr key={s.teamCode} className={`border-b border-slate-700/50 ${qualified ? '' : 'opacity-50'}`}>
              <td className="py-1 text-slate-400 pr-1">{i + 1}</td>
              <td className="py-1">
                <div className="flex items-center gap-1.5">
                  {team && <FlagImg code={team.code} name={team.name} />}
                  <span className={`truncate max-w-[90px] ${qualified ? 'text-white' : 'text-slate-400'}`}>
                    {team?.name ?? s.teamCode}
                  </span>
                  {qualified && i < 2 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
                  )}
                  {qualified && i >= 2 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 flex-shrink-0" />
                  )}
                </div>
              </td>
              <td className="py-1 text-center text-slate-400">{s.played}</td>
              <td className="py-1 text-center text-slate-400">{s.won}</td>
              <td className="py-1 text-center text-slate-400">{s.drawn}</td>
              <td className="py-1 text-center text-slate-400">{s.lost}</td>
              <td className="py-1 text-center text-slate-400">{s.gd > 0 ? '+' : ''}{s.gd}</td>
              <td className="py-1 text-right font-bold text-white">{s.points}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
