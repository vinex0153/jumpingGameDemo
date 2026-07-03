# Canvas Platform Puzzle Game Design

## Goal

Build a beginner-friendly JavaScript platform puzzle game inspired by classic side-scrolling jump games, without copying a specific franchise. The project should be playable as a small game and readable as an intro-level game development example.

## Recommended Approach

Use plain HTML, CSS, and JavaScript with Canvas.

The implementation will keep dependencies at zero and organize `game.js` into clear teaching sections:

- constants and canvas setup
- level data
- input handling
- collision helpers
- player physics
- level updates
- drawing
- game loop

This exposes the essential game-making ideas: a main loop, gravity, jump velocity, collision resolution, object state, level data, and rendering.

## Gameplay

The game has three short platform puzzle levels.

Controls:

- Arrow keys or `A` / `D`: move left and right
- Space, Arrow Up, or `W`: jump
- `R`: restart current level

Rules:

- The player must collect a key before entering the exit door.
- Touching spikes or falling below the level restarts the current level.
- Switches toggle puzzle state, such as enabling platforms.
- Moving platforms require simple timing.
- Finishing a level advances to the next level.
- Finishing level 3 shows a win screen with a restart option.

## Level Design

Level 1 teaches movement, jumping, key collection, and opening the door.

Level 2 introduces a switch that activates a missing platform route.

Level 3 combines moving platforms, spikes, a key, and the exit door.

Each level should fit inside a single Canvas viewport or a lightly scrolling horizontal scene. For an intro project, prefer readable level data over a complex camera system.

## Visual Direction

The visual theme is a bright "greenhouse tower" platformer:

- coral player
- moss and leaf-green platforms
- violet switches and puzzle blocks
- deep blue doors
- warm gold keys and collectibles
- clear red-orange spikes

The style should be simple geometric shapes with a few small details, so learners can understand how every piece is drawn in Canvas.

## Files

Create:

- `index.html`: page structure, canvas, HUD, controls, restart button
- `style.css`: polished but simple responsive layout
- `game.js`: game logic and rendering
- `game.test.js`: unit tests for pure logic helpers
- `package.json`: minimal Node test script

## Architecture

Use pure helper functions where possible:

- rectangle overlap detection
- player/platform collision resolution
- level reset state creation
- key and switch collection state updates

The interactive browser game uses `requestAnimationFrame`. Tests cover logic that can run outside the browser.

## Testing

Use Node's built-in test runner.

Test targets:

- rectangle overlap works for touching, overlapping, and separated rectangles
- collecting a key updates level state
- a locked door cannot finish the level
- an unlocked door can finish the level
- touching a hazard requests a level reset
- activating a switch changes puzzle state

Visual/manual verification:

- Open the page in a browser
- Confirm the game starts on level 1
- Confirm movement, jump, key, door, switch, hazards, moving platforms, restart, and win screen work
- Confirm layout fits desktop and narrow browser widths

## Out of Scope

- Phaser or another game framework
- sprite sheets or asset loading
- sound effects
- enemies
- level editor
- advanced camera system

These are good follow-up lessons after the base game is working.
