import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { Team, SimulationResult, SimConfig } from '../types';
import { DEFAULT_TEAMS } from '../data/teams';
import { simulate, DEFAULT_SIM_CONFIG } from '../engine/simulate';
import { saveRatings, loadRatings } from './storage';

type State = {
  teams: Team[];
  simConfig: SimConfig;
  result: SimulationResult | null;
};

type Action =
  | { type: 'UPDATE_RATING'; code: string; value: number }
  | { type: 'RESET_RATINGS' }
  | { type: 'UPDATE_SIM_CONFIG'; config: Partial<SimConfig> }
  | { type: 'RESET_SIM_CONFIG' }
  | { type: 'SIMULATE' }
  | { type: 'RESET_SIMULATION' }
  | { type: 'LOAD_FROM_STORAGE'; ratings: Record<string, number> };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'UPDATE_RATING': {
      const teams = state.teams.map(t =>
        t.code === action.code ? { ...t, rating: action.value } : t
      );
      const ratings = Object.fromEntries(teams.map(t => [t.code, t.rating]));
      saveRatings(ratings);
      return { ...state, teams };
    }
    case 'RESET_RATINGS': {
      const teams = state.teams.map(t => {
        const def = DEFAULT_TEAMS.find(d => d.code === t.code);
        return def ? { ...t, rating: def.rating } : t;
      });
      const ratings = Object.fromEntries(teams.map(t => [t.code, t.rating]));
      saveRatings(ratings);
      return { ...state, teams, result: null };
    }
    case 'UPDATE_SIM_CONFIG':
      return { ...state, simConfig: { ...state.simConfig, ...action.config } };
    case 'RESET_SIM_CONFIG':
      return { ...state, simConfig: { ...DEFAULT_SIM_CONFIG } };
    case 'SIMULATE':
      return { ...state, result: simulate(state.teams, state.simConfig) };
    case 'RESET_SIMULATION':
      return { ...state, result: null };
    case 'LOAD_FROM_STORAGE': {
      const teams = state.teams.map(t => ({
        ...t,
        rating: action.ratings[t.code] ?? t.rating,
      }));
      return { ...state, teams };
    }
    default:
      return state;
  }
}

type ContextValue = State & {
  updateRating: (code: string, value: number) => void;
  resetRatings: () => void;
  updateSimConfig: (config: Partial<SimConfig>) => void;
  resetSimConfig: () => void;
  runSimulation: () => void;
  resetSimulation: () => void;
};

const TournamentContext = createContext<ContextValue | null>(null);

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    teams: [...DEFAULT_TEAMS],
    simConfig: { ...DEFAULT_SIM_CONFIG },
    result: null,
  });

  useEffect(() => {
    const saved = loadRatings();
    if (saved) dispatch({ type: 'LOAD_FROM_STORAGE', ratings: saved });
  }, []);

  const value: ContextValue = {
    ...state,
    updateRating: (code, value) => dispatch({ type: 'UPDATE_RATING', code, value }),
    resetRatings: () => dispatch({ type: 'RESET_RATINGS' }),
    updateSimConfig: (config) => dispatch({ type: 'UPDATE_SIM_CONFIG', config }),
    resetSimConfig: () => dispatch({ type: 'RESET_SIM_CONFIG' }),
    runSimulation: () => dispatch({ type: 'SIMULATE' }),
    resetSimulation: () => dispatch({ type: 'RESET_SIMULATION' }),
  };

  return <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>;
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error('useTournament must be used within TournamentProvider');
  return ctx;
}
