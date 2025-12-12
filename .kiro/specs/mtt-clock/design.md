# Design Document: MTT Clock

## Overview

MTT Clock is a client-side React/TypeScript single-page application for managing poker multi-table tournament clocks. The app uses a deterministic state machine architecture where time is calculated from timestamps rather than incremented, ensuring accuracy across pauses, refreshes, and browser restarts.

Key architectural decisions:
- **No backend**: All state lives in browser storage (IndexedDB with localStorage fallback)
- **Timestamp-based timer**: Time remaining is always computed, never stored as a decrementing counter
- **Immutable state updates**: All state changes create new state objects for predictable behavior
- **Separation of concerns**: State management, timer logic, and UI rendering are cleanly separated

## Architecture

```mermaid
graph TB
    subgraph "Browser"
        subgraph "React Application"
            UI[UI Components]
            Hooks[Custom Hooks]
            State[State Management]
            Timer[Timer Logic]
        end
        
        subgraph "Persistence Layer"
            IDB[(IndexedDB)]
            LS[(localStorage)]
        end
    end
    
    UI --> Hooks
    Hooks --> State
    Hooks --> Timer
    State --> IDB
    State --> LS
    Timer --> State
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Hook
    participant State
    participant Storage
    
    User->>UI: Action (pause, add entrant, etc.)
    UI->>Hook: Dispatch action
    Hook->>State: Update state
    State->>Storage: Persist state
    Storage-->>State: Confirm
    State-->>Hook: New state
    Hook-->>UI: Re-render
    
    Note over Hook,State: Timer tick (every 100ms)
    Hook->>State: Get timestamps
    State-->>Hook: level_started_at, accumulated_pause_ms
    Hook->>Hook: Calculate time remaining
    Hook-->>UI: Update display
```

## Components and Interfaces

### Core State Types

```typescript
type TournamentStatus = 'setup' | 'running' | 'paused' | 'finished';

interface Level {
  index: number;
  durationSeconds: number;
  smallBlind: number;
  bigBlind: number;
  ante?: number;
  isBreak: boolean;
  label?: string;
}

interface EntrantHistoryEvent {
  timestamp: number;
  field: 'total_entrances' | 'players_remaining';
  delta: number;
  note?: string;
}

interface Payout {
  placeStart: number;
  placeEnd: number;
  amount: number;
}

interface TournamentState {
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
  entrantHistory: EntrantHistoryEvent[];
  prizesEnabled: boolean;
  itmPlaces: number;
  payouts: Payout[];
}
```

### Component Hierarchy

```
App
├── DisplayView
│   ├── LevelDisplay (current level, blinds, ante)
│   ├── TimerDisplay (countdown mm:ss)
│   ├── NextLevelDisplay (upcoming blinds)
│   ├── StatsDisplay (entrants, remaining, avg stack)
│   └── StatusIndicator (running/paused/break/registration)
│
├── AdminView
│   ├── TournamentControls (start/pause/resume/navigation)
│   ├── EntrantsEditor (quick buttons, direct edit, history)
│   ├── LevelsEditor (table with CRUD operations)
│   └── PrizesEditor (ITM places, payout rows)
│
└── Shared
    ├── ConfirmDialog
    └── Header (tournament name, clock time)
```

### Custom Hooks

```typescript
// Main tournament state hook
useTournament(): {
  state: TournamentState;
  actions: TournamentActions;
  derived: DerivedValues;
}

// Timer calculation hook
useTimer(state: TournamentState): {
  timeRemainingMs: number;
  timeRemainingFormatted: string;
  isExpired: boolean;
}

// Persistence hook
usePersistence(): {
  save: (state: TournamentState) => Promise<void>;
  load: () => Promise<TournamentState | null>;
  clear: () => Promise<void>;
}
```

## Data Models

### State Schema (v1)

```typescript
const CURRENT_VERSION = 1;

const defaultState: TournamentState = {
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
  levels: [], // Populated by createDemoLevels()
  totalEntrances: 100,
  playersRemaining: 100,
  entrantHistory: [],
  prizesEnabled: false,
  itmPlaces: 0,
  payouts: [],
};
```

### Derived Values (computed, never stored)

