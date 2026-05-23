import { useState, useCallback } from 'react';
import { useTournament } from '../state/TournamentContext';
import { simulate } from '../engine/simulate';
import { flagUrl, flagEmoji } from '../utils/flag';
import { SimConfigPanel } from './SimConfigPanel';

type ChampionStats = {
  code: string;
  wins: number;
};

const N_OPTIONS = [10, 50, 100, 500, 1000, 5000, 10000, 100000, 1000000];
const BATCH_SIZE = 1000;

function FlagImg({ code, name }: { code: string; name: string }) {
  const [err, setErr] = useState(false);
  return !err ? (
    <img src={flagUrl(code)} alt={name} className="w-8 h-5.5 object-cover rounded-sm flex-shrink-0" onError={() => setErr(true)} style={{ height: '22px' }} />
  ) : (
    <span className="text-lg">{flagEmoji(code)}</span>
  );
}

export function MultiSimView() {
  const { teams, simConfig } = useTournament();
  const [n, setN] = useState(100);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<ChampionStats[] | null>(null);
  const [totalRan, setTotalRan] = useState(0);

  const runSimulations = useCallback(async () => {
    setRunning(true);
    setProgress(0);
    setStats(null);

    const counts: Record<string, number> = {};

    let completed = 0;
    while (completed < n) {
      const batchEnd = Math.min(completed + BATCH_SIZE, n);
      for (let i = completed; i < batchEnd; i++) {
        const result = simulate(teams, simConfig);
        counts[result.champion] = (counts[result.champion] ?? 0) + 1;
      }
      completed = batchEnd;
      setProgress(completed / n);
      // yield to UI thread between batches
      await new Promise(r => setTimeout(r, 0));
    }

    const sorted = Object.entries(counts)
      .map(([code, wins]) => ({ code, wins }))
      .sort((a, b) => b.wins - a.wins);

    setStats(sorted);
    setTotalRan(n);
    setRunning(false);
    setProgress(1);
  }, [teams, simConfig, n]);

  const maxWins = stats?.[0]?.wins ?? 1;

  return (
    <div className="space-y-6">
      <SimConfigPanel />

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Número de simulaciones
          </label>
          <div className="flex gap-2 flex-wrap">
            {N_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => setN(opt)}
                disabled={running}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  n === opt
                    ? 'bg-blue-600 border-blue-500 text-white font-semibold'
                    : 'border-slate-600 text-slate-300 hover:border-slate-400 hover:text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {opt.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={runSimulations}
          disabled={running}
          className="px-6 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-lg"
        >
          {running ? 'Simulando…' : '▶ Ejecutar'}
        </button>
      </div>

      {running && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Simulando {n.toLocaleString()} torneos…</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-100"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}

      {stats && !running && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Resultados de <span className="text-white font-semibold">{totalRan.toLocaleString()}</span> simulaciones
            · usando ratings y variables de simulación actuales
          </p>

          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-xs text-slate-400">
                  <th className="text-left px-4 py-2.5 font-medium w-10">#</th>
                  <th className="text-left px-4 py-2.5 font-medium">Selección</th>
                  <th className="text-right px-4 py-2.5 font-medium">Campeonatos</th>
                  <th className="text-right px-4 py-2.5 font-medium w-16">%</th>
                  <th className="px-4 py-2.5 w-40"></th>
                </tr>
              </thead>
              <tbody>
                {stats.map(({ code, wins }, idx) => {
                  const team = teams.find(t => t.code === code);
                  const pct = (wins / totalRan) * 100;
                  const barWidth = (wins / maxWins) * 100;
                  const isPodium = idx < 3;

                  return (
                    <tr
                      key={code}
                      className={`border-b border-slate-700/50 ${isPodium ? '' : 'opacity-80'}`}
                    >
                      <td className="px-4 py-2.5 text-slate-400 font-mono text-xs">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          {team && <FlagImg code={team.code} name={team.name} />}
                          <span className={isPodium ? 'text-white font-medium' : 'text-slate-300'}>
                            {team?.name ?? code}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-white">
                        {wins.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-300 text-xs">
                        {pct.toFixed(1)}%
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-orange-500' : 'bg-blue-500'}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {/* Teams with 0 wins */}
                {teams
                  .filter(t => !stats.find(s => s.code === t.code))
                  .map(team => (
                    <tr key={team.code} className="border-b border-slate-700/30 opacity-40">
                      <td className="px-4 py-2 text-slate-500 text-xs">—</td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2.5">
                          <FlagImg code={team.code} name={team.name} />
                          <span className="text-slate-500 text-xs">{team.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-slate-600 text-xs">0</td>
                      <td className="px-4 py-2 text-right font-mono text-slate-600 text-xs">0.0%</td>
                      <td className="px-4 py-2"></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!stats && !running && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-4xl mb-3">🎲</p>
          <p className="text-slate-400 text-sm">
            Seleccioná la cantidad de simulaciones y presioná Ejecutar
          </p>
          <p className="text-slate-500 text-xs mt-1">
            Se usarán los ratings y variables de simulación actuales
          </p>
        </div>
      )}
    </div>
  );
}
