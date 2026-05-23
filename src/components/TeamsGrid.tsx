import { useTournament } from '../state/TournamentContext';
import { TeamCard } from './TeamCard';

export function TeamsGrid() {
  const { teams, updateRating, resetRatings } = useTournament();

  const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Selecciones (48)</h2>
        <button
          onClick={resetRatings}
          className="text-sm text-slate-400 hover:text-white border border-slate-600 hover:border-slate-400 rounded-lg px-3 py-1.5 transition-colors"
        >
          Restaurar ratings FIFA
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {groups.map(group => {
          const groupTeams = teams.filter(t => t.group === group);
          return (
            <div key={group} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                Grupo {group}
              </h3>
              <div className="space-y-1.5">
                {groupTeams.map(team => (
                  <TeamCard
                    key={team.code}
                    team={team}
                    onRatingChange={v => updateRating(team.code, v)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
