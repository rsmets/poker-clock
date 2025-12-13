# MTT Clock Implementation Tasks

This document outlines the comprehensive task list for implementing the MTT Clock application, organized by logical implementation order. Each task references the specific requirement(s) it implements and includes acceptance criteria from the design document.

## Phase 1: Project Setup and Configuration

### Task 1.1: Initialize React + TypeScript Project

**Requirements:** Foundation for all requirements  
**Description:** Set up the React application with TypeScript, build tooling, and development dependencies.

**Acceptance Criteria:**

- Create React app with TypeScript template
- Configure tsconfig.json with strict mode enabled
- Set up package.json with required dependencies:
  - React 18+
  - TypeScript 5+
  - Vite or Create React App for bundling
  - fast-check for property-based testing
- Configure dark mode styling framework (CSS-in-JS or Tailwind)
- Verify app builds and runs locally

**Dependencies:** None

---

### Task 1.2: Configure Testing Infrastructure

**Requirements:** Foundation for Requirements 1-11  
**Description:** Set up testing framework with Jest/Vitest and fast-check for property-based testing.

**Acceptance Criteria:**

- Install and configure Jest or Vitest
- Install fast-check library
- Create test directory structure: `src/__tests__/`
- Configure test scripts in package.json
- Create sample test to verify setup
- All tests should run with `npm test`

**Dependencies:** Task 1.1

---

## Phase 2: Core Types and State Schema

### Task 2.1: Define Core Type Definitions

**Requirements:** Foundation for all requirements  
**Description:** Create TypeScript interfaces and types for the tournament state schema.

**Acceptance Criteria:**

- Create `src/types/tournament.ts` with interfaces:
  - `TournamentStatus` type: 'setup' | 'running' | 'paused' | 'finished'
  - `Level` interface with: index, durationSeconds, smallBlind, bigBlind, ante?, isBreak, label?
  - `EntrantHistoryEvent` interface with: timestamp, field, delta, note?
  - `Payout` interface with: placeStart, placeEnd, amount
  - `TournamentState` interface with all state properties (version 1 schema)
  - `DerivedValues` interface for computed values
- Export all types for use throughout the application
- Add JSDoc comments explaining each field

**Dependencies:** Task 1.1

---

### Task 2.2: Create Initial State and Demo Data Generator

**Requirements:** Requirement 9 (Demo Data Initialization)  
**Description:** Implement the default state object and createDemoLevels function.

**Acceptance Criteria:**

- Create `src/state/initialState.ts`
- Define `CURRENT_VERSION = 1` constant
- Implement `createDemoLevels()` function that returns array of demo levels:
  - Level 1: 100/200, no ante, 20min
  - Level 2: 200/400, no ante, 20min
  - Level 3: 300/600, no ante, 20min
  - Level 4: 400/800, no ante, 20min
  - Level 5: Break (10min, label="Break")
  - Level 6: 500/1000, ante 1000, 20min
  - Level 7: 600/1200, ante 1200, 20min
  - Level 8: 800/1600, ante 1600, 20min
  - Level 9: 1000/2000, ante 2000, 20min
- Implement `getDefaultState()` function returning TournamentState with:
  - name: "WSOHP MTT"
  - status: 'setup'
  - startingStack: 20000
  - levelDurationSeconds: 1200 (20 minutes)
  - totalEntrances: 100
  - playersRemaining: 100
  - levels: output of createDemoLevels()
- Verify demo data structure matches design document

**Dependencies:** Task 2.1

---

## Phase 3: Utility Functions and Formatting

### Task 3.1: Implement Blind Formatting Function

**Requirements:** Requirement 1.2 (Tournament Timer Display - blind formatting)  
**Property:** Property 1 (Blind Formatting Correctness)  
**Description:** Create a function to format blind values with k-notation.

**Acceptance Criteria:**

- Create `src/utils/formatting.ts`
- Implement `formatBlind(value: number): string` function
- For values ≥1000: display with 'k' suffix (1000→"1k", 1500→"1.5k", 10000→"10k")
- For values <1000: display as-is ("100", "500")
- Handle edge cases: 0, negative values, decimal inputs
- Write unit tests verifying correct formatting
- Write property-based test validating Property 1

**Dependencies:** Task 2.1

---

### Task 3.2: Implement Time Formatting Function

**Requirements:** Requirement 1.4 (Tournament Timer Display - countdown timer)  
**Property:** Property 2 (Time Formatting Correctness)  
**Description:** Create a function to format milliseconds as mm:ss.

**Acceptance Criteria:**

- Implement `formatTime(milliseconds: number): string` function in `src/utils/formatting.ts`
- Output format: "MM:SS" with zero-padding (e.g., "05:03", "12:45")
- Handle edge cases: negative values (display as "00:00"), values ≥1 hour
- Write unit tests verifying correct formatting
- Write property-based test validating Property 2

**Dependencies:** Task 2.1

---

### Task 3.3: Implement Timer Calculation Logic

**Requirements:** Requirement 2 (Timestamp-Based Timer Calculation)  
**Property:** Property 3 (Timer Calculation Determinism)  
**Description:** Create pure function to calculate remaining time from timestamps.

**Acceptance Criteria:**

- Create `src/utils/timer.ts`
- Implement `calculateTimeRemaining(params)` function with inputs:
  - levelStartedAt: number | null
  - accumulatedPauseMs: number
  - levelDurationSeconds: number
  - currentTime: number (for testability, defaults to Date.now())
  - isPaused: boolean
  - pausedAt: number | null
