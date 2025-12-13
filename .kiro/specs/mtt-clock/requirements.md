# Requirements Document

## Introduction

MTT Clock is a client-side only web application for managing poker multi-table tournament (MTT) clocks and basic tournament state tracking. The app runs entirely in the browser with no backend, server APIs, or external database. All state is persisted locally using IndexedDB (with localStorage fallback), ensuring the app survives refresh, tab close, and browser restart. The timer uses timestamp-based calculation to prevent drift.

## Glossary

- **MTT**: Multi-Table Tournament - a poker tournament format where players compete across multiple tables
- **Blind**: Forced bet amounts (small blind and big blind) that increase as the tournament progresses
- **Ante**: Additional forced bet from all players at the table, typically introduced in later levels
- **Level**: A time period during which blinds remain constant
- **Break**: A pause in play between levels where no hands are dealt
- **ITM**: In The Money - players who finish high enough to receive prize payouts
- **Starting Stack**: The number of chips each player begins with
- **Average Stack**: Total chips in play divided by remaining players
- **Registration**: The period during which new players can enter the tournament

## Requirements

### Requirement 1: Tournament Timer Display

**User Story:** As a tournament organizer, I want the current level and blinds to be impossible to miss from across a room, so that all players can easily see the game state.

#### Acceptance Criteria

1. WHEN the Display View renders THEN the MTT Clock SHALL show the current level number in large typography visible from 20+ feet
2. WHEN the Display View renders THEN the MTT Clock SHALL show current blinds (small/big) formatted with k-notation (e.g., 1000 → 1k) in large typography
3. WHEN the current level has an ante greater than zero THEN the MTT Clock SHALL display the ante value alongside the blinds
4. WHEN the Display View renders THEN the MTT Clock SHALL show a countdown timer in mm:ss format in very large typography
5. WHEN the next level is not a break THEN the MTT Clock SHALL display the next level's blinds clearly below the current blinds
6. WHEN the current level is a break THEN the MTT Clock SHALL display the break label instead of blinds

### Requirement 2: Timestamp-Based Timer Calculation

**User Story:** As a tournament organizer, I want the timer to never drift when paused or refreshed, so that the tournament timing remains accurate throughout the event.

#### Acceptance Criteria

1. WHEN calculating time remaining THEN the MTT Clock SHALL compute it as: level_duration - (now - level_started_at - accumulated_pause_ms)
2. WHEN the tournament is paused THEN the MTT Clock SHALL record the pause timestamp and stop incrementing elapsed time
3. WHEN the tournament is resumed THEN the MTT Clock SHALL add the pause duration to accumulated_pause_ms
4. WHEN the browser is refreshed THEN the MTT Clock SHALL recompute remaining time from persisted timestamps
5. WHEN remaining time reaches zero THEN the MTT Clock SHALL advance to the next level, reset level_started_at, and clear accumulated_pause_ms

### Requirement 3: Entrants and Average Stack Tracking

**User Story:** As a tournament organizer, I want to track entrants and players remaining to compute average stack, so that players know the current chip dynamics.

#### Acceptance Criteria

1. WHEN entrants are modified THEN the MTT Clock SHALL record the change in a history log with timestamp, field name, delta, and optional note
2. WHEN the Display View renders THEN the MTT Clock SHALL show total entrants, players remaining, and computed average stack
3. WHEN computing average stack THEN the MTT Clock SHALL calculate: (starting_stack × total_entrances) / players_remaining, rounded to nearest integer
4. WHEN players_remaining is modified THEN the MTT Clock SHALL validate it is between 0 and total_entrances
5. WHEN total_entrances is modified after tournament start THEN the MTT Clock SHALL validate it is at least 1

### Requirement 4: Registration State Management

**User Story:** As a tournament organizer, I want to toggle registration open or closed, so that I can control when new players can enter.

#### Acceptance Criteria

1. WHEN registration is closed THEN the MTT Clock SHALL set registration_closed_at timestamp and lock total_entrances editing by default
2. WHEN an organizer attempts to edit total_entrances after registration closes THEN the MTT Clock SHALL require explicit confirmation with a note
3. WHEN the Display View renders THEN the MTT Clock SHALL show a status indicator for Registration Open or Registration Closed
4. WHEN registration is open THEN the MTT Clock SHALL allow quick buttons for +1 entrant and +5 entrants

### Requirement 5: Prize Pool Management

**User Story:** As a tournament organizer, I want to enter ITM prizes after registration closes and display payouts, so that players know the prize structure.

#### Acceptance Criteria

