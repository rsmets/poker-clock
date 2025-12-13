import { useRef } from 'react';
import { TournamentState, DerivedValues } from '../types';
import { TournamentActions } from '../hooks/useTournament';
import { TournamentControls } from './TournamentControls';
import { EntrantsEditor } from './EntrantsEditor';
import { LevelsEditor } from './LevelsEditor';
import { PrizesEditor } from './PrizesEditor';
import { exportState, importState } from '../storage/persistence';

interface AdminViewProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
  timeRemainingFormatted: string;
}

/**
 * Admin view with all editing controls
 * Requirements 3, 4, 5, 6, 7: Admin functionality
 */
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
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{state.name}</h1>
              <div className="text-xl text-gray-400">
                Admin View - Level {state.currentLevelIndex + 1} - {timeRemainingFormatted}
              </div>
            </div>
            
            {/* Import/Export buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                Export
              </button>
              <button
                onClick={handleImportClick}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
              >
                Import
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-800 rounded-lg p-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Tournament Name</label>
              <input
                type="text"
                value={state.name}
                onChange={(e) => actions.updateName(e.target.value)}
                className="w-full bg-gray-700 text-white rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Starting Stack</label>
              <input
                type="number"
                value={state.startingStack}
                onChange={(e) => actions.updateStartingStack(parseInt(e.target.value))}
                className="w-full bg-gray-700 text-white rounded px-3 py-2"
                min="1"
              />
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
