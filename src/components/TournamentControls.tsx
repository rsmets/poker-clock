import { useState } from 'react';
import { TournamentState } from '../types';
import { TournamentActions } from '../hooks/useTournament';

interface TournamentControlsProps {
  state: TournamentState;
  actions: TournamentActions;
}

/**
 * Tournament control buttons
 * Requirement 7: Tournament Control Actions
 */
export function TournamentControls({ state, actions }: TournamentControlsProps) {
  const [showJumpDialog, setShowJumpDialog] = useState(false);
  const [jumpToIndex, setJumpToIndex] = useState(0);
  
  const handleJumpToLevel = () => {
    if (window.confirm(`Jump to Level ${jumpToIndex + 1}? This will reset the level timer.`)) {
      actions.jumpToLevel(jumpToIndex);
      setShowJumpDialog(false);
    }
  };
  
  const handleReset = async () => {
    if (window.confirm('Reset tournament? This will clear all state and create a new demo tournament.')) {
      await actions.reset();
    }
  };
  
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Tournament Controls</h2>
      
      {/* Main control buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        {state.status === 'setup' && (
          <button
            onClick={actions.start}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded text-lg"
          >
            Start
          </button>
        )}
        
        {state.status === 'running' && !state.isPaused && (
          <button
            onClick={actions.pause}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-6 rounded text-lg"
          >
            Pause
          </button>
        )}
        
        {state.isPaused && (
          <button
            onClick={actions.resume}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded text-lg"
          >
            Resume
          </button>
        )}
        
        <button
          onClick={actions.prevLevel}
          disabled={state.currentLevelIndex === 0}
          className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded text-lg"
        >
          ← Previous
        </button>
        
        <button
          onClick={actions.nextLevel}
          disabled={state.currentLevelIndex >= state.levels.length - 1}
          className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded text-lg"
        >
          Next →
        </button>
        
        <button
          onClick={() => setShowJumpDialog(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded text-lg"
        >
          Jump to Level
        </button>
      </div>
      
      {/* Current level indicator */}
      <div className="text-center text-gray-300 mb-4">
        Currently on Level {state.currentLevelIndex + 1} of {state.levels.length}
      </div>
      
      {/* Secondary actions */}
      <div className="flex gap-4">
        <button
          onClick={handleReset}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Reset Tournament
        </button>
      </div>
      
      {/* Jump to level dialog */}
      {showJumpDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Jump to Level</h3>
            <select
              value={jumpToIndex}
              onChange={(e) => setJumpToIndex(parseInt(e.target.value))}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 mb-4"
            >
              {state.levels.map((level, index) => (
                <option key={index} value={index}>
                  Level {level.index}: {level.isBreak ? level.label : `${level.smallBlind}/${level.bigBlind}`}
                </option>
              ))}
            </select>
            <div className="flex gap-4">
              <button
                onClick={handleJumpToLevel}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
              >
                Jump
              </button>
              <button
                onClick={() => setShowJumpDialog(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