- Return: `{ remainingMs: number, isExpired: boolean }`
- Formula: `(levelDurationSeconds * 1000) - (now - levelStartedAt - accumulatedPauseMs)`
- Handle paused state: when paused, use pausedAt instead of now
- Handle null levelStartedAt: return full duration
- Cap at 0 (never negative)
- Write unit tests covering all branches
- Write property-based test validating Property 3 (determinism and idempotence)

**Dependencies:** Task 2.1

---

### Task 3.4: Implement Derived Values Calculator

**Requirements:** Requirement 3 (Entrants and Average Stack Tracking)  
**Property:** Property 7 (Average Stack Calculation)  
**Description:** Create function to compute derived values from state.

**Acceptance Criteria:**

- Create `src/utils/derived.ts`
- Implement `calculateDerivedValues(state: TournamentState): DerivedValues`
- Compute:
  - currentLevel: levels[currentLevelIndex] or null
  - nextLevel: levels[currentLevelIndex + 1] or null
  - nextPlayableLevel: first non-break level after current, or null
  - totalChips: startingStack \* totalEntrances
  - averageStack: Math.round(totalChips / playersRemaining), or 0 if playersRemaining is 0
  - totalPayout: sum of (amount × (placeEnd - placeStart + 1)) for each payout
  - isRegistrationOpen: registrationClosedAt === null
  - isBreak: currentLevel?.isBreak === true
- Write unit tests covering edge cases (0 players, no levels, etc.)
- Write property-based test validating Property 7

**Dependencies:** Task 2.1

---

## Phase 4: Validation Functions

### Task 4.1: Implement Player Count Validation

**Requirements:** Requirement 3.4, 3.5 (Entrants validation)  
**Property:** Property 8 (Player Count Bounds)  
**Description:** Create validation functions for entrant and player counts.

**Acceptance Criteria:**

- Create `src/utils/validation.ts`
- Implement `validatePlayersRemaining(value: number, totalEntrances: number): string | null`
  - Returns error message if value < 0 or value > totalEntrances
  - Returns null if valid
- Implement `validateTotalEntrances(value: number, status: TournamentStatus): string | null`
  - Returns error message if value < 1 when status is not 'setup'
  - Returns null if valid
- Write unit tests covering all validation scenarios

**Dependencies:** Task 2.1

---

### Task 4.2: Implement Blind Progression Validation

**Requirements:** Requirement 6.3 (Level Structure Editor - blind validation)  
**Property:** Property 12 (Blind Progression Validation)  
**Description:** Create validation function to check blind progression.

**Acceptance Criteria:**

- Implement `validateBlindProgression(levels: Level[]): { isValid: boolean, warnings: string[] }`
- For each consecutive pair of non-break levels:
  - Check smallBlind and bigBlind are non-decreasing
  - Generate warning message for any violations
- Return isValid: true if no violations, warnings array with details
- Write unit tests with various level structures

**Dependencies:** Task 2.1

---

## Phase 5: State Management and Actions

### Task 5.1: Implement State Reducer with Tournament Control Actions

**Requirements:** Requirement 7 (Tournament Control Actions)  
**Property:** Property 4, 5 (Pause/Resume Invariant, Level Advancement State Reset)  
**Description:** Create state reducer handling start, pause, resume, and level navigation actions.

**Acceptance Criteria:**

- Create `src/state/reducer.ts`
- Implement reducer handling actions:
  - `START_TOURNAMENT`: Set status to 'running', levelStartedAt to Date.now()
  - `PAUSE_TOURNAMENT`: Set isPaused to true, pausedAt to Date.now()
  - `RESUME_TOURNAMENT`: Set isPaused to false, add (Date.now() - pausedAt) to accumulatedPauseMs, clear pausedAt
  - `NEXT_LEVEL`: Increment currentLevelIndex, set levelStartedAt to Date.now(), reset accumulatedPauseMs to 0
  - `PREVIOUS_LEVEL`: Decrement currentLevelIndex (min 0), reset timing
  - `JUMP_TO_LEVEL`: Set currentLevelIndex to target, reset timing
- All timing resets set levelStartedAt to Date.now() and accumulatedPauseMs to 0
- Return new state objects (immutable updates)
- Write unit tests for each action
- Write property-based tests validating Property 4 and Property 5

**Dependencies:** Task 2.1, Task 2.2

---

### Task 5.2: Implement Entrant Management Actions

**Requirements:** Requirement 3 (Entrants and Average Stack Tracking), Requirement 4 (Registration State Management)  
**Property:** Property 6, 8, 9 (Entrant History, Player Count Bounds, Registration Close)  
**Description:** Add actions for modifying entrant counts and registration state.

**Acceptance Criteria:**

- Add reducer actions:
  - `UPDATE_TOTAL_ENTRANCES`: Update totalEntrances, add history event, validate bounds
  - `UPDATE_PLAYERS_REMAINING`: Update playersRemaining, add history event, validate bounds
  - `CLOSE_REGISTRATION`: Set registrationClosedAt to Date.now()
  - `REOPEN_REGISTRATION`: Set registrationClosedAt to null, disable prizesEnabled
- For entrant updates:
  - Create EntrantHistoryEvent with timestamp, field, delta (new - old), optional note
  - Append to entrantHistory array
  - Validate using validation functions from Task 4.1
- For totalEntrances updates when registration closed:
  - Require forceUnlock flag or reject update
- Write unit tests for each action
- Write property-based tests validating Property 6, 8, 9

**Dependencies:** Task 4.1, Task 5.1

---

### Task 5.3: Implement Level Management Actions

