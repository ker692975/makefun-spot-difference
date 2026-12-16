import { CONFIG, sceneIndex } from './config.js';
import { getScene, getAllSceneIds } from './scenes.js';

export function createInitialState() {
  const sceneIds = getAllSceneIds();
  const sceneStates = {};
  sceneIds.forEach(id => {
    sceneStates[id] = {
      found: new Set(),
      strikes: 0,
      hintsUsed: 0,
      complete: false,
      completeTime: 0,
    };
  });

  return {
    currentScene: sceneIds[0],
    sceneStates,
    timer: 0,
    timerRunning: false,
    startTime: 0,
    pausedTime: 0,
    crosshair: { x: 0, y: 0, active: false },
    magnifier: { active: false, x: 0, y: 0, panel: null },
    hintPulse: { active: false, index: -1, startTime: 0, target: null },
    xRipple: { active: false, x: 0, y: 0, startTime: 0, panel: null },
    markers: [],
    muted: false,
    audioContext: null,
    winOverlay: { visible: false, startTime: 0 },
    sceneCompleteBanner: { visible: false, sceneId: null, startTime: 0 },
  };
}

export function getCurrentSceneState(state) {
  return state.sceneStates[state.currentScene];
}

export function getSceneData(sceneId) {
  return getScene(sceneId);
}

export function getDifferences(sceneId) {
  const scene = getScene(sceneId);
  return scene ? scene.differences : [];
}

export function isDifferenceFound(state, sceneId, diffIndex) {
  const sceneState = state.sceneStates[sceneId];
  return sceneState.found.has(diffIndex);
}

export function findDifferenceAt(state, sceneId, x, y, panel) {
  const differences = getDifferences(sceneId);
  for (let i = 0; i < differences.length; i++) {
    if (isDifferenceFound(state, sceneId, i)) continue;
    const diff = differences[i];
    const dx = x - diff.cx;
    const dy = y - diff.cy;
    if (dx * dx + dy * dy <= diff.r * diff.r) {
      return i;
    }
  }
  return -1;
}

export function markDifferenceFound(state, diffIndex) {
  const sceneState = getCurrentSceneState(state);
  sceneState.found.add(diffIndex);
  state.markers.push({
    diffIndex,
    startTime: performance.now(),
    sceneId: state.currentScene,
  });
  checkSceneComplete(state);
}

export function checkSceneComplete(state) {
  const sceneState = getCurrentSceneState(state);
  const differences = getDifferences(state.currentScene);
  if (sceneState.found.size >= differences.length && !sceneState.complete) {
    sceneState.complete = true;
    sceneState.completeTime = state.timer;
    state.sceneCompleteBanner = {
      visible: true,
      sceneId: state.currentScene,
      startTime: performance.now(),
    };
    checkWin(state);
  }
}

export function checkWin(state) {
  const allComplete = getAllSceneIds().every(id => state.sceneStates[id].complete);
  if (allComplete && !state.winOverlay.visible) {
    state.winOverlay.visible = true;
    state.winOverlay.startTime = performance.now();
    state.timerRunning = false;
  }
}

export function addStrike(state) {
  const sceneState = getCurrentSceneState(state);
  sceneState.strikes++;
  if (sceneState.strikes % CONFIG.timing.maxStrikesPerScene === 0) {
    state.timer += CONFIG.timing.strikePenalty;
  }
}

export function useHint(state) {
  const sceneState = getCurrentSceneState(state);
  if (sceneState.hintsUsed >= CONFIG.timing.maxHintsPerScene) return null;

  const differences = getDifferences(state.currentScene);
  const unfound = differences
    .map((d, i) => ({ diff: d, index: i }))
    .filter(({ index }) => !sceneState.found.has(index));

  if (unfound.length === 0) return null;

  const hint = unfound[Math.floor(Math.random() * unfound.length)];
  sceneState.hintsUsed++;
  state.hintPulse = {
    active: true,
    index: hint.index,
    startTime: performance.now(),
    target: hint.diff,
  };
  return hint;
}

