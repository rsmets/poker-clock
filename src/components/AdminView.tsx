import { useRef } from 'react';
import { TournamentState, DerivedValues } from '../types';
import { TournamentActions } from '../hooks/useTournament';
import { TournamentControls } from './TournamentControls';
import { EntrantsEditor } from './EntrantsEditor';
import { LevelsEditor } from './LevelsEditor';
import { PrizesEditor } from './PrizesEditor';
import { exportState, importState } from '../storage/persistence';
import { formatBlind } from '../utils/formatting';

interface AdminViewProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
  timeRemainingFormatted: string;
}

export function AdminView({ state, derived, actions, timeRemainingFormatted }: AdminViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleExport = () => {
    exportState(state);
  };
  
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const newState = await importState(file);
      if (window.confirm('Import this tournament state? Current state will be replaced.')) {
        actions.importState(newState);
      }
    } catch (error) {
      alert(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-4 md:p-8">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-2">{state.name}</h1>
              <div className="flex items-center gap-3 text-white/60">
                <span className="status-badge-info text-sm">
                  Level {state.currentLevelIndex + 1}
                </span>
                <span className="text-2xl font-mono timer-display">
                  {timeRemainingFormatted}
                </span>
                {/* Current blinds display - only show if not on a break */}
                {derived.currentLevel && !derived.currentLevel.isBreak && (
                  <span className="text-xl font-semibold text-white/80">
                    {formatBlind(derived.currentLevel.smallBlind)} / {formatBlind(derived.currentLevel.bigBlind)}
                    {derived.currentLevel.ante && derived.currentLevel.ante > 0 && (
                      <span className="ml-2 text-amber-400/80">
                        Ante: {formatBlind(derived.currentLevel.ante)}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>
            
            {/* Import/Export buttons */}
            <div className="flex gap-3">
              <button onClick={handleExport} className="btn-primary text-sm py-2 px-4">
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Export
                </span>
              </button>
              <button onClick={handleImportClick} className="btn-secondary text-sm py-2 px-4">
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Import
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>
          
          {/* Tournament config */}
          <div className="glass-card p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-white/50 mb-2 uppercase tracking-wider">Tournament Name</label>
                <input
                  type="text"
                  value={state.name}
                  onChange={(e) => actions.updateName(e.target.value)}
                  className="input-modern"
                />
              </div>
              <div>
                <label className="block text-sm text-white/50 mb-2 uppercase tracking-wider">Starting Stack</label>
                <input
                  type="number"
                  value={state.startingStack}
                  onChange={(e) => actions.updateStartingStack(parseInt(e.target.value))}
                  className="input-modern"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm text-white/50 mb-2 uppercase tracking-wider">End of Level Sound</label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="endOfLevelSound"
                      value="gong"
                      checked={state.endOfLevelSound === 'gong' || !state.endOfLevelSound}
                      onChange={(e) => actions.updateEndOfLevelSound(e.target.value as 'gong' | 'beep')}
                      className="w-4 h-4 text-indigo-600 bg-slate-800 border-slate-600 focus:ring-indigo-500 focus:ring-2"
                    />
                    <span className="text-white">Gong (Decay)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="endOfLevelSound"
                      value="beep"
                      checked={state.endOfLevelSound === 'beep'}
                      onChange={(e) => actions.updateEndOfLevelSound(e.target.value as 'gong' | 'beep')}
                      className="w-4 h-4 text-indigo-600 bg-slate-800 border-slate-600 focus:ring-indigo-500 focus:ring-2"
                    />
                    <span className="text-white">Beep</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main admin sections */}
        <div className="space-y-6">
          <TournamentControls state={state} actions={actions} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EntrantsEditor state={state} derived={derived} actions={actions} />
            <PrizesEditor state={state} derived={derived} actions={actions} />
          </div>
          
          <LevelsEditor state={state} actions={actions} />
        </div>
      </div>
    </div>
  );
}