**Requirements:** Requirement 6 (Level Structure Editor)  
**Property:** Property 13 (Level Array Integrity)  
**Description:** Add actions for CRUD operations on level structure.

**Acceptance Criteria:**

- Add reducer actions:
  - `ADD_LEVEL`: Insert new level at specified index, reindex all levels
  - `UPDATE_LEVEL`: Modify level properties at index
  - `DELETE_LEVEL`: Remove level at index, reindex remaining
  - `REORDER_LEVELS`: Move level from oldIndex to newIndex, reindex
- After any modification:
  - Recalculate index property for all levels (consecutive from 0)
  - Validate level count > 0
- Write unit tests for each action
- Write property-based test validating Property 13

**Dependencies:** Task 4.2, Task 5.1

---

### Task 5.4: Implement Prize Management Actions

**Requirements:** Requirement 5 (Prize Pool Management)  
**Property:** Property 10, 11 (Prize Enablement Guard, Payout Total)  
**Description:** Add actions for managing ITM prizes and payouts.

**Acceptance Criteria:**

- Add reducer actions:
  - `ENABLE_PRIZES`: Set prizesEnabled to true (only if registrationClosedAt is set)
  - `DISABLE_PRIZES`: Set prizesEnabled to false
  - `UPDATE_ITM_PLACES`: Set itmPlaces value
  - `UPDATE_PAYOUTS`: Replace payouts array
  - `ADD_PAYOUT`: Append new payout row
  - `UPDATE_PAYOUT`: Modify payout at index
  - `DELETE_PAYOUT`: Remove payout at index
- ENABLE_PRIZES validation:
  - Reject if registrationClosedAt is null
  - Return error or throw exception
- Write unit tests for each action
- Write property-based tests validating Property 10 and 11

**Dependencies:** Task 5.1

---

### Task 5.5: Implement General State Actions

**Requirements:** Requirement 8 (Local Persistence), Requirement 11 (State Serialization)  
**Description:** Add actions for tournament name, reset, and state replacement.

**Acceptance Criteria:**

- Add reducer actions:
  - `UPDATE_TOURNAMENT_NAME`: Set name field
  - `RESET_TOURNAMENT`: Return fresh default state from getDefaultState()
  - `LOAD_STATE`: Replace entire state (for import/persistence load)
- Write unit tests for each action

**Dependencies:** Task 2.2, Task 5.1

---

## Phase 6: Custom Hooks

### Task 6.1: Implement useTimer Hook

**Requirements:** Requirement 2 (Timestamp-Based Timer Calculation)  
**Property:** Property 3 (Timer Calculation Determinism)  
**Description:** Create React hook for timer calculation with automatic updates.

**Acceptance Criteria:**

- Create `src/hooks/useTimer.ts`
- Implement `useTimer(state: TournamentState)` hook returning:
  - `timeRemainingMs: number`
  - `timeRemainingFormatted: string` (calls formatTime)
  - `isExpired: boolean`
- Use useEffect to set up interval (100ms tick rate)
- Call calculateTimeRemaining on each tick
- Detect when timer expires (remainingMs <= 0)
- Clean up interval on unmount
- Write integration tests simulating timer behavior

**Dependencies:** Task 3.2, Task 3.3

---

### Task 6.2: Implement usePersistence Hook

**Requirements:** Requirement 8 (Local Persistence)  
**Property:** Property 14 (State Persistence Round-Trip)  
**Description:** Create React hook for IndexedDB/localStorage persistence.

**Acceptance Criteria:**

- Create `src/hooks/usePersistence.ts`
- Implement `usePersistence()` hook returning:
  - `save(state: TournamentState): Promise<void>`
  - `load(): Promise<TournamentState | null>`
  - `clear(): Promise<void>`
- Persistence logic:
  - Try IndexedDB first (database name: "mtt-clock", store: "tournament-state")
  - Fallback to localStorage (key: "mtt-clock-state") if IndexedDB unavailable
  - Console.warn when falling back to localStorage
- Serialization: JSON.stringify/parse
- Version checking on load: compare state.version with CURRENT_VERSION
- Handle corrupted data: catch parse errors, return null
- Write integration tests for save/load cycle
- Write property-based test validating Property 14

**Dependencies:** Task 2.1, Task 2.2

---

### Task 6.3: Implement useTournament Hook (Main State Hook)

**Requirements:** All requirements (central state management)  
**Description:** Create main hook combining state, actions, and derived values.

**Acceptance Criteria:**

- Create `src/hooks/useTournament.ts`
- Implement `useTournament()` hook returning:
  - `state: TournamentState`
  - `actions: TournamentActions` (all dispatch functions)
  - `derived: DerivedValues`
- Use useReducer with reducer from Task 5.x
- Use usePersistence to load initial state on mount
- Auto-save state to persistence on every state change
- Compute derived values using calculateDerivedValues
- Wrap all dispatch actions in named functions for easy consumption
- Write integration tests verifying state updates trigger saves

**Dependencies:** Task 5.1-5.5, Task 6.2, Task 3.4

---

### Task 6.4: Implement Level Auto-Advancement Hook

**Requirements:** Requirement 2.5 (Timer expiry level advancement)  
**Property:** Property 5 (Level Advancement State Reset)  
**Description:** Create hook to automatically advance levels when timer expires.

**Acceptance Criteria:**

- Create `src/hooks/useAutoAdvance.ts`
- Implement `useAutoAdvance(isExpired: boolean, actions: TournamentActions)`
- Use useEffect watching isExpired flag
- When isExpired becomes true:
  - Call actions.nextLevel()
  - Ensure proper debouncing (only trigger once per expiry)
