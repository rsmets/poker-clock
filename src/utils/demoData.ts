import { Level, TournamentState, CURRENT_VERSION } from "../types";

/**
 * Create demo level structure - 27 levels following standard MTT structure
 * 20-minute levels initially, 15-minute at 4 players, 10-minute at 3 players
 */
export function createDemoLevels(): Level[] {
  return [
    // 20-minute levels (L01-L21)
    {
      index: 1,
      durationSeconds: 1200,
      smallBlind: 5,
      bigBlind: 10,
      ante: 10,
      isBreak: false,
    },
    {
      index: 2,
      durationSeconds: 1200,
      smallBlind: 5,
      bigBlind: 15,
      ante: 15,
      isBreak: false,
    },
    {
      index: 3,
      durationSeconds: 1200,
      smallBlind: 10,
      bigBlind: 15,
      ante: 15,
      isBreak: false,
    },
    {
      index: 4,
      durationSeconds: 1200,
      smallBlind: 10,
      bigBlind: 20,
      ante: 20,
      isBreak: false,
    },
    {
      index: 5,
      durationSeconds: 1200,
      smallBlind: 10,
      bigBlind: 25,
      ante: 25,
      isBreak: false,
    },
    {
      index: 6,
      durationSeconds: 1200,
      smallBlind: 15,
      bigBlind: 30,
      ante: 30,
      isBreak: false,
    },
    {
      index: 7,
      durationSeconds: 1200,
      smallBlind: 20,
      bigBlind: 40,
      ante: 40,
      isBreak: false,
    },
    {
      index: 8,
      durationSeconds: 1200,
      smallBlind: 25,
      bigBlind: 50,
      ante: 50,
      isBreak: false,
    },
    {
      index: 9,
      durationSeconds: 1200,
      smallBlind: 30,
      bigBlind: 60,
      ante: 60,
      isBreak: false,
    },
    {
      index: 10,
      durationSeconds: 1200,
      smallBlind: 40,
      bigBlind: 80,
      ante: 80,
      isBreak: false,
    },
    {
      index: 11,
      durationSeconds: 1200,
      smallBlind: 50,
      bigBlind: 100,
      ante: 100,
      isBreak: false,
    },
    {
      index: 12,
      durationSeconds: 1200,
      smallBlind: 50,
      bigBlind: 125,
      ante: 125,
      isBreak: false,
      label: "Registration Closed",
    },
    {
      index: 13,
      durationSeconds: 1200,
      smallBlind: 75,
      bigBlind: 150,
      ante: 150,
      isBreak: false,
    },
    {
      index: 14,
      durationSeconds: 1200,
      smallBlind: 100,
      bigBlind: 200,
      ante: 200,
      isBreak: false,
    },
    {
      index: 15,
      durationSeconds: 1200,
      smallBlind: 125,
      bigBlind: 250,
      ante: 250,
      isBreak: false,
    },
    {
      index: 16,
      durationSeconds: 1200,
      smallBlind: 150,
      bigBlind: 300,
      ante: 300,
      isBreak: false,
    },
    {
      index: 17,
      durationSeconds: 1200,
      smallBlind: 200,
      bigBlind: 400,
      ante: 400,
      isBreak: false,
    },
    {
      index: 18,
      durationSeconds: 1200,
      smallBlind: 250,
      bigBlind: 500,
      ante: 500,
      isBreak: false,
    },
    {
      index: 19,
      durationSeconds: 1200,
      smallBlind: 300,
      bigBlind: 600,
      ante: 600,
      isBreak: false,
    },
    {
      index: 20,
      durationSeconds: 1200,
      smallBlind: 400,
      bigBlind: 800,
      ante: 800,
      isBreak: false,
    },
    {
      index: 21,
      durationSeconds: 1200,
      smallBlind: 500,
      bigBlind: 1000,
      ante: 1000,
      isBreak: false,
    },
    // 15-minute levels (L22-L26) - 4 players left
    {
      index: 22,
      durationSeconds: 900,
      smallBlind: 600,
      bigBlind: 1200,
      ante: 1200,
      isBreak: false,
    },
    {
      index: 23,
      durationSeconds: 900,
      smallBlind: 1000,
      bigBlind: 1500,
      ante: 1500,
      isBreak: false,
    },
    {
      index: 24,
      durationSeconds: 900,
      smallBlind: 1000,
      bigBlind: 2000,
      ante: 2000,
      isBreak: false,
    },
    {
      index: 25,
      durationSeconds: 900,
      smallBlind: 1000,
      bigBlind: 2500,
      ante: 2500,
      isBreak: false,
    },
    {
      index: 26,
      durationSeconds: 900,
      smallBlind: 1500,
      bigBlind: 3000,
      ante: 3000,
      isBreak: false,
    },
    // 10-minute levels (L27) - 3 players left
    {
      index: 27,
      durationSeconds: 600,
      smallBlind: 2000,
      bigBlind: 4000,
      ante: 4000,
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
    name: "WSOHP MTT",
    status: "setup",
    startingStack: 2000,
    levelDurationSeconds: 1200, // 20 minutes
    currentLevelIndex: 0,
    levelStartedAt: null,
    isPaused: false,
    pausedAt: null,
    accumulatedPauseMs: 0,
    registrationClosedAt: null,
    levels: createDemoLevels(),
    totalEntrances: 8,
    playersRemaining: 8,
    entrantHistory: [],
    prizesEnabled: false,
    itmPlaces: 0,
    payouts: [],
    endOfLevelSound: 'gong', // Default to gong sound (decaying ceremonial gong)
  };
}
