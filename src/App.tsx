import { useState } from 'react';
import { useTournament } from './hooks/useTournament';
import { useTimer } from './hooks/useTimer';
import { DisplayView } from './components/DisplayView';
import { AdminView } from './components/AdminView';

/**
 * Main application component
 * Integrates all functionality and manages view switching
 */
function App() {
  const [viewMode, setViewMode] = useState<'display' | 'admin'>('display');
  const { state, derived, actions, loading } = useTournament();
  
  // Timer with auto-advance on expiry
  const { timeRemainingFormatted } = useTimer(state, () => {
    actions.nextLevel();
  });
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-2xl">Loading tournament...</div>
      </div>
    );
  }
  
  return (
    <div className="dark">
      {/* View mode toggle */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={() => setViewMode(viewMode === 'display' ? 'admin' : 'display')}
          className="bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded shadow-lg border border-gray-600"
        >
          {viewMode === 'display' ? '⚙️ Admin' : '📺 Display'}
        </button>
      </div>
      
      {/* Render appropriate view */}
      {viewMode === 'display' ? (
        <DisplayView
          state={state}
          derived={derived}
          timeRemainingFormatted={timeRemainingFormatted}
          actions={actions}
        />
      ) : (
        <AdminView
          state={state}
          derived={derived}
          actions={actions}
          timeRemainingFormatted={timeRemainingFormatted}
        />
      )}
    </div>
  );
}

export default App;
