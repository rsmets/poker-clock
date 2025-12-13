import { useState } from 'react';
import { TournamentState, DerivedValues } from '../types';
import { TournamentActions } from '../hooks/useTournament';
import { formatBlind } from '../utils/formatting';

interface DisplayViewProps {
  state: TournamentState;
  derived: DerivedValues;
  timeRemainingFormatted: string;
  actions: TournamentActions;
}

/**
 * Display View - Large format for projection
 * Requirement 1: Tournament Timer Display
 * Requirement 10: Responsive Dark Mode UI
 */
export function DisplayView({ state, derived, timeRemainingFormatted, actions }: DisplayViewProps) {
  const { currentLevel, nextLevel, averageStack, isBreak, isRegistrationOpen } = derived;
  const [showControls, setShowControls] = useState(false);
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      {/* Tournament Name Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-2">{state.name}</h1>
        
        {/* Status Indicators - Requirement 4.3 */}
        <div className="flex justify-center gap-4 text-lg">
          <span className={`px-4 py-1 rounded ${isRegistrationOpen ? 'bg-green-600' : 'bg-red-600'}`}>
            Registration {isRegistrationOpen ? 'Open' : 'Closed'}
          </span>
          {state.status === 'running' && !state.isPaused && (
            <span className="px-4 py-1 rounded bg-blue-600 animate-pulse">
              Running
            </span>
          )}
          {state.isPaused && (
            <span className="px-4 py-1 rounded bg-yellow-600">
              Paused
            </span>
          )}
          {isBreak && (
            <span className="px-4 py-1 rounded bg-purple-600 animate-pulse">
              Break
            </span>
          )}
        </div>
      </div>
      
      {/* Main Display Area */}
      <div className="max-w-7xl mx-auto">
        {/* Current Level Display - Requirement 1.1 */}
        <div className="text-center mb-12">
          <div className="text-6xl md:text-8xl lg:text-9xl font-bold mb-4">
            {isBreak ? (
              <span className="text-purple-400">{currentLevel?.label || 'Break'}</span>
            ) : (
              <>Level {currentLevel?.index || 1}</>
            )}
          </div>
          
          {/* Current Blinds - Requirement 1.2, 1.3 */}
          {!isBreak && currentLevel && (
            <div className="text-5xl md:text-7xl lg:text-8xl font-bold text-green-400 mb-4">
              {formatBlind(currentLevel.smallBlind)} / {formatBlind(currentLevel.bigBlind)}
              {currentLevel.ante && currentLevel.ante > 0 && (
                <span className="text-yellow-400 ml-4">
                  Ante: {formatBlind(currentLevel.ante)}
                </span>
              )}
            </div>
          )}
        </div>
        
        {/* Timer Display - Requirement 1.4 */}
        <div className="text-center mb-12">
          <div className="text-8xl md:text-9xl lg:text-[12rem] font-mono font-bold text-blue-400">
            {timeRemainingFormatted}
          </div>
        </div>
        
        {/* Next Level Display - Requirement 1.5, 1.6 */}
        {nextLevel && (
          <div className="text-center mb-12">
            <div className="text-3xl md:text-4xl text-gray-400 mb-2">Next Level</div>
            {nextLevel.isBreak ? (
              <div className="text-4xl md:text-5xl text-purple-400 font-bold">
                {nextLevel.label || 'Break'}
              </div>
            ) : (
              <div className="text-4xl md:text-5xl text-gray-300 font-bold">
                {formatBlind(nextLevel.smallBlind)} / {formatBlind(nextLevel.bigBlind)}
                {nextLevel.ante && nextLevel.ante > 0 && (
                  <span className="text-yellow-400 ml-4">
                    Ante: {formatBlind(nextLevel.ante)}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
        
        {/* Stats Display - Requirement 3.2 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center mt-12">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-2xl text-gray-400 mb-2">Total Entries</div>
            <div className="text-5xl font-bold">{state.totalEntrances.toLocaleString()}</div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-2xl text-gray-400 mb-2">Players Remaining</div>
            <div className="text-5xl font-bold text-green-400">
              {state.playersRemaining.toLocaleString()}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-2xl text-gray-400 mb-2">Average Stack</div>
            <div className="text-5xl font-bold text-blue-400">
              {averageStack.toLocaleString()}
            </div>
          </div>
        </div>
        
        {/* Payouts Display */}
        {state.prizesEnabled && state.payouts.length > 0 && (
          <div className="mt-12 bg-gray-800 rounded-lg p-6">
            <h2 className="text-3xl font-bold text-center mb-6 text-yellow-400">Payouts</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {state.payouts.map((payout, index) => (
                <div key={index} className="bg-gray-700 rounded-lg p-4 text-center">
                  <div className="text-lg text-gray-400">
                    {payout.placeStart === payout.placeEnd
                      ? `${payout.placeStart}${getOrdinalSuffix(payout.placeStart)}`
                      : `${payout.placeStart}-${payout.placeEnd}`}
                  </div>
                  <div className="text-2xl font-bold text-green-400">
                    ${payout.amount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-4 text-xl text-gray-400">
              Total Prize Pool: <span className="text-yellow-400 font-bold">${derived.totalPayout.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>
      
      {/* Floating Controls Toggle */}
      <button
        onClick={() => setShowControls(!showControls)}
        className="fixed bottom-4 right-4 bg-gray-700 hover:bg-gray-600 text-white p-4 rounded-full shadow-lg z-50"
        title="Toggle Controls"
      >
        ⚙️
      </button>
      
      {/* Floating Control Panel */}
      {showControls && (
        <div className="fixed bottom-20 right-4 bg-gray-800 rounded-lg p-4 shadow-xl z-50 min-w-[200px]">
          <div className="flex flex-col gap-3">
            {/* Pause/Resume */}
            {state.isPaused ? (
              <button
                onClick={actions.resume}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded text-lg"
              >
                ▶ Resume
              </button>
            ) : (
              <button
                onClick={actions.pause}
                className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-6 rounded text-lg"
              >
                ⏸ Pause
              </button>
            )}
            
            {/* Player Management */}
            <div className="flex gap-2">
              <button
                onClick={actions.eliminatePlayer}
                disabled={state.playersRemaining <= 0}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded"
                title="Player eliminated"
              >
                -1 Bust
              </button>
              <button
                onClick={actions.addNewPlayer}
                disabled={!isRegistrationOpen}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded"
                title={isRegistrationOpen ? "Add new player" : "Registration closed"}
              >
                +1 Player
              </button>
            </div>
            
            {/* Level Navigation */}
            <div className="flex gap-2">
              <button
                onClick={actions.prevLevel}
                disabled={state.currentLevelIndex <= 0}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded"
              >
                ◀ Prev
              </button>
              <button
                onClick={actions.nextLevel}
                disabled={state.currentLevelIndex >= state.levels.length - 1}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded"
              >
                Next ▶
              </button>
            </div>
            
            {/* Jump to Level */}
            <button
              onClick={() => setShowLevelPicker(!showLevelPicker)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
            >
              Jump to Level
            </button>
            
            {showLevelPicker && (
              <div className="bg-gray-700 rounded p-2 max-h-48 overflow-y-auto">
                {state.levels.map((level, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      actions.jumpToLevel(index);
                      setShowLevelPicker(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded hover:bg-gray-600 ${
                      index === state.currentLevelIndex ? 'bg-blue-600' : ''
                    }`}
                  >
                    {level.isBreak
                      ? `${level.label || 'Break'}`
                      : `L${level.index}: ${formatBlind(level.smallBlind)}/${formatBlind(level.bigBlind)}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function getOrdinalSuffix(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
