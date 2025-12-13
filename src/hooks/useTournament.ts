import { useState, useCallback, useEffect } from 'react';
import { TournamentState, DerivedValues, Level, Payout, EntrantHistoryEntry } from '../types';
import { createDemoState } from '../utils/demoData';
import { saveState, loadState, clearState } from '../storage/persistence';
import { validatePlayerCounts } from '../utils/validation';

/**
 * Calculate derived values from state
 */
function calculateDerived(state: TournamentState): DerivedValues {
  const currentLevel = state.levels[state.currentLevelIndex] || null;
  const nextLevel = state.levels[state.currentLevelIndex + 1] || null;
  
  // Find next playable level (skip breaks)
  let nextPlayableLevel: Level | null = null;
  for (let i = state.currentLevelIndex + 1; i < state.levels.length; i++) {
    if (!state.levels[i].isBreak) {
      nextPlayableLevel = state.levels[i];
      break;
    }
  }
  
  // Property 7: Average Stack Calculation
  const totalChips = state.startingStack * state.totalEntrances;
  const averageStack = state.playersRemaining > 0
    ? Math.round(totalChips / state.playersRemaining)
    : 0;
  
  // Property 11: Payout Total Calculation
  const totalPayout = state.payouts.reduce((sum, payout) => {
    const count = payout.placeEnd - payout.placeStart + 1;
    return sum + (payout.amount * count);
  }, 0);
  
  const isRegistrationOpen = state.registrationClosedAt === null;
  const isBreak = currentLevel?.isBreak || false;
  
  return {
    currentLevel,
    nextLevel,
    nextPlayableLevel,
    totalChips,
    averageStack,
    totalPayout,
    isRegistrationOpen,
    isBreak,
  };
}

export interface TournamentActions {
  // Tournament control
  start: () => void;
  pause: () => void;
  resume: () => void;
  nextLevel: () => void;
  prevLevel: () => void;
  skipTimer: (seconds: number) => void;  // Skip ahead in the current level timer
  jumpToLevel: (index: number) => void;
  reset: () => Promise<void>;
  
  // Entrants management
  updateTotalEntrances: (value: number, note?: string) => void;
  updatePlayersRemaining: (value: number, note?: string) => void;
  addEntrances: (delta: number) => void;
  addNewPlayer: () => void;  // Atomically adds 1 to both totalEntrances and playersRemaining
  eliminatePlayer: () => void;  // Decreases only playersRemaining by 1
  
  // Registration management
  closeRegistration: () => void;
  openRegistration: () => void;
  
  // Prizes management
  enablePrizes: () => void;
  disablePrizes: () => void;
  setItmPlaces: (count: number) => void;
  updatePayouts: (payouts: Payout[]) => void;
  
  // Levels management
  updateLevels: (levels: Level[]) => void;
  
  // Tournament config
  updateName: (name: string) => void;
  updateStartingStack: (stack: number) => void;
  updateEndOfLevelSound: (sound: 'gong' | 'beep') => void;
  
  // Import/export
  importState: (newState: TournamentState) => void;
}

/**
 * Main tournament state management hook
 * Requirements 3, 4, 7: State Management
 */
