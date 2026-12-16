import { CONFIG } from './config.js';
import { SCENES } from './scenes.js';
import { PAINT_HELPERS } from './paint.js';
import {
  createInitialState,
  getCurrentSceneState,
  getSceneData,
  findDifferenceAt,
  markDifferenceFound,
  addStrike,
  useHint,
  updateTimer,
  startTimer,
  formatTime,
  getProgressText,
  getStrikesText,
  getHintsText,
  switchScene,
  getSceneTabRects,
  getButtonRects,
  getTotalStats,
  resetAll,
} from './state.js';
import { setupInput, getCrosshairSceneCoords, getMirroredCrosshair } from './input.js';
import { playChime, playThud, playHintChime, playSceneComplete, playWinFanfare, toggleMute } from './sound.js';
import { applyShot } from './shots.js';

const state = createInitialState();
let lastFrameTime = 0;
let animationId = null;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.canvas.width;
canvas.height = CONFIG.canvas.height;

const urlParams = new URLSearchParams(window.location.search);
const shotParam = urlParams.get('shot');
if (shotParam) {
  applyShot(state, shotParam);
}

function boot() {
  setupInput(canvas, state, {
    guess: handleGuess,
    guessFromCrosshair: handleGuessFromCrosshair,
    buttonClick: handleButtonClick,
    switchScene: handleSwitchScene,
    useHint: handleUseHint,
    toggleMagnifier: handleToggleMagnifier,
    pauseTimer: () => { state.timerRunning = false; },
  });

  startTimer(state);
  lastFrameTime = performance.now();
  animationId = requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  const dt = now - lastFrameTime;
  lastFrameTime = now;

  updateTimer(state);
  updateAnimations(now);

  render();

  animationId = requestAnimationFrame(gameLoop);
}

function updateAnimations(now) {
  state.markers = state.markers.filter(m => now - m.startTime < CONFIG.timing.markerPulseDuration * 3);

  if (state.hintPulse.active && now - state.hintPulse.startTime > CONFIG.timing.hintPulseDuration) {
    state.hintPulse.active = false;
  }

  if (state.xRipple.active && now - state.xRipple.startTime > CONFIG.timing.xRippleDuration) {
    state.xRipple.active = false;
  }

  if (state.sceneCompleteBanner.visible && now - state.sceneCompleteBanner.startTime > CONFIG.timing.sceneCompleteDuration) {
    state.sceneCompleteBanner.visible = false;
  }
}

function render() {
  ctx.fillStyle = CONFIG.colors.bg;
  ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

  drawTitleBar();
  drawSceneTabs();
  drawHUD();
  drawPanels();
  drawMarkers();
  drawCrosshair();
  drawMagnifier();
  drawHintPulse();
  drawXRipple();
  drawSceneCompleteBanner();
  drawWinOverlay();
}

function drawTitleBar() {
  const sceneData = getSceneData(state.currentScene);
  ctx.fillStyle = CONFIG.colors.title;
  ctx.font = CONFIG.geometry.titleFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('Twin Lanterns — Spot the Difference', CONFIG.canvas.width / 2, 8);

  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(sceneData.name, CONFIG.canvas.width / 2, 40);

  const sceneState = getCurrentSceneState(state);
  ctx.fillStyle = CONFIG.colors.strike;
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(getStrikesText(state), CONFIG.canvas.width - 20, 8);

  ctx.fillStyle = CONFIG.colors.hintBtn;
  ctx.fillText(getHintsText(state), CONFIG.canvas.width - 20, 28);
}