- Write integration tests simulating auto-advancement

**Dependencies:** Task 6.1, Task 6.3

---

## Phase 7: UI Components - Shared

### Task 7.1: Create ConfirmDialog Component

**Requirements:** Support for Requirements 4.2, 6.4, 7.6, 8.4  
**Description:** Create reusable confirmation dialog component.

**Acceptance Criteria:**

- Create `src/components/shared/ConfirmDialog.tsx`
- Props:
  - `isOpen: boolean`
  - `title: string`
  - `message: string`
  - `onConfirm: () => void`
  - `onCancel: () => void`
  - `confirmText?: string` (default: "Confirm")
  - `cancelText?: string` (default: "Cancel")
- Render modal overlay with centered dialog
- Dark mode styling
- Close on escape key or overlay click
- Write component tests

**Dependencies:** Task 1.1

---

### Task 7.2: Create Header Component

**Requirements:** Requirement 10 (Responsive Dark Mode UI)  
**Description:** Create header showing tournament name and current clock time.

**Acceptance Criteria:**

- Create `src/components/shared/Header.tsx`
- Display tournament name (editable in admin view)
- Display current clock time (HH:MM format, updates every second)
- Dark mode styling
- Responsive layout (mobile and desktop)
- Write component tests

**Dependencies:** Task 1.1

---

## Phase 8: UI Components - Display View

### Task 8.1: Create LevelDisplay Component

**Requirements:** Requirement 1.1, 1.2, 1.3, 1.6 (Tournament Timer Display)  
**Description:** Display current level number, blinds with k-notation, and ante.

**Acceptance Criteria:**

- Create `src/components/display/LevelDisplay.tsx`
- Props: `level: Level | null`, `isBreak: boolean`
- Display "Level N" in large typography (visible from 20+ feet)
- Display blinds as "SB/BB" using formatBlind (e.g., "500/1k")
- Display ante if present: "Ante: 1k"
- If isBreak: display break label ("Break") instead of blinds
- Dark mode styling with high contrast
- Responsive sizing for mobile and 1080p TV
- Write component tests with various level configurations

**Dependencies:** Task 3.1, Task 7.1 (for styling reference)

---

### Task 8.2: Create TimerDisplay Component

**Requirements:** Requirement 1.4 (Tournament Timer Display - countdown)  
**Description:** Display countdown timer in very large typography.

**Acceptance Criteria:**

- Create `src/components/display/TimerDisplay.tsx`
- Props: `timeRemainingFormatted: string`, `isPaused: boolean`
- Display time in mm:ss format with very large typography
- Visual indicator when paused (different color or "PAUSED" label)
- Dark mode styling with high contrast
- Responsive sizing for maximum visibility
- Write component tests

**Dependencies:** Task 7.1

---

### Task 8.3: Create NextLevelDisplay Component

**Requirements:** Requirement 1.5 (Tournament Timer Display - next level)  
**Description:** Display upcoming blinds below current level.

**Acceptance Criteria:**

- Create `src/components/display/NextLevelDisplay.tsx`
- Props: `nextLevel: Level | null`
- Display "Next: SB/BB" using formatBlind
- Display ante if present
- If next level is break: display "Next: Break"
- Smaller typography than current level but still clearly visible
- Dark mode styling
- Write component tests

**Dependencies:** Task 3.1, Task 7.1

---

### Task 8.4: Create StatsDisplay Component

**Requirements:** Requirement 3.2 (Entrants and Average Stack Display)  
**Description:** Display tournament statistics (entrants, remaining, average stack).

**Acceptance Criteria:**

- Create `src/components/display/StatsDisplay.tsx`
- Props: `derived: DerivedValues`
- Display:
  - Total Entrants: {totalEntrances}
  - Players Remaining: {playersRemaining}
  - Average Stack: {formatBlind(averageStack)} or "N/A" if playersRemaining is 0
- Medium-sized typography, readable but not dominant
- Dark mode styling
- Responsive layout
- Write component tests

**Dependencies:** Task 3.1, Task 7.1

---

### Task 8.5: Create StatusIndicator Component

**Requirements:** Requirement 4.3 (Registration status display)  
**Description:** Display tournament status indicators.

**Acceptance Criteria:**

- Create `src/components/display/StatusIndicator.tsx`
- Props: `status: TournamentStatus`, `isRegistrationOpen: boolean`, `isBreak: boolean`, `isPaused: boolean`
- Display badges/indicators:
  - "Registration Open" (green) or "Registration Closed" (red)
  - "Running" / "Paused" / "Break" / "Setup" / "Finished"
- Clear visual differentiation with colors/icons
- Dark mode styling
- Write component tests

**Dependencies:** Task 7.1

---

### Task 8.6: Create DisplayView Component (Container)

**Requirements:** Requirement 1, 3, 4 (Main display assembly)  
**Description:** Assemble all display components into the main view.

**Acceptance Criteria:**

- Create `src/components/DisplayView.tsx`
- Use useTournament and useTimer hooks
- Render hierarchy:
  - LevelDisplay (current level)
  - TimerDisplay (countdown)
  - NextLevelDisplay (upcoming level)
  - StatsDisplay (entrants/stack)
  - StatusIndicator (status badges)
- Responsive layout optimized for large displays
- Full dark mode styling
- Write integration tests

**Dependencies:** Task 8.1-8.5, Task 6.1, Task 6.3

---

## Phase 9: UI Components - Admin View

### Task 9.1: Create TournamentControls Component

