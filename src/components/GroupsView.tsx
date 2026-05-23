import type { SimulationResult, Team } from '../types';
import { GroupTable } from './GroupTable';
import { MatchCard } from './MatchCard';

type Props = {
  result: SimulationResult;
  teams: Team[];
};

function getBestThirdCodes(result: SimulationResult): Set<string> {
  const qualifiedCodes = new Set<string>();
  for (const g of result.groups) {
    qualifiedCodes.add(g.standings[0].teamCode);
    qualifiedCodes.add(g.standings[1].teamCode);
  }
  // thirds that qualified = those in r32 but not top2
  for (const m of result.bracket.r32) {
    qualifiedCodes.add(m.home);
    qualifiedCodes.add(m.away);
  }
  return qualifiedCodes;
}

export function GroupsView({ result, teams }: Props) {
  const qualifiedCodes = getBestThirdCodes(result);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Fase de Grupos</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {result.groups.map(g => (
          <div key={g.group} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
            <div className="bg-slate-700/50 px-4 py-2">
              <h3 className="font-bold text-white text-sm">Grupo {g.group}</h3>
            </div>
            <div className="px-4 py-3">
              <GroupTable standings={g.standings} teams={teams} qualifiedCodes={qualifiedCodes} />
            </div>
            <div className="border-t border-slate-700 px-4 py-3 space-y-1">
              {g.matches.map((m, i) => (
                <MatchCard key={i} match={m} teams={teams} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 flex gap-4">
        <span><span className="inline-block w-2 h-2 rounded-full bg-green-400 mr-1" />Clasificado (1º/2º)</span>
        <span><span className="inline-block w-2 h-2 rounded-full bg-yellow-400 mr-1" />Mejor tercero clasificado</span>
      </p>
    </div>
  );
}
