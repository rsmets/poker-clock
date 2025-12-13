// Core state types for the MTT Clock application

export type TournamentStatus = 'setup' | 'running' | 'paused' | 'finished';

export interface Level {
  index: number;
  durationSeconds: number;
  smallBlind: number;
  bigBlind: number;
  ante?: number;
  isBreak: boolean;
  label?: string;
}

export interface EntrantHistoryEntry {
  timestamp: number;
  field: 'total_entrances' | 'players_remaining';
  delta: number;
  note?: string;
}

export interface Payout {
  placeStart: number;
  placeEnd: number;
  amount: number;
}

export interface TournamentState {
  version: number;
  name: string;
  status: TournamentStatus;
  startingStack: number;
  levelDurationSeconds: number;
  currentLevelIndex: number;
  levelStartedAt: number | null;
  isPaused: boolean;
  pausedAt: number | null;
  accumulatedPauseMs: number;
  registrationClosedAt: number | null;
  levels: Level[];
  totalEntrances: number;
  playersRemaining: number;
  entrantHistory: EntrantHistoryEntry[];
  prizesEnabled: boolean;
  itmPlaces: number;
  payouts: Payout[];
  // Sound preference for end of level countdown (final 3 seconds)
  // 'gong' = ceremonial gong with decay (default)
  // 'beep' = simple beep sound
  endOfLevelSound: 'gong' | 'beep';
}

export interface DerivedValues {
  currentLevel: Level | null;
  nextLevel: Level | null;
  nextPlayableLevel: Level | null; // Skips breaks
  totalChips: number;              // startingStack * totalEntrances
  averageStack: number;            // totalChips / playersRemaining
  totalPayout: number;             // Sum of all payout amounts
  isRegistrationOpen: boolean;
  isBreak: boolean;
}

export const CURRENT_VERSION = 1;