**Requirements:** Requirement 7 (Tournament Control Actions)  
**Description:** Create control panel for start/pause/resume/navigation.

**Acceptance Criteria:**

- Create `src/components/admin/TournamentControls.tsx`
- Props: `state: TournamentState`, `actions: TournamentActions`
- Buttons:
  - Start Tournament (visible when status is 'setup')
  - Pause (visible when running and not paused)
  - Resume (visible when paused)
  - Previous Level (with confirmation)
  - Next Level (with confirmation)
  - Jump to Level (dropdown + confirmation)
- Disable buttons when actions are invalid
- Dark mode styling
- Responsive layout
- Write component tests with interaction scenarios

**Dependencies:** Task 7.1 (ConfirmDialog), Task 6.3

---

### Task 9.2: Create EntrantsEditor Component

**Requirements:** Requirement 3 (Entrants Tracking), Requirement 4 (Registration State)  
**Description:** Create editor for entrant counts and registration state.

**Acceptance Criteria:**

- Create `src/components/admin/EntrantsEditor.tsx`
- Props: `state: TournamentState`, `actions: TournamentActions`, `derived: DerivedValues`
- Display fields:
  - Total Entrants (editable number input)
  - Players Remaining (editable number input)
  - Registration Status toggle (Open/Closed button)
- Quick action buttons when registration open:
  - "+1 Entrant" button
  - "+5 Entrants" button
- When registration closed:
  - Lock total entrances field (show warning on edit attempt)
  - Allow force unlock with confirmation and note field
- Display entrant history log (timestamp, field, delta, note)
- Inline validation errors using validators from Task 4.1
- Dark mode styling
- Write component tests

**Dependencies:** Task 4.1, Task 6.3, Task 7.1

---

### Task 9.3: Create LevelsEditor Component

**Requirements:** Requirement 6 (Level Structure Editor)  
**Description:** Create table editor for blind structure with CRUD operations.

**Acceptance Criteria:**

- Create `src/components/admin/LevelsEditor.tsx`
- Props: `state: TournamentState`, `actions: TournamentActions`
- Display table with columns:
  - Level # (index + 1)
  - Duration (editable, minutes)
  - Small Blind (editable)
  - Big Blind (editable)
  - Ante (editable, optional)
  - Break (checkbox)
  - Label (editable, for breaks)
  - Actions (Edit, Delete, Move Up/Down)
- "Add Level" button at bottom
- Validate blind progression using validator from Task 4.2
- Display warnings for non-increasing blinds
- Allow override with confirmation
- Dark mode styling
- Responsive table (mobile: cards, desktop: table)
- Write component tests

**Dependencies:** Task 4.2, Task 6.3, Task 7.1

---

### Task 9.4: Create PrizesEditor Component

**Requirements:** Requirement 5 (Prize Pool Management)  
**Description:** Create editor for ITM prizes and payout structure.

**Acceptance Criteria:**

- Create `src/components/admin/PrizesEditor.tsx`
- Props: `state: TournamentState`, `actions: TournamentActions`, `derived: DerivedValues`
- Enable/Disable toggle (only enabled if registration closed)
- When enabled:
  - ITM Places count input
  - Payout rows table:
    - Place Start (number)
    - Place End (number)
    - Amount (number)
    - Actions (Edit, Delete)
  - "Add Payout" button
  - Display computed total payout
  - Display warning if total payout seems inconsistent
- When registration open:
  - Show message: "Close registration to enable prizes"
- Dark mode styling
- Write component tests

**Dependencies:** Task 6.3, Task 7.1

---

### Task 9.5: Create AdminView Component (Container)

**Requirements:** Requirement 7, 6, 5, 4, 3 (Admin interface assembly)  
**Description:** Assemble all admin components into tabbed or sectioned view.

**Acceptance Criteria:**

- Create `src/components/AdminView.tsx`
- Use useTournament hook
- Render sections/tabs:
  - Tournament Controls (always visible)
  - Entrants Editor
  - Levels Editor
  - Prizes Editor
- Tabbed interface or accordion sections for organization
- Dark mode styling
- Responsive layout
- Write integration tests

**Dependencies:** Task 9.1-9.4, Task 6.3

---

## Phase 10: State Serialization and Export/Import

### Task 10.1: Implement State Export Function

**Requirements:** Requirement 11.1 (State Serialization - export)  
**Property:** Property 15 (Export/Import Round-Trip)  
**Description:** Create function to export state as downloadable JSON file.

**Acceptance Criteria:**

- Create `src/utils/serialization.ts`
- Implement `exportState(state: TournamentState, filename?: string): void`
- Serialize state to JSON with pretty formatting (2-space indent)
- Create Blob with MIME type "application/json"
- Trigger browser download with filename: "{tournament-name}-{timestamp}.json"
- Handle errors gracefully
- Write unit tests
- Write property-based test for round-trip (export then parse)

**Dependencies:** Task 2.1

---

### Task 10.2: Implement State Import Function

**Requirements:** Requirement 11.2, 11.3 (State Serialization - import)  
**Property:** Property 15 (Export/Import Round-Trip)  
**Description:** Create function to import state from JSON file with validation.

**Acceptance Criteria:**

- Implement `importState(jsonString: string): TournamentState | null` in `src/utils/serialization.ts`
- Parse JSON string
- Validate structure:
  - Check presence of required fields
  - Validate types match TournamentState interface
  - Check version compatibility
- Return parsed state if valid, null if invalid
- Catch parse errors and return null
- Write unit tests with valid and invalid JSON
- Write property-based test validating Property 15

