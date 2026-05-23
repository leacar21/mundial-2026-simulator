import { useState, useRef } from 'react'
import { TournamentProvider, useTournament } from './state/TournamentContext'
import { TeamsGrid } from './components/TeamsGrid'
import { GroupsView } from './components/GroupsView'
import { Bracket } from './components/Bracket'
import { SimConfigPanel } from './components/SimConfigPanel'
import { MultiSimView } from './components/MultiSimView'

type Tab = 'config' | 'multi'

const TABS: { id: Tab; label: string }[] = [
  { id: 'config', label: 'Selecciones' },
  { id: 'multi',  label: 'N Simulaciones' },
]

function SimulatorApp() {
  const { teams, result, runSimulation, resetSimulation, resetRatings } = useTournament()
  const [tab, setTab] = useState<Tab>('config')
  const resultsRef = useRef<HTMLDivElement>(null)

  function handleSimulate() {
    runSimulation()
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl font-bold text-white leading-tight">
                ⚽ Simulador Mundial 2026
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">48 selecciones · 12 grupos · USA · Canadá · México</p>
            </div>
            <div className="flex gap-2">
              {result && tab === 'config' && (
                <button
                  onClick={() => { resetSimulation(); resetRatings(); }}
                  className="px-4 py-2 text-sm border border-slate-600 text-slate-300 hover:text-white hover:border-slate-400 rounded-lg transition-colors"
                >
                  Reiniciar
                </button>
              )}
              {tab === 'config' && (
                <button
                  onClick={handleSimulate}
                  className="px-5 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shadow-lg"
                >
                  {result ? '🔄 Simular de nuevo' : '▶ Simular Mundial'}
                </button>
              )}
            </div>
          </div>

          {/* Tab bar */}
          <div className="flex gap-1">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2 ${
                  tab === t.id
                    ? 'text-white border-blue-500 bg-slate-700/50'
                    : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {tab === 'config' && (
          <div className="space-y-10">
            <SimConfigPanel />
            <TeamsGrid />
            {result && (
              <div ref={resultsRef} className="space-y-12">
                <GroupsView result={result} teams={teams} />
                <Bracket
                  bracket={result.bracket}
                  teams={teams}
                  champion={result.champion}
                  runnerUp={result.runnerUp}
                  thirdPlace={result.thirdPlace}
                />
              </div>
            )}
          </div>
        )}

        {tab === 'multi' && <MultiSimView />}
      </main>
    </div>
  )
}

function App() {
  return (
    <TournamentProvider>
      <SimulatorApp />
    </TournamentProvider>
  )
}

export default App
