import { TournamentState, DerivedValues } from '../types';
import { formatBlind } from '../utils/formatting';

interface DisplayViewProps {
  state: TournamentState;
  derived: DerivedValues;
  timeRemainingFormatted: string;
}

/**
 * Display View - Large format for projection
 * Requirement 1: Tournament Timer Display
 * Requirement 10: Responsive Dark Mode UI
 */
export function DisplayView({ state, derived, timeRemainingFormatted }: DisplayViewProps) {
  const { currentLevel, nextLevel, averageStack, isBreak, isRegistrationOpen } = derived;
  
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
      </div>
    </div>
  );
}