**Dependencies:** Task 2.1, Task 10.1

---

### Task 10.3: Create Import/Export UI Component

**Requirements:** Requirement 11 (State Serialization UI)  
**Description:** Create UI for export and import actions.

**Acceptance Criteria:**

- Create `src/components/admin/ImportExportControls.tsx`
- Props: `state: TournamentState`, `actions: TournamentActions`
- "Export State" button triggering exportState
- "Import State" button with file input
- On import:
  - Read file as text
  - Call importState
  - If valid: confirm and load state (with confirmation dialog)
  - If invalid: display error message and preserve current state
- Dark mode styling
- Write component tests simulating file operations

**Dependencies:** Task 10.1, Task 10.2, Task 7.1, Task 6.3

---

### Task 10.4: Integrate Import/Export into AdminView

**Requirements:** Requirement 11 (Complete serialization feature)  
**Description:** Add import/export controls to admin interface.

**Acceptance Criteria:**

- Update AdminView to include ImportExportControls component
- Position in logical location (e.g., header or settings section)
- Write integration tests for full export/import workflow

**Dependencies:** Task 10.3, Task 9.5

---

## Phase 11: Persistence Integration and Error Handling

### Task 11.1: Implement Persistence Error Handling

**Requirements:** Requirement 8 (Local Persistence - error cases)  
**Description:** Add comprehensive error handling for storage failures.

**Acceptance Criteria:**

- Update usePersistence hook:
  - Try IndexedDB first
  - On IndexedDB error: log warning, fallback to localStorage
  - On localStorage quota exceeded: display error toast/message
  - On corrupted state load: offer reset or import options
- Create error boundary component for React errors
- Display user-friendly error messages
- Write tests simulating storage failures

**Dependencies:** Task 6.2

---

### Task 11.2: Implement State Version Migration

**Requirements:** Requirement 8.3 (Local Persistence - version checking)  
**Description:** Add version checking and migration support for future schema changes.

**Acceptance Criteria:**

- Create `src/state/migrations.ts`
- Implement `migrateState(oldState: any): TournamentState`
- Check state.version field
- If version < CURRENT_VERSION: apply migrations
- If version > CURRENT_VERSION: reject with error
- For v1: no migration needed (identity function)
- Document migration pattern for future versions
- Write unit tests

**Dependencies:** Task 2.2, Task 6.2

---

### Task 11.3: Implement Reset Tournament Feature

**Requirements:** Requirement 8.4 (Local Persistence - reset)  
**Description:** Add reset functionality with confirmation.

**Acceptance Criteria:**

- Add "Reset Tournament" button in admin controls
- Show confirmation dialog with warning message
- On confirm:
  - Clear persisted state
  - Load default demo state
  - Reset all UI
- Write integration tests

**Dependencies:** Task 7.1, Task 6.3, Task 9.5

---

## Phase 12: Main App Assembly and Routing

### Task 12.1: Create App Component with View Routing

**Requirements:** All requirements (main application assembly)  
**Description:** Create root App component with routing between display and admin views.

**Acceptance Criteria:**

- Create `src/App.tsx`
- Implement view routing:
  - Display View (default/public view)
  - Admin View (control panel)
- Simple toggle or tabs to switch between views
- Include Header component
- Apply dark mode theme globally
- Write integration tests

**Dependencies:** Task 7.2, Task 8.6, Task 9.5

---

### Task 12.2: Integrate Auto-Advancement Hook

**Requirements:** Requirement 2.5 (automatic level advancement)  
**Description:** Connect auto-advancement hook to main app flow.

**Acceptance Criteria:**

- Add useAutoAdvance hook to App or DisplayView
- Pass isExpired from useTimer and actions from useTournament
- Verify automatic level advancement when timer expires
- Write integration tests simulating timer expiry

**Dependencies:** Task 6.4, Task 12.1

---

### Task 12.3: Configure Dark Mode Theme

**Requirements:** Requirement 10 (Responsive Dark Mode UI)  
**Description:** Implement global dark mode styling.

**Acceptance Criteria:**

- Create `src/styles/theme.ts` or use CSS variables
- Define dark mode color palette:
  - Background: dark grey/black
  - Text: light grey/white (high contrast)
  - Primary accent color
  - Error/warning colors
- Apply globally in App component
- Ensure 20+ feet visibility for large text
- Test on various screen sizes
- Write visual regression tests if tooling available

**Dependencies:** Task 1.1

---

### Task 12.4: Optimize for Large Display Rendering

**Requirements:** Requirement 10.3 (1080p TV rendering)  
**Description:** Optimize layouts and typography for large displays.

**Acceptance Criteria:**

- Test DisplayView on 1080p resolution
- Ensure blinds and timer are clearly visible
- Adjust font sizes for optimal readability
- Use viewport units (vw, vh) for scaling
- Test on actual TV or large monitor if possible
- Document recommended display settings

**Dependencies:** Task 8.6, Task 12.3

---

## Phase 13: Testing and Property Validation

### Task 13.1: Write Property-Based Tests for Formatting

**Property:** Property 1, 2 (Blind and Time Formatting)  
**Description:** Create property-based tests using fast-check for formatting functions.

**Acceptance Criteria:**

- Create `src/__tests__/properties.test.ts`
- Test Property 1 (Blind Formatting):
  - Generate arbitrary positive integers
  - Verify formatBlind produces correct k-notation
  - Verify values ≥1000 have 'k' suffix
  - Verify values <1000 are unchanged
  - Run 100+ iterations
