# Canvas Platform Puzzle Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a three-level beginner-friendly Canvas platform puzzle game in plain JavaScript.

**Architecture:** Keep the browser app dependency-free and split behavior into pure logic helpers plus a small Canvas runtime. Unit tests cover collision and rule helpers; manual browser verification covers rendering and controls.

**Tech Stack:** HTML, CSS, JavaScript ES modules, Canvas API, Node built-in test runner.

---

## File Structure

- `package.json`: minimal project metadata and `npm test` script.
- `.gitignore`: ignore `.superpowers/` and local dependency folders.
- `index.html`: game shell, canvas, HUD, buttons, and module script.
- `style.css`: responsive page layout and game presentation.
- `gameCore.js`: pure functions and constants that can be unit-tested in Node.
- `game.test.js`: Node tests for core game rules.
- `game.js`: browser-only Canvas loop, controls, drawing, and level progression.

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `index.html`
- Create: `style.css`

- [ ] **Step 1: Create minimal project shell**

Create ES module package metadata, ignored local files, the canvas page, and responsive styling.

- [ ] **Step 2: Verify shell files exist**

Run: `Get-ChildItem package.json,index.html,style.css,.gitignore`

Expected: all four files are listed.

## Task 2: Core Rule Tests

**Files:**
- Create: `game.test.js`
- Create: `gameCore.js`

- [ ] **Step 1: Write failing tests**

Write tests that import these intended exports from `gameCore.js`:

```js
import {
  createLevelState,
  overlaps,
  resolvePlayerAgainstPlatform,
  updateCollectibles,
  checkExit,
  checkHazards,
  activateSwitches,
} from './gameCore.js';
```

Cover overlap, collision landing, key collection, locked exit, unlocked exit, hazard reset, and switch activation.

- [ ] **Step 2: Run tests to verify red**

Run: `npm test`

Expected: FAIL because `gameCore.js` exports are not implemented yet.

## Task 3: Core Rule Implementation

**Files:**
- Modify: `gameCore.js`

- [ ] **Step 1: Implement pure helpers**

Implement rectangle collision, level state creation, platform collision resolution, key collection, exit checking, hazard checking, and switch activation.

- [ ] **Step 2: Run tests to verify green**

Run: `npm test`

Expected: PASS with all tests passing.

## Task 4: Canvas Runtime

**Files:**
- Create: `game.js`
- Modify: `index.html`

- [ ] **Step 1: Build browser loop**

Implement level data, keyboard input, player physics, moving platforms, puzzle platform activation, restart, level advance, win state, and Canvas drawing.

- [ ] **Step 2: Run tests again**

Run: `npm test`

Expected: PASS.

## Task 5: Browser Verification

**Files:**
- No required file changes unless browser verification reveals an issue.

- [ ] **Step 1: Start local server**

Run: `python -m http.server 8000`

Expected: local server serves the project.

- [ ] **Step 2: Verify in browser**

Open `http://localhost:8000`, confirm the canvas is nonblank, HUD renders, controls work, restart works, and the layout fits desktop and narrow viewports.

- [ ] **Step 3: Final verification**

Run: `npm test`

Expected: PASS.