export function updateTimer(state) {
  if (!state.timerRunning) return;
  const now = performance.now();
  state.timer = state.pausedTime + (now - state.startTime);
}

export function startTimer(state) {
  if (state.timerRunning) return;
  state.timerRunning = true;
  state.startTime = performance.now();
}

export function pauseTimer(state) {
  if (!state.timerRunning) return;
  state.timerRunning = false;
  state.pausedTime = state.timer;
}

export function resetTimer(state) {
  state.timer = 0;
  state.timerRunning = false;
  state.startTime = 0;
  state.pausedTime = 0;
}

export function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function getProgressText(state) {
  const sceneState = getCurrentSceneState(state);
  const differences = getDifferences(state.currentScene);
  const found = sceneState.found.size;
  const total = differences.length;
  const remaining = total - found;
  return `Found ${found} / ${total} · ${remaining} remaining`;
}

export function getStrikesText(state) {
  const sceneState = getCurrentSceneState(state);
  const maxStrikes = CONFIG.timing.maxStrikesPerScene;
  const strikes = sceneState.strikes % maxStrikes;
  return `Strikes: ${strikes} / ${maxStrikes}`;
}

export function getHintsText(state) {
  const sceneState = getCurrentSceneState(state);
  const maxHints = CONFIG.timing.maxHintsPerScene;
  return `Hints: ${sceneState.hintsUsed} / ${maxHints}`;
}

export function switchScene(state, sceneId) {
  if (!getScene(sceneId)) return false;
  state.currentScene = sceneId;
  state.crosshair.active = false;
  state.magnifier.active = false;
  state.hintPulse.active = false;
  return true;
}

export function getSceneTabRects() {
  const { geometry } = CONFIG;
  const tabs = getAllSceneIds();
  const totalWidth = tabs.length * geometry.sceneTabWidth + (tabs.length - 1) * geometry.sceneTabGap;
  const startX = (CONFIG.canvas.width - totalWidth) / 2;
  const y = CONFIG.geometry.hudTop + 40;

  return tabs.map((id, i) => ({
    id,
    x: startX + i * (geometry.sceneTabWidth + geometry.sceneTabGap),
    y,
    w: geometry.sceneTabWidth,
    h: geometry.sceneTabHeight,
  }));
}

export function getButtonRects() {
  const { geometry, panel } = CONFIG;
  const x = panel.right.x + panel.right.w - geometry.buttonWidth * 3 - geometry.buttonGap * 2;
  const y = geometry.hudTop;
  const buttons = [
    { id: 'hint', x, y, w: geometry.buttonWidth, h: geometry.buttonHeight },
    { id: 'loupe', x: x + geometry.buttonWidth + geometry.buttonGap, y, w: geometry.buttonWidth, h: geometry.buttonHeight },
    { id: 'mute', x: x + 2 * (geometry.buttonWidth + geometry.buttonGap), y, w: geometry.buttonWidth, h: geometry.buttonHeight },
  ];
  return buttons;
}

export function getTotalStats(state) {
  let totalStrikes = 0;
  let totalHints = 0;
  getAllSceneIds().forEach(id => {
    const ss = state.sceneStates[id];
    totalStrikes += ss.strikes;
    totalHints += ss.hintsUsed;
  });
  return { totalStrikes, totalHints, totalTime: state.timer };
}

export function resetScene(state, sceneId) {
  const sceneState = state.sceneStates[sceneId];
  sceneState.found.clear();
  sceneState.strikes = 0;
  sceneState.hintsUsed = 0;
  sceneState.complete = false;
  sceneState.completeTime = 0;
  state.markers = state.markers.filter(m => m.sceneId !== sceneId);
}

export function resetAll(state) {
  getAllSceneIds().forEach(id => resetScene(state, id));
  state.currentScene = getAllSceneIds()[0];
  resetTimer(state);
  state.winOverlay.visible = false;
  state.sceneCompleteBanner.visible = false;
  state.crosshair.active = false;
  state.magnifier.active = false;
  state.hintPulse.active = false;
  state.xRipple.active = false;
}