- Test Property 2 (Time Formatting):
  - Generate arbitrary non-negative milliseconds
  - Verify formatTime produces valid mm:ss format
  - Verify zero-padding
  - Run 100+ iterations
- Tag tests: `**Feature: mtt-clock, Property 1: Blind Formatting Correctness**`

**Dependencies:** Task 1.2, Task 3.1, Task 3.2

---

### Task 13.2: Write Property-Based Tests for Timer Logic

**Property:** Property 3, 4, 5 (Timer Calculation, Pause/Resume, Level Advancement)  
**Description:** Create property-based tests for timer calculations and state transitions.

**Acceptance Criteria:**

- Test Property 3 (Timer Calculation Determinism):
  - Generate arbitrary timestamps and durations
  - Verify calculateTimeRemaining is deterministic
  - Verify idempotence (same inputs → same output)
  - Run 100+ iterations
- Test Property 4 (Pause/Resume Invariant):
  - Generate arbitrary tournament states
  - Pause then immediately resume
  - Verify time remaining unchanged (within 1ms)
  - Run 100+ iterations
- Test Property 5 (Level Advancement State Reset):
  - Generate arbitrary states and advance level
  - Verify levelStartedAt reset and accumulatedPauseMs = 0
  - Run 100+ iterations
- Tag tests appropriately

**Dependencies:** Task 1.2, Task 3.3, Task 5.1

---

### Task 13.3: Write Property-Based Tests for State Management

**Property:** Property 6, 8, 9, 13 (Entrants, Bounds, Registration, Level Integrity)  
**Description:** Create property-based tests for state mutations.

**Acceptance Criteria:**

- Test Property 6 (Entrant History Completeness):
  - Generate arbitrary entrant updates
  - Verify history event created with correct delta
  - Run 100+ iterations
- Test Property 8 (Player Count Bounds):
  - Generate arbitrary state modifications
  - Verify playersRemaining always in [0, totalEntrances]
  - Run 100+ iterations
- Test Property 9 (Registration Close Immutability):
  - Generate states with registrationClosedAt set
  - Verify timestamp doesn't change without reset
  - Verify totalEntrances requires forceUnlock
  - Run 100+ iterations
- Test Property 13 (Level Array Integrity):
  - Generate arbitrary level CRUD operations
  - Verify consecutive indices after each operation
  - Run 100+ iterations
- Tag tests appropriately

**Dependencies:** Task 1.2, Task 5.2, Task 5.3

---

### Task 13.4: Write Property-Based Tests for Prizes and Serialization

**Property:** Property 7, 10, 11, 14, 15 (Avg Stack, Prize Guard, Payout, Persistence, Export/Import)  
**Description:** Create property-based tests for derived values, prizes, and serialization.

**Acceptance Criteria:**

- Test Property 7 (Average Stack Calculation):
  - Generate arbitrary valid states
  - Verify averageStack = Math.round((startingStack \* totalEntrances) / playersRemaining)
  - Run 100+ iterations
- Test Property 10 (Prize Enablement Guard):
  - Generate states with registrationClosedAt null
  - Verify prizesEnabled cannot be set to true
  - Run 100+ iterations
- Test Property 11 (Payout Total Calculation):
  - Generate arbitrary payout arrays
  - Verify totalPayout equals sum of (amount × places)
  - Run 100+ iterations
- Test Property 14 (State Persistence Round-Trip):
  - Generate arbitrary valid states
  - Serialize and deserialize
  - Verify deep equality
  - Run 100+ iterations
- Test Property 15 (Export/Import Round-Trip):
  - Generate arbitrary valid states
  - Export to JSON and import back
  - Verify deep equality
  - Test with invalid JSON
  - Run 100+ iterations
- Tag tests appropriately

**Dependencies:** Task 1.2, Task 3.4, Task 5.4, Task 6.2, Task 10.1, Task 10.2

---

## Phase 14: Integration Testing and Validation

### Task 14.1: Write End-to-End Tournament Flow Test

**Requirements:** All requirements (complete workflow)  
**Description:** Create integration test simulating full tournament lifecycle.

**Acceptance Criteria:**

- Test scenario:
  1. Load app with demo data
  2. Modify entrants and registration
  3. Start tournament
  4. Advance through levels
  5. Pause and resume
  6. Close registration
  7. Configure prizes
  8. Export state
  9. Reset and import state
- Verify state consistency at each step
- Verify persistence across "refresh" (reload state)
- Assert all acceptance criteria met

**Dependencies:** All previous tasks

---

### Task 14.2: Write Offline Functionality Test

**Requirements:** Requirement 10.4 (offline operation)  
**Description:** Verify app works without network connectivity.

**Acceptance Criteria:**

- Disable network in test environment
- Load app (should use cached resources)
- Verify all functionality works:
  - Timer updates
  - State changes
  - Persistence
- No network errors in console
- Document offline usage pattern

**Dependencies:** Task 12.1

---

### Task 14.3: Write Responsive Layout Tests

**Requirements:** Requirement 10 (responsive UI)  
**Description:** Verify layouts work on various screen sizes.

**Acceptance Criteria:**

- Test viewport sizes:
  - Mobile: 375x667 (iPhone)
  - Tablet: 768x1024 (iPad portrait)
  - Desktop: 1920x1080 (1080p)
- Verify all components render without overflow
- Verify typography scales appropriately
- Verify touch targets are adequate on mobile
- Use viewport testing library or manual verification

**Dependencies:** Task 12.1

---

## Phase 15: Documentation and Deployment Preparation

### Task 15.1: Write User Documentation

**Requirements:** All requirements (usage documentation)  
**Description:** Create README with user guide and feature documentation.

