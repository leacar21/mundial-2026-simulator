import { useState } from 'react';
import { useTournament } from '../state/TournamentContext';
import { DEFAULT_SIM_CONFIG, HOST_ADV } from '../engine/simulate';

type SliderRowProps = {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
};

function SliderRow({ label, description, value, min, max, step, onChange }: SliderRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-sm font-medium text-white">{label}</span>
          <span className="ml-2 text-xs text-slate-400">{description}</span>
        </div>
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => {
            const v = parseFloat(e.target.value);
            if (!isNaN(v)) onChange(Math.min(max, Math.max(min, v)));
          }}
          className="w-16 flex-shrink-0 text-center text-sm font-bold bg-slate-700 border border-slate-600 rounded px-1 py-0.5 text-white focus:outline-none focus:border-blue-400"
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none bg-slate-600 accent-blue-500 cursor-pointer"
      />
      <div className="flex justify-between text-[10px] text-slate-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function SimConfigPanel() {
  const { simConfig, updateSimConfig, resetSimConfig } = useTournament();
  const [open, setOpen] = useState(false);

  const isDefault =
    simConfig.k === DEFAULT_SIM_CONFIG.k &&
    simConfig.rho === DEFAULT_SIM_CONFIG.rho;

  const lambdaEx = Math.exp(0.30 + simConfig.k * 0).toFixed(2);
  const muEx = Math.exp(0.30 - simConfig.k * 0).toFixed(2);

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-700/40 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">Variables de simulación</span>
          <span className="text-xs text-slate-400">Modelo Dixon-Coles</span>
          {!isDefault && (
            <span className="text-[10px] font-semibold bg-blue-600/30 text-blue-400 border border-blue-500/40 rounded px-1.5 py-0.5">
              modificado
            </span>
          )}
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-5 border-t border-slate-700">
          <div className="flex items-center justify-between pt-4">
            <p className="text-xs text-slate-400">
              Basado en Dixon &amp; Coles (1997), Applied Statistics
            </p>
            {!isDefault && (
              <button
                onClick={resetSimConfig}
                className="text-xs text-slate-400 hover:text-white border border-slate-600 hover:border-slate-400 rounded px-2 py-1 transition-colors flex-shrink-0 ml-4"
              >
                Restaurar
              </button>
            )}
          </div>

          <SliderRow
            label="Dispersión de fuerza (k)"
            description="— cuánto afecta la diferencia de rating a los goles esperados"
            value={simConfig.k}
            min={0}
            max={3.0}
            step={0.05}
            onChange={v => updateSimConfig({ k: v })}
          />

          <SliderRow
            label="Corrección bajos marcadores (ρ)"
            description="— ajuste DC para 0-0, 1-0, 0-1, 1-1 (hace empates más probables)"
            value={simConfig.rho}
            min={-0.5}
            max={0}
            step={0.01}
            onChange={v => updateSimConfig({ rho: v })}
          />

          <div className="bg-slate-700/40 rounded-lg p-3 text-xs text-slate-400 space-y-2">
            <p className="font-medium text-slate-300">Fórmulas (Dixon-Coles):</p>
            <p className="font-mono leading-relaxed">
              λ&nbsp;&nbsp; = exp(0.30 + <span className="text-green-400">{simConfig.k}</span>·Δr)
              {' '}→ <span className="text-white">{lambdaEx} goles</span> (equipos iguales)
            </p>
            <p className="font-mono">
              μ&nbsp;&nbsp; = exp(0.30 − <span className="text-green-400">{simConfig.k}</span>·Δr)
              {' '}→ <span className="text-white">{muEx} goles</span>
            </p>
            <div className="border-t border-slate-600 pt-2 space-y-0.5">
              <p className="text-slate-300 font-medium">Corrección τ (ρ = <span className="text-yellow-400">{simConfig.rho}</span>):</p>
              <p className="font-mono">
                0-0: ×(1 − λμρ) = ×<span className="text-yellow-300">{(1 - parseFloat(lambdaEx) * parseFloat(muEx) * simConfig.rho).toFixed(3)}</span>
                &nbsp;· 1-1: ×(1 − ρ) = ×<span className="text-yellow-300">{(1 - simConfig.rho).toFixed(3)}</span>
              </p>
              <p className="text-slate-500">ρ=0 → Poisson independiente · ρ&lt;0 → más 0-0 y 1-1, menos 0-1 y 1-0</p>
            </div>
            <div className="border-t border-slate-600 pt-2">
              <p className="text-slate-300 font-medium">Ventaja de sede (fija):</p>
              <p className="font-mono">🏟️ México · USA · Canadá reciben +{HOST_ADV} en todos sus partidos</p>
              <p className="text-slate-500">Suma al exponente de goles esperados, independiente de quién figure como local</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