function drawSceneTabs() {
  const tabs = getSceneTabRects();
  tabs.forEach(tab => {
    const sceneState = state.sceneStates[tab.id];
    const isActive = tab.id === state.currentScene;
    const isComplete = sceneState.complete;

    ctx.fillStyle = isActive ? CONFIG.colors.counter : (isComplete ? CONFIG.colors.sceneComplete : CONFIG.colors.panelBg);
    ctx.strokeStyle = isActive ? CONFIG.colors.counter : CONFIG.colors.panelStroke;
    ctx.lineWidth = isActive ? 3 : 2;

    ctx.beginPath();
    ctx.roundRect(tab.x, tab.y, tab.w, tab.h, CONFIG.geometry.sceneTabRadius);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActive ? CONFIG.colors.bg : CONFIG.colors.title;
    ctx.font = CONFIG.geometry.sceneTabFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sceneData = getSceneData(tab.id);
    ctx.fillText(sceneData.name, tab.x + tab.w / 2, tab.y + tab.h / 2);

    if (isComplete) {
      ctx.fillStyle = CONFIG.colors.sceneComplete;
      ctx.beginPath();
      ctx.arc(tab.x + tab.w - 16, tab.y + 10, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawHUD() {
  const { geometry } = CONFIG;
  const y = geometry.hudTop;

  ctx.fillStyle = CONFIG.colors.counter;
  ctx.font = geometry.counterFont;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(getProgressText(state), geometry.hudLeft, y);

  ctx.fillStyle = CONFIG.colors.timer;
  ctx.font = geometry.timerFont;
  ctx.fillText(formatTime(state.timer), geometry.hudLeft, y + 32);
}

function drawButtons() {
  const buttons = getButtonRects();
  const buttonData = [
    { id: 'hint', label: 'Hint (H)', color: CONFIG.colors.hintBtn, disabled: getCurrentSceneState(state).hintsUsed >= CONFIG.timing.maxHintsPerScene },
    { id: 'loupe', label: 'Loupe (M)', color: CONFIG.colors.loupeBtn, disabled: false },
    { id: 'mute', label: state.muted ? 'Unmute' : 'Mute', color: CONFIG.colors.muteBtn, disabled: false },
  ];

  buttons.forEach((btn, i) => {
    const data = buttonData[i];
    ctx.fillStyle = data.disabled ? '#444' : data.color;
    ctx.globalAlpha = data.disabled ? 0.5 : 1;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, CONFIG.geometry.buttonRadius);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = CONFIG.colors.panelStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = data.disabled ? '#888' : CONFIG.colors.bg;
    ctx.font = CONFIG.geometry.buttonFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
  });
}

function drawPanels() {
  const { panel } = CONFIG;
  const sceneData = getSceneData(state.currentScene);

  PAINT_HELPERS.drawPanelFrame(ctx, panel.left.x, panel.left.y, panel.left.w, panel.left.h);
  PAINT_HELPERS.drawPanelFrame(ctx, panel.right.x, panel.right.y, panel.right.w, panel.right.h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.left.x, panel.left.y, panel.left.w, panel.left.h);
  ctx.clip();
  sceneData.paint(ctx, 0, PAINT_HELPERS, { x: panel.left.x, y: panel.left.y });
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.right.x, panel.right.y, panel.right.w, panel.right.h);
  ctx.clip();
  sceneData.paint(ctx, 1, PAINT_HELPERS, { x: panel.right.x, y: panel.right.y });
  ctx.restore();

  drawButtons();
}

function drawMarkers() {
  const now = performance.now();
  const { panel } = CONFIG;

  state.markers.forEach(marker => {
    const progress = Math.min(1, (now - marker.startTime) / CONFIG.timing.markerPulseDuration);
    const sceneData = getSceneData(marker.sceneId);
    const diff = sceneData.differences[marker.diffIndex];
    if (!diff) return;

    const leftX = panel.left.x + diff.cx;
    const leftY = panel.left.y + diff.cy;
    const rightX = panel.right.x + diff.cx;
    const rightY = panel.right.y + diff.cy;

    PAINT_HELPERS.drawMarkerRing(ctx, leftX, leftY, progress);
    PAINT_HELPERS.drawMarkerRing(ctx, rightX, rightY, progress);
  });
}

function drawCrosshair() {
  if (!state.crosshair.active) return;

  PAINT_HELPERS.drawCrosshair(ctx, state.crosshair.x, state.crosshair.y);

  const mirrored = getMirroredCrosshair(state);
  if (mirrored) {
    PAINT_HELPERS.drawCrosshair(ctx, mirrored.x, mirrored.y);
  }
}

function drawMagnifier() {
  if (!state.magnifier.active || !state.magnifier.panel) return;
  const panel = CONFIG.panel[state.magnifier.panel];
  PAINT_HELPERS.drawMagnifier(ctx, state.magnifier.x, state.magnifier.y, canvas, panel);
}

function drawHintPulse() {
  if (!state.hintPulse.active || !state.hintPulse.target) return;
  const now = performance.now();
  const progress = (now - state.hintPulse.startTime) / CONFIG.timing.hintPulseDuration;
  if (progress > 1) return;

  const { panel } = CONFIG;
  const diff = state.hintPulse.target;
  const leftX = panel.left.x + diff.cx;
  const leftY = panel.left.y + diff.cy;
  const rightX = panel.right.x + diff.cx;
  const rightY = panel.right.y + diff.cy;

  PAINT_HELPERS.drawHintPulse(ctx, leftX, leftY, progress);
  PAINT_HELPERS.drawHintPulse(ctx, rightX, rightY, progress);
}

function drawXRipple() {
  if (!state.xRipple.active) return;
  const now = performance.now();
  const progress = (now - state.xRipple.startTime) / CONFIG.timing.xRippleDuration;
  if (progress > 1) return;

  PAINT_HELPERS.drawXRipple(ctx, state.xRipple.x, state.xRipple.y, progress);
}

function drawSceneCompleteBanner() {
  if (!state.sceneCompleteBanner.visible) return;
  const now = performance.now();
  const elapsed = now - state.sceneCompleteBanner.startTime;
  const progress = Math.min(1, elapsed / CONFIG.timing.sceneCompleteDuration);

  const y = CONFIG.canvas.height / 2 - 60 + (1 - progress) * 30;
  const alpha = progress < 0.2 ? progress * 5 : (progress > 0.8 ? (1 - progress) * 5 : 1);

  ctx.globalAlpha = alpha;
  ctx.fillStyle = CONFIG.colors.winOverlayBg;
  ctx.fillRect(100, y, CONFIG.canvas.width - 200, 120);

  ctx.fillStyle = CONFIG.colors.sceneComplete;
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Scene Complete!', CONFIG.canvas.width / 2, y + 35);

  const sceneData = getSceneData(state.sceneCompleteBanner.sceneId);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.title;
  ctx.fillText(`${sceneData.name} — Time: ${formatTime(state.sceneStates[state.sceneCompleteBanner.sceneId].completeTime)}`, CONFIG.canvas.width / 2, y + 80);
  ctx.globalAlpha = 1;
}

function drawWinOverlay() {
  if (!state.winOverlay.visible) return;
  const now = performance.now();
  const elapsed = now - state.winOverlay.startTime;
  const progress = Math.min(1, elapsed / 1000);

  ctx.fillStyle = CONFIG.colors.winOverlayBg;
  ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

  ctx.fillStyle = CONFIG.colors.winOverlay;
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = progress;
  ctx.fillText('All Scenes Complete!', CONFIG.canvas.width / 2, CONFIG.canvas.height / 2 - 80);

  const stats = getTotalStats(state);
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(`Total Time: ${formatTime(stats.totalTime)}`, CONFIG.canvas.width / 2, CONFIG.canvas.height / 2 - 20);
  ctx.fillText(`Strikes: ${stats.totalStrikes}  •  Hints Used: ${stats.totalHints}`, CONFIG.canvas.width / 2, CONFIG.canvas.height / 2 + 20);

  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.counter;
  ctx.fillText('Click or press any key to Play Again', CONFIG.canvas.width / 2, CONFIG.canvas.height / 2 + 80);
  ctx.globalAlpha = 1;
}

function handleGuess(panel, x, y) {
  if (state.winOverlay.visible || state.sceneCompleteBanner.visible) return;
  if (!state.timerRunning) startTimer(state);

  const diffIndex = findDifferenceAt(state, state.currentScene, x, y);
  if (diffIndex >= 0) {
    markDifferenceFound(state, diffIndex);
    playChime(state);
  } else {
    addStrike(state);
    playThud(state);
    state.xRipple = {
      active: true,
      x: CONFIG.panel[panel].x + x,
      y: CONFIG.panel[panel].y + y,
      startTime: performance.now(),
      panel,
    };
  }
}

function handleGuessFromCrosshair() {
  if (state.winOverlay.visible || state.sceneCompleteBanner.visible) return;
  if (!state.crosshair.active) return;
  if (!state.timerRunning) startTimer(state);

  const coords = getCrosshairSceneCoords(state);
  if (!coords) return;

  const diffIndex = findDifferenceAt(state, state.currentScene, coords.x, coords.y);
  if (diffIndex >= 0) {
    markDifferenceFound(state, diffIndex);
    playChime(state);
  } else {
    addStrike(state);
    playThud(state);
    state.xRipple = {
      active: true,
      x: state.crosshair.x,
      y: state.crosshair.y,
      startTime: performance.now(),
      panel: 'left',
    };
  }
}

function handleButtonClick(btnId) {
  if (state.winOverlay.visible) {
    resetAll(state);
    startTimer(state);
    return;
  }

  switch (btnId) {
    case 'hint':
      handleUseHint();
      break;
    case 'loupe':
      handleToggleMagnifier();
      break;
    case 'mute':
      toggleMute(state);
      break;
  }
}

function handleSwitchScene(sceneId) {
  if (state.winOverlay.visible) return;
  switchScene(state, sceneId);
}

function handleUseHint() {
  if (state.winOverlay.visible || state.sceneCompleteBanner.visible) return;
  const hint = useHint(state);
  if (hint) {
    playHintChime(state);
  }
}

function handleToggleMagnifier() {
  state.magnifier.active = !state.magnifier.active;
  if (state.magnifier.active && !state.magnifier.panel) {
    state.magnifier.panel = 'left';
    state.magnifier.x = CONFIG.panel.left.x + CONFIG.panel.left.w / 2;
    state.magnifier.y = CONFIG.panel.left.y + CONFIG.panel.left.h / 2;
  }
}

window.addEventListener('click', () => {
  if (state.winOverlay.visible) {
    resetAll(state);
    startTimer(state);
  }
});

window.addEventListener('keydown', e => {
  if (state.winOverlay.visible) {
    resetAll(state);
    startTimer(state);
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}