**Acceptance Criteria:**

- Create or update `README.md` with:
  - Project overview and purpose
  - Feature list covering all 11 requirements
  - Quick start guide
  - User guide with screenshots/sections:
    - Display View usage
    - Admin View sections (controls, entrants, levels, prizes)
    - Import/Export workflow
  - Technical architecture overview
  - Browser compatibility notes
  - Offline usage instructions
- Clear, concise writing
- Include links to demo or deployed version if available

**Dependencies:** All previous tasks

---

### Task 15.2: Write Developer Documentation

**Requirements:** All requirements (technical documentation)  
**Description:** Create developer guide for future maintenance and contributions.

**Acceptance Criteria:**

- Create `DEVELOPMENT.md` or add to README with:
  - Architecture overview (from design doc)
  - Project structure and file organization
  - State management explanation
  - Adding new features guide
  - Running tests guide
  - Building and deployment instructions
  - Property-based testing explanation
- Code comments for complex logic
- JSDoc for public APIs

**Dependencies:** All previous tasks

---

### Task 15.3: Create Build Configuration

**Requirements:** Deployment foundation  
**Description:** Configure production build with optimizations.

**Acceptance Criteria:**

- Configure build tool (Vite/Webpack) for production
- Enable minification and tree-shaking
- Configure PWA manifest for offline support (optional)
- Set up build scripts in package.json
- Verify build output is optimized (<500KB bundle)
- Test production build locally

**Dependencies:** Task 1.1

---

### Task 15.4: Create Deployment Documentation

**Requirements:** Deployment guide  
**Description:** Document deployment options for static hosting.

**Acceptance Criteria:**

- Document deployment to:
  - GitHub Pages
  - Netlify
  - Vercel
  - Local file system (for offline use)
- Include step-by-step instructions
- Document environment configuration if any
- Test deployment to at least one platform

**Dependencies:** Task 15.3

---

## Phase 16: Polish and Final Validation

### Task 16.1: Performance Optimization

**Requirements:** Requirement 10 (responsive UI)  
**Description:** Optimize rendering performance for smooth timer updates.

**Acceptance Criteria:**

- Profile component render times
- Optimize re-renders with React.memo where appropriate
- Ensure timer updates (100ms interval) don't cause jank
- Verify smooth animations/transitions
- Test on lower-end devices if possible
- Document performance characteristics

**Dependencies:** Task 12.1

---

### Task 16.2: Accessibility Audit

**Requirements:** Requirement 10 (UI quality)  
**Description:** Ensure basic accessibility standards are met.

**Acceptance Criteria:**

- Run accessibility linter (eslint-plugin-jsx-a11y)
- Verify keyboard navigation works for all controls
- Add ARIA labels where appropriate
- Ensure sufficient color contrast
- Test with screen reader (basic compatibility)
- Fix critical accessibility issues

**Dependencies:** Task 12.1

---

### Task 16.3: Cross-Browser Testing

**Requirements:** Requirement 10.4 (browser compatibility)  
**Description:** Test application in multiple browsers.

**Acceptance Criteria:**

- Test in browsers:
  - Chrome/Edge (Chromium)
  - Firefox
  - Safari (if available)
- Verify IndexedDB and localStorage work
- Verify timer accuracy
- Document any browser-specific issues
- Fix critical compatibility issues

**Dependencies:** Task 12.1

---

### Task 16.4: Final Requirements Validation

**Requirements:** All requirements (complete validation)  
**Description:** Comprehensive validation of all 11 requirements.

**Acceptance Criteria:**

- Create validation checklist from requirements.md
- Test each acceptance criterion from requirements:
  - Requirement 1: All display elements (6 criteria)
  - Requirement 2: Timer calculation (5 criteria)
  - Requirement 3: Entrants tracking (5 criteria)
  - Requirement 4: Registration management (4 criteria)
  - Requirement 5: Prize management (5 criteria)
  - Requirement 6: Level editor (5 criteria)
  - Requirement 7: Tournament controls (6 criteria)
  - Requirement 8: Persistence (5 criteria)
  - Requirement 9: Demo data (4 criteria)
  - Requirement 10: UI/UX (4 criteria)
  - Requirement 11: Serialization (3 criteria)
- Document any gaps or deviations
- Fix critical issues
- Sign off on requirements completion

**Dependencies:** All previous tasks

---

## Summary

This task list provides a comprehensive implementation plan for the MTT Clock application, covering all 11 requirements with 62 detailed tasks organized into 16 logical phases:

1. **Phase 1-2:** Project setup, types, and initial state (4 tasks)
2. **Phase 3-4:** Utility functions and validation (6 tasks)
3. **Phase 5:** State management and actions (5 tasks)
4. **Phase 6:** Custom React hooks (4 tasks)
5. **Phase 7-8:** Display view components (8 tasks)
6. **Phase 9:** Admin view components (5 tasks)
7. **Phase 10:** Import/export functionality (4 tasks)
8. **Phase 11:** Persistence integration (3 tasks)
9. **Phase 12:** Main app assembly (4 tasks)
10. **Phase 13:** Property-based testing (4 tasks)
11. **Phase 14:** Integration testing (3 tasks)
12. **Phase 15:** Documentation (4 tasks)
13. **Phase 16:** Polish and validation (4 tasks)

Each task includes:

- Requirement mapping
- Property references (where applicable)
- Clear acceptance criteria
- Dependencies

The implementation follows the architecture outlined in the design document and ensures all 15 correctness properties are validated through property-based tests using fast-check.
