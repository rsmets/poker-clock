import { Level, TournamentState, CURRENT_VERSION } from '../types';

/**
 * Create demo level structure
 * Requirement 9: Demo Data Initialization
 */
export function createDemoLevels(): Level[] {
  return [
    {
      index: 1,
      durationSeconds: 1200, // 20 minutes
      smallBlind: 100,
      bigBlind: 200,
      isBreak: false,
    },
    {
      index: 2,
      durationSeconds: 1200,
      smallBlind: 200,
      bigBlind: 400,
      isBreak: false,
    },
    {
      index: 3,
      durationSeconds: 1200,
      smallBlind: 300,
      bigBlind: 600,
      isBreak: false,
    },
    {
      index: 4,
      durationSeconds: 1200,
      smallBlind: 400,
      bigBlind: 800,
      isBreak: false,
    },
    {
      index: 5,
      durationSeconds: 600, // 10 minute break
      smallBlind: 0,
      bigBlind: 0,
      isBreak: true,
      label: 'Break',
    },
    {
      index: 6,
      durationSeconds: 1200,
      smallBlind: 500,
      bigBlind: 1000,
      ante: 1000,
      isBreak: false,
    },
    {
      index: 7,
      durationSeconds: 1200,
      smallBlind: 600,
      bigBlind: 1200,
      ante: 1200,
      isBreak: false,
    },
    {
      index: 8,
      durationSeconds: 1200,
      smallBlind: 800,
      bigBlind: 1600,
      ante: 1600,
      isBreak: false,
    },
    {
      index: 9,
      durationSeconds: 1200,
      smallBlind: 1000,
      bigBlind: 2000,
      ante: 2000,
      isBreak: false,
    },
  ];
}

/**
 * Create initial demo tournament state
 * Requirements 9.1-9.4
 */
export function createDemoState(): TournamentState {
  return {
    version: CURRENT_VERSION,
    name: 'Demo MTT',
    status: 'setup',
    startingStack: 20000,
    levelDurationSeconds: 1200, // 20 minutes
    currentLevelIndex: 0,
    levelStartedAt: null,
    isPaused: false,
    pausedAt: null,
    accumulatedPauseMs: 0,
    registrationClosedAt: null,
    levels: createDemoLevels(),
    totalEntrances: 100,
    playersRemaining: 100,
    entrantHistory: [],
    prizesEnabled: false,
    itmPlaces: 0,
    payouts: [],
  };
}