```typescript
interface DerivedValues {
  currentLevel: Level | null;
  nextLevel: Level | null;
  nextPlayableLevel: Level | null; // Skips breaks
  totalChips: number;              // startingStack * totalEntrances
  averageStack: number;            // totalChips / playersRemaining
  totalPayout: number;             // Sum of all payout amounts
  isRegistrationOpen: boolean;
  isBreak: boolean;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Blind Formatting Correctness
*For any* positive integer representing a blind value, the formatting function SHALL produce correct k-notation where values ≥1000 are displayed with 'k' suffix (1000→1k, 1500→1.5k, 10000→10k) and values <1000 are displayed as-is.
**Validates: Requirements 1.2**

### Property 2: Time Formatting Correctness
*For any* non-negative number of milliseconds, the time formatting function SHALL produce a valid mm:ss string where minutes and seconds are zero-padded to two digits.
**Validates: Requirements 1.4**

### Property 3: Timer Calculation Determinism
*For any* valid combination of levelStartedAt timestamp, accumulatedPauseMs, levelDurationSeconds, and current time, the calculated time remaining SHALL equal: (levelDurationSeconds * 1000) - (now - levelStartedAt - accumulatedPauseMs), and this calculation SHALL be idempotent (calling it multiple times with same inputs produces same output).
**Validates: Requirements 2.1, 2.4**

### Property 4: Pause/Resume Invariant
*For any* tournament state, pausing and then immediately resuming (with no time elapsed between) SHALL result in the same time remaining as before the pause, within 1ms tolerance.
**Validates: Requirements 2.2, 2.3, 7.2, 7.3**

### Property 5: Level Advancement State Reset
*For any* level transition (whether by timer expiry or manual navigation), the new state SHALL have levelStartedAt set to the transition timestamp and accumulatedPauseMs set to 0.
**Validates: Requirements 2.5, 7.4, 7.5**

### Property 6: Entrant History Completeness
*For any* modification to totalEntrances or playersRemaining, the entrantHistory array SHALL contain a new entry with timestamp, field name, and delta that accurately reflects the change.
**Validates: Requirements 3.1**

### Property 7: Average Stack Calculation
*For any* valid state where playersRemaining > 0, the average stack SHALL equal Math.round((startingStack * totalEntrances) / playersRemaining).
**Validates: Requirements 3.3**

### Property 8: Player Count Bounds
*For any* state modification, playersRemaining SHALL always be in the range [0, totalEntrances], and totalEntrances SHALL be ≥1 when status is not 'setup'.
**Validates: Requirements 3.4, 3.5**

### Property 9: Registration Close Immutability
*For any* state where registrationClosedAt is set, the registrationClosedAt timestamp SHALL not change unless explicitly reset, and totalEntrances modifications SHALL require the forceUnlock flag.
**Validates: Requirements 4.1**

### Property 10: Prize Enablement Guard
*For any* state where registrationClosedAt is null, attempting to set prizesEnabled to true SHALL fail or be rejected.
**Validates: Requirements 5.1**

### Property 11: Payout Total Calculation
*For any* set of payout rows, the computed total payout SHALL equal the sum of (amount × (placeEnd - placeStart + 1)) for each row.
**Validates: Requirements 5.4**

### Property 12: Blind Progression Validation
*For any* sequence of non-break levels, the blinds (smallBlind, bigBlind) SHALL be non-decreasing, unless explicitly overridden with confirmation.
**Validates: Requirements 6.3**

### Property 13: Level Array Integrity
*For any* add, delete, or reorder operation on levels, the resulting array SHALL have consecutive index values starting from 1, and the total count SHALL reflect the operation performed.
**Validates: Requirements 6.1**

### Property 14: State Persistence Round-Trip
*For any* valid TournamentState, serializing to storage and deserializing back SHALL produce an equivalent state object (deep equality).
**Validates: Requirements 8.1, 8.3**

### Property 15: Export/Import Round-Trip
*For any* valid TournamentState, exporting to JSON and importing back SHALL produce an equivalent state object, and importing invalid JSON SHALL preserve the original state.
**Validates: Requirements 11.1, 11.2, 11.3**

## Error Handling

### Validation Errors
- Invalid player counts: Display inline error, prevent state update
- Invalid blind values: Display warning, allow override with confirmation
- Invalid payout configuration: Display warning, allow save

### Storage Errors
- IndexedDB unavailable: Fallback to localStorage with console warning
- localStorage full: Display error toast, suggest export
- Corrupted state: Offer reset to demo or import from backup

### Runtime Errors
- Timer calculation overflow: Cap at level duration
- Division by zero (avg stack): Display "N/A" when playersRemaining is 0

## Testing Strategy

### Property-Based Testing Library
The application will use **fast-check** for property-based testing in TypeScript/React.

### Unit Tests
- Formatting functions (blinds, time)
- State reducer actions
- Derived value calculations
- Validation functions

### Property-Based Tests
Each correctness property will be implemented as a property-based test using fast-check:
- Generate random valid states and inputs
- Verify properties hold across 100+ iterations
- Each test tagged with property reference: `**Feature: mtt-clock, Property N: description**`

### Integration Tests
- Persistence round-trip (save/load cycle)
- Timer behavior across pause/resume
- Level advancement flow

### Test Organization
```
src/
├── __tests__/
│   ├── formatting.test.ts      # Unit tests for formatters
│   ├── timer.test.ts           # Unit tests for timer logic
│   ├── state.test.ts           # Unit tests for state management
│   ├── validation.test.ts      # Unit tests for validators
│   └── properties.test.ts      # Property-based tests
```
