import { createInitialState, markDifferenceFound, switchScene, getSceneData } from './state.js';
import { getAllSceneIds } from './scenes.js';
import { CONFIG } from './config.js';

export function applyShot(state, shotId) {
  switch (shotId) {
    case '1-harbour':
      return setupHarbourShot(state);
    case '2-market':
      return setupMarketShot(state);
    case '3-cabin':
      return setupCabinShot(state);
    case '4-win':
      return setupWinShot(state);
    default:
      return false;
  }
}

function setupHarbourShot(state) {
  resetForShot(state);
  switchScene(state, 'harbour');
  state.timer = 45000;
  state.timerRunning = false;
  state.pausedTime = 45000;

  markDifferenceFound(state, 0);
  markDifferenceFound(state, 2);
  markDifferenceFound(state, 5);

  state.magnifier.active = false;
  state.crosshair.active = false;
  return true;
}

function setupMarketShot(state) {
  resetForShot(state);
  switchScene(state, 'market');
  state.timer = 78000;
  state.timerRunning = false;
  state.pausedTime = 78000;

  markDifferenceFound(state, 1);
  markDifferenceFound(state, 4);

  const diffs = getSceneData('market').differences;
  state.magnifier.active = true;
  state.magnifier.panel = 'left';
  state.magnifier.x = CONFIG.panel.left.x + diffs[3].cx;
  state.magnifier.y = CONFIG.panel.left.y + diffs[3].cy;
  state.crosshair.active = false;
  return true;
}

function setupCabinShot(state) {
  resetForShot(state);
  switchScene(state, 'cabin');
  state.timer = 112000;
  state.timerRunning = false;
  state.pausedTime = 112000;

  markDifferenceFound(state, 0);
  markDifferenceFound(state, 1);
  markDifferenceFound(state, 2);
  markDifferenceFound(state, 3);
  markDifferenceFound(state, 5);

  state.magnifier.active = false;
  state.crosshair.active = false;
  return true;
}

function setupWinShot(state) {
  resetForShot(state);
  getAllSceneIds().forEach(id => {
    switchScene(state, id);
    const sceneData = getSceneData(id);
    sceneData.differences.forEach((_, i) => markDifferenceFound(state, i));
    state.sceneStates[id].complete = true;
    state.sceneStates[id].completeTime = state.timer;
  });
  state.currentScene = 'greenhouse';
  state.timer = 245000;
  state.timerRunning = false;
  state.pausedTime = 245000;
  state.winOverlay.visible = true;
  state.winOverlay.startTime = performance.now();
  state.magnifier.active = false;
  state.crosshair.active = false;
  return true;
}

function resetForShot(state) {
  getAllSceneIds().forEach(id => {
    state.sceneStates[id].found.clear();
    state.sceneStates[id].strikes = 0;
    state.sceneStates[id].hintsUsed = 0;
    state.sceneStates[id].complete = false;
    state.sceneStates[id].completeTime = 0;
  });
  state.markers = [];
  state.hintPulse.active = false;
  state.xRipple.active = false;
  state.sceneCompleteBanner.visible = false;
}