1. WHEN registration is open THEN the MTT Clock SHALL prevent enabling the prizes editor
2. WHEN prizes are enabled THEN the MTT Clock SHALL allow entering ITM places count and payout rows with place ranges
3. WHEN payout rows are configured THEN the MTT Clock SHALL support ranges (e.g., 1-1, 2-2, 3-6) with amount per range
4. WHEN payouts are displayed THEN the MTT Clock SHALL show computed total payout
5. WHEN total payout seems inconsistent relative to entrants THEN the MTT Clock SHALL display a warning

### Requirement 6: Level Structure Editor

**User Story:** As a tournament organizer, I want to edit the blind structure, so that I can customize the tournament progression.

#### Acceptance Criteria

1. WHEN editing levels THEN the MTT Clock SHALL allow adding, deleting, and reordering level entries
2. WHEN editing a level THEN the MTT Clock SHALL allow modifying blinds, ante, duration, break flag, and label
3. WHEN blinds are configured THEN the MTT Clock SHALL validate that blinds increase across non-break levels
4. WHEN blinds validation fails THEN the MTT Clock SHALL allow override with explicit confirmation
5. WHEN a level is marked as break THEN the MTT Clock SHALL require a duration and optional label

### Requirement 7: Tournament Control Actions

**User Story:** As a tournament organizer, I want to control tournament flow with start, pause, resume, and level navigation, so that I can manage the event.

#### Acceptance Criteria

1. WHEN the organizer clicks Start THEN the MTT Clock SHALL set status to running and record level_started_at
2. WHEN the organizer clicks Pause THEN the MTT Clock SHALL set is_paused to true and record paused_at timestamp
3. WHEN the organizer clicks Resume THEN the MTT Clock SHALL set is_paused to false and update accumulated_pause_ms
4. WHEN the organizer clicks Next Level THEN the MTT Clock SHALL advance current_level_index and reset level timing
5. WHEN the organizer clicks Previous Level THEN the MTT Clock SHALL decrement current_level_index and reset level timing
6. WHEN the organizer selects Jump to Level X THEN the MTT Clock SHALL require confirmation before changing level

### Requirement 8: Local Persistence

**User Story:** As a tournament organizer, I want the app to survive refresh, tab close, and browser restart, so that I never lose tournament state.

#### Acceptance Criteria

1. WHEN any meaningful state change occurs THEN the MTT Clock SHALL persist the entire TournamentState object
2. WHEN persisting state THEN the MTT Clock SHALL use IndexedDB if available, with localStorage as fallback
3. WHEN loading persisted state THEN the MTT Clock SHALL include version checking to handle schema migrations
4. WHEN the organizer clicks Reset Tournament THEN the MTT Clock SHALL clear local state after confirmation dialog
5. WHEN the app loads with no persisted state THEN the MTT Clock SHALL initialize with demo tournament data

### Requirement 9: Demo Data Initialization

**User Story:** As a new user, I want to see a demo tournament on first load, so that I can understand how the app works.

#### Acceptance Criteria

1. WHEN the app loads for the first time THEN the MTT Clock SHALL create a demo tournament named "WSOHP MTT"
2. WHEN initializing demo data THEN the MTT Clock SHALL set starting_stack to 20000 and level_duration to 20 minutes
3. WHEN initializing demo levels THEN the MTT Clock SHALL create levels: 100/200, 200/400, 300/600, 400/800, Break 10min, 500/1000/1000, 600/1200/1200, 800/1600/1600, 1000/2000/2000
4. WHEN initializing demo entrants THEN the MTT Clock SHALL set total_entrances and players_remaining to 100

### Requirement 10: Responsive Dark Mode UI

**User Story:** As a tournament organizer, I want the app to render cleanly on iPad and 1080p TV with dark mode, so that it's readable in various venue lighting.

#### Acceptance Criteria

1. WHEN the app renders THEN the MTT Clock SHALL use dark mode styling by default
2. WHEN the app renders on different devices THEN the MTT Clock SHALL use responsive layout with large typography
3. WHEN displaying on a TV or projector THEN the MTT Clock SHALL render cleanly at 1080p resolution
4. WHEN the app is used offline THEN the MTT Clock SHALL function without network connectivity

### Requirement 11: State Serialization

**User Story:** As a tournament organizer, I want to export and import tournament state as JSON, so that I can backup or transfer tournaments.

#### Acceptance Criteria

1. WHEN the organizer clicks Export THEN the MTT Clock SHALL download the complete TournamentState as a JSON file
2. WHEN the organizer imports a JSON file THEN the MTT Clock SHALL validate and load the tournament state
3. WHEN importing invalid JSON THEN the MTT Clock SHALL display an error and preserve current state