export function useTournament() {
  const [state, setState] = useState<TournamentState>(createDemoState());
  const [derived, setDerived] = useState<DerivedValues>(() => calculateDerived(state));
  const [loading, setLoading] = useState(true);
  
  // Load persisted state on mount
  useEffect(() => {
    loadState().then((loadedState) => {
      if (loadedState) {
        setState(loadedState);
        setDerived(calculateDerived(loadedState));
      }
      setLoading(false);
    }).catch((error) => {
      console.error('Failed to load state:', error);
      setLoading(false);
    });
  }, []);
  
  // Save state on every change
  const persistState = useCallback((newState: TournamentState) => {
    setState(newState);
    setDerived(calculateDerived(newState));
    saveState(newState).catch((error) => {
      console.error('Failed to save state:', error);
    });
  }, []);
  
  // Requirement 7.1: Start tournament
  const start = useCallback(() => {
    const newState: TournamentState = {
      ...state,
      status: 'running',
      levelStartedAt: Date.now(),
      isPaused: false,
      pausedAt: null,
      accumulatedPauseMs: 0,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 7.2: Pause tournament
  // Property 4: Pause/Resume Invariant
  const pause = useCallback(() => {
    if (state.status !== 'running' || state.isPaused) return;
    
    const newState: TournamentState = {
      ...state,
      status: 'paused',
      isPaused: true,
      pausedAt: Date.now(),
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 7.3: Resume tournament
  // Property 4: Pause/Resume Invariant
  const resume = useCallback(() => {
    if (!state.isPaused || state.pausedAt === null) return;
    
    const pauseDuration = Date.now() - state.pausedAt;
    const newState: TournamentState = {
      ...state,
      status: 'running',
      isPaused: false,
      accumulatedPauseMs: state.accumulatedPauseMs + pauseDuration,
      pausedAt: null,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 7.4: Next level
  // Property 5: Level Advancement State Reset
  const nextLevel = useCallback(() => {
    if (state.currentLevelIndex >= state.levels.length - 1) return;
    
    const newState: TournamentState = {
      ...state,
      currentLevelIndex: state.currentLevelIndex + 1,
      levelStartedAt: Date.now(),
      accumulatedPauseMs: 0,
      pausedAt: null,
      isPaused: false,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 7.5: Previous level
  // Property 5: Level Advancement State Reset
  const prevLevel = useCallback(() => {
    if (state.currentLevelIndex <= 0) return;
    
    const newState: TournamentState = {
      ...state,
      currentLevelIndex: state.currentLevelIndex - 1,
      levelStartedAt: Date.now(),
      accumulatedPauseMs: 0,
      pausedAt: null,
      isPaused: false,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Skip timer forward or backward by adjusting levelStartedAt
  // Positive seconds = skip forward (reduce remaining time)
  // Negative seconds = skip backward (add remaining time)
  const skipTimer = useCallback((seconds: number) => {
    // Only allow skipping if tournament is running and not paused
    if (state.status !== 'running' || state.isPaused || state.levelStartedAt === null) return;
    
    const currentLevel = state.levels[state.currentLevelIndex];
    if (!currentLevel) return;
    
    // Calculate current time remaining
    const now = Date.now();
    const elapsed = now - state.levelStartedAt - state.accumulatedPauseMs;
    const currentRemaining = (currentLevel.durationSeconds * 1000) - elapsed;
    
    // Calculate how much time to skip (in milliseconds)
    const skipMs = seconds * 1000;
    
    // For forward skip: don't skip more than the remaining time
    // For backward skip: don't add more than the level duration
    const maxLevelDurationMs = currentLevel.durationSeconds * 1000;
    let actualSkipMs: number;
    
    if (skipMs > 0) {
      // Skipping forward - reduce remaining time
      actualSkipMs = Math.min(skipMs, currentRemaining);
    } else {
      // Skipping backward - add remaining time
      // Don't add more than would make remaining time exceed level duration
      const maxAddMs = maxLevelDurationMs - currentRemaining;
      actualSkipMs = Math.max(skipMs, -maxAddMs);
    }
    
    // Adjust levelStartedAt to effectively skip time
    // Forward: move levelStartedAt earlier (more time elapsed)
    // Backward: move levelStartedAt later (less time elapsed)
    const newState: TournamentState = {
      ...state,
      levelStartedAt: state.levelStartedAt - actualSkipMs,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 7.6: Jump to level
  const jumpToLevel = useCallback((index: number) => {
    if (index < 0 || index >= state.levels.length) return;
    
    const newState: TournamentState = {
      ...state,
      currentLevelIndex: index,
      levelStartedAt: Date.now(),
      accumulatedPauseMs: 0,
      pausedAt: null,
      isPaused: false,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 8.4: Reset tournament
  const reset = useCallback(async () => {
    await clearState();
    const newState = createDemoState();
    setState(newState);
    setDerived(calculateDerived(newState));
  }, []);
  
  // Requirement 3.1: Update total entrances with history
  // Property 6: Entrant History Completeness
  const updateTotalEntrances = useCallback((value: number, note?: string) => {
    // Property 9: Registration Close Immutability
    if (state.registrationClosedAt !== null && !note) {
      return; // Require note for changes after registration closed
    }
    
    // Property 8: Player Count Bounds
    if (value < 1 && state.status !== 'setup') return;
    
    const delta = value - state.totalEntrances;
    const historyEntry: EntrantHistoryEntry = {
      timestamp: Date.now(),
      field: 'total_entrances',
      delta,
      note,
    };
    
    const newState: TournamentState = {
      ...state,
      totalEntrances: value,
      entrantHistory: [...state.entrantHistory, historyEntry],
    };
    
    // Adjust playersRemaining if it exceeds new total
    if (newState.playersRemaining > value) {
      newState.playersRemaining = value;
    }
    
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 3.1: Update players remaining with history
  // Property 6: Entrant History Completeness
  const updatePlayersRemaining = useCallback((value: number, note?: string) => {
    // Property 8: Player Count Bounds
    const error = validatePlayerCounts(value, state.totalEntrances);
    if (error) {
      console.error(error);
      return;
    }
    
    const delta = value - state.playersRemaining;
    const historyEntry: EntrantHistoryEntry = {
      timestamp: Date.now(),
      field: 'players_remaining',
      delta,
      note,
    };
    
    const newState: TournamentState = {
      ...state,
      playersRemaining: value,
      entrantHistory: [...state.entrantHistory, historyEntry],
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 4.4: Quick add entrances
  const addEntrances = useCallback((delta: number) => {
    updateTotalEntrances(state.totalEntrances + delta);
  }, [state.totalEntrances, updateTotalEntrances]);
  
  // Add new player: atomically increases both totalEntrances and playersRemaining
  const addNewPlayer = useCallback(() => {
    if (state.registrationClosedAt !== null) {
      console.error('Cannot add new player while registration is closed');
      return;
    }
    
    const newTotalEntrances = state.totalEntrances + 1;
    const newPlayersRemaining = state.playersRemaining + 1;
    
    const historyEntries: EntrantHistoryEntry[] = [
      {
        timestamp: Date.now(),
        field: 'total_entrances',
        delta: 1,
      },
      {
        timestamp: Date.now(),
        field: 'players_remaining',
        delta: 1,
      },
    ];
    
    const newState: TournamentState = {
      ...state,
      totalEntrances: newTotalEntrances,
      playersRemaining: newPlayersRemaining,
      entrantHistory: [...state.entrantHistory, ...historyEntries],
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Eliminate player: decreases only playersRemaining
  const eliminatePlayer = useCallback(() => {
    if (state.playersRemaining <= 0) return;
    
    const newPlayersRemaining = state.playersRemaining - 1;
    
    const historyEntry: EntrantHistoryEntry = {
      timestamp: Date.now(),
      field: 'players_remaining',
      delta: -1,
    };
    
    const newState: TournamentState = {
      ...state,
      playersRemaining: newPlayersRemaining,
      entrantHistory: [...state.entrantHistory, historyEntry],
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 4.1: Close registration
  const closeRegistration = useCallback(() => {
    if (state.registrationClosedAt !== null) return;
    
    const newState: TournamentState = {
      ...state,
      registrationClosedAt: Date.now(),
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Open registration (reopen)
  const openRegistration = useCallback(() => {
    const newState: TournamentState = {
      ...state,
      registrationClosedAt: null,
      prizesEnabled: false, // Must disable prizes when reopening registration
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 5.1: Enable prizes
  // Property 10: Prize Enablement Guard
  const enablePrizes = useCallback(() => {
    if (state.registrationClosedAt === null) {
      console.error('Cannot enable prizes while registration is open');
      return;
    }
    
    const newState: TournamentState = {
      ...state,
      prizesEnabled: true,
    };
    persistState(newState);
  }, [state, persistState]);
  
  const disablePrizes = useCallback(() => {
    const newState: TournamentState = {
      ...state,
      prizesEnabled: false,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 5.2: Set ITM places
  const setItmPlaces = useCallback((count: number) => {
    const newState: TournamentState = {
      ...state,
      itmPlaces: count,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 5.3: Update payouts
  const updatePayouts = useCallback((payouts: Payout[]) => {
    const newState: TournamentState = {
      ...state,
      payouts,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Requirement 6: Update levels
  const updateLevels = useCallback((levels: Level[]) => {
    // Reindex levels
    const reindexedLevels = levels.map((level, index) => ({
      ...level,
      index: index + 1,
    }));
    
    const newState: TournamentState = {
      ...state,
      levels: reindexedLevels,
    };
    
    // Adjust currentLevelIndex if out of bounds
    if (newState.currentLevelIndex >= reindexedLevels.length) {
      newState.currentLevelIndex = Math.max(0, reindexedLevels.length - 1);
    }
    
    persistState(newState);
  }, [state, persistState]);
  
  // Update tournament name
  const updateName = useCallback((name: string) => {
    const newState: TournamentState = {
      ...state,
      name,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Update starting stack
  const updateStartingStack = useCallback((stack: number) => {
    if (stack <= 0) return;
    
    const newState: TournamentState = {
      ...state,
      startingStack: stack,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Update end of level sound preference
  // Allows tournament admin to choose between gong (decaying ceremonial sound) or beep
  const updateEndOfLevelSound = useCallback((sound: 'gong' | 'beep') => {
    const newState: TournamentState = {
      ...state,
      endOfLevelSound: sound,
    };
    persistState(newState);
  }, [state, persistState]);
  
  // Import state
  const importState = useCallback((newState: TournamentState) => {
    persistState(newState);
  }, [persistState]);
  
  const actions: TournamentActions = {
    start,
    pause,
    resume,
    nextLevel,
    prevLevel,
    skipTimer,
    jumpToLevel,
    reset,
    updateTotalEntrances,
    updatePlayersRemaining,
    addEntrances,
    addNewPlayer,
    eliminatePlayer,
    closeRegistration,
    openRegistration,
    enablePrizes,
    disablePrizes,
    setItmPlaces,
    updatePayouts,
    updateLevels,
    updateName,
    updateStartingStack,
    updateEndOfLevelSound,
    importState,
  };
  
  return {
    state,
    derived,
    actions,
    loading,
  };
}
