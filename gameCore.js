export const PLAYER_SIZE = {
  w: 30,
  h: 42,
};

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createLevelState(level) {
  return {
    hasKey: false,
    collectedKeys: new Set(),
    activeTargets: new Set(level.startActiveTargets || []),
    usedSwitches: new Set(),
  };
}

export function copyLevelState(state) {
  return {
    hasKey: state.hasKey,
    collectedKeys: new Set(state.collectedKeys),
    activeTargets: new Set(state.activeTargets),
    usedSwitches: new Set(state.usedSwitches),
  };
}

export function resolvePlayerAgainstPlatform(player, platform, previous) {
  if (!overlaps(player, platform)) {
    return player;
  }

  const next = { ...player };
  const previousBottom = previous.previousY + player.h;
  const previousTop = previous.previousY;
  const previousRight = (previous.previousX ?? player.x) + player.w;
  const previousLeft = previous.previousX ?? player.x;

  if (previousBottom <= platform.y && player.vy >= 0) {
    next.y = platform.y - player.h;
    next.vy = 0;
    next.onGround = true;
    return next;
  }

  if (previousTop >= platform.y + platform.h && player.vy < 0) {
    next.y = platform.y + platform.h;
    next.vy = 0;
    return next;
  }

  if (previousRight <= platform.x && player.vx > 0) {
    next.x = platform.x - player.w;
    next.vx = 0;
    return next;
  }

  if (previousLeft >= platform.x + platform.w && player.vx < 0) {
    next.x = platform.x + platform.w;
    next.vx = 0;
    return next;
  }

  return next;
}

export function updateCollectibles(level, state, player) {
  const next = copyLevelState(state);

  for (const key of level.keys || []) {
    if (!next.collectedKeys.has(key.id) && overlaps(player, key)) {
      next.collectedKeys.add(key.id);
      next.hasKey = true;
    }
  }

  return next;
}

export function activateSwitches(level, state, player) {
  const next = copyLevelState(state);

  for (const switchItem of level.switches || []) {
    if (!next.usedSwitches.has(switchItem.id) && overlaps(player, switchItem)) {
      next.usedSwitches.add(switchItem.id);
      if (switchItem.target) {
        next.activeTargets.add(switchItem.target);
      }
    }
  }

  return next;
}

export function checkExit(door, state, player) {
  return Boolean(state.hasKey && overlaps(player, door));
}

export function checkHazards(hazards, player, levelHeight) {
  if (player.y > levelHeight) {
    return true;
  }

  return hazards.some((hazard) => overlaps(player, hazard));
}
