import { useState } from 'react';
import type { Team } from '../types';
import { flagUrl, flagEmoji } from '../utils/flag';
import { RatingInput } from './RatingInput';

type Props = {
  team: Team;
  onRatingChange: (value: number) => void;
};

export function TeamCard({ team, onRatingChange }: Props) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-3 bg-slate-800 rounded-lg px-3 py-2.5 border border-slate-700 hover:border-slate-500 transition-colors">
      <div className="w-10 h-7 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-sm">
        {!imgError ? (
          <img
            src={flagUrl(team.code)}
            alt={team.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-xl leading-none">{flagEmoji(team.code)}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{team.name}</p>
        <p className="text-xs text-slate-400">{team.confederation} · Grupo {team.group}</p>
      </div>
      <div className="w-32 flex-shrink-0">
        <RatingInput value={team.rating} onChange={onRatingChange} />
      </div>
    </div>
  );
}
