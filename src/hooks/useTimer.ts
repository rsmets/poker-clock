import { useState, useEffect } from 'react';
import { TournamentState } from '../types';
import { formatTime } from '../utils/formatting';

/**
 * Calculate time remaining in current level
 * Property 3: Timer Calculation Determinism
 * For any valid combination of levelStartedAt timestamp, accumulatedPauseMs,
 * levelDurationSeconds, and current time, the calculated time remaining SHALL equal:
 * (levelDurationSeconds * 1000) - (now - levelStartedAt - accumulatedPauseMs)
 * 
 * Requirement 2: Timestamp-Based Timer Calculation
 */
export function calculateTimeRemaining(
  levelStartedAt: number | null,
  levelDurationSeconds: number,
  accumulatedPauseMs: number,
  isPaused: boolean,
  pausedAt: number | null
): number {
  // If not started, return full duration
  if (levelStartedAt === null) {
    return levelDurationSeconds * 1000;
  }
  
  const now = Date.now();
  
  // Calculate elapsed time
  let elapsed = now - levelStartedAt - accumulatedPauseMs;
  
  // If paused, don't count time since pause started
  if (isPaused && pausedAt !== null) {
    elapsed -= (now - pausedAt);
  }
  
  // Calculate remaining time
  const remaining = (levelDurationSeconds * 1000) - elapsed;
  
  // Cap at 0 and level duration
  return Math.max(0, Math.min(remaining, levelDurationSeconds * 1000));
}

export interface TimerResult {
  timeRemainingMs: number;
  timeRemainingFormatted: string;
  isExpired: boolean;
}

/**
 * Hook for timer logic with 100ms tick interval
 * Requirement 2: Timestamp-Based Timer Calculation
 */
export function useTimer(
  state: TournamentState,
  onLevelExpired: () => void
): TimerResult {
  const [timeRemainingMs, setTimeRemainingMs] = useState(() => {
    const currentLevel = state.levels[state.currentLevelIndex];
    if (!currentLevel) return 0;
    
    return calculateTimeRemaining(
      state.levelStartedAt,
      currentLevel.durationSeconds,
      state.accumulatedPauseMs,
      state.isPaused,
      state.pausedAt
    );
  });
  
  useEffect(() => {
    const currentLevel = state.levels[state.currentLevelIndex];
    if (!currentLevel) return;
    
    // Update immediately
    const remaining = calculateTimeRemaining(
      state.levelStartedAt,
      currentLevel.durationSeconds,
      state.accumulatedPauseMs,
      state.isPaused,
      state.pausedAt
    );
    setTimeRemainingMs(remaining);
    
    // Set up 100ms tick interval
    const interval = setInterval(() => {
      const newRemaining = calculateTimeRemaining(
        state.levelStartedAt,
        currentLevel.durationSeconds,
        state.accumulatedPauseMs,
        state.isPaused,
        state.pausedAt
      );
      
      setTimeRemainingMs(newRemaining);
      
      // Check if level expired
      // Property 5: Level Advancement State Reset
      if (newRemaining <= 0 && state.status === 'running' && !state.isPaused) {
        onLevelExpired();
      }
    }, 100);
    
    return () => clearInterval(interval);
  }, [
    state.currentLevelIndex,
    state.levelStartedAt,
    state.accumulatedPauseMs,
    state.isPaused,
    state.pausedAt,
    state.status,
    state.levels,
    onLevelExpired,
  ]);
  
  const timeRemainingFormatted = formatTime(timeRemainingMs);
  const isExpired = timeRemainingMs <= 0;
  
  return {
    timeRemainingMs,
    timeRemainingFormatted,
    isExpired,
  };
}
