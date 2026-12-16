import { CONFIG } from './config.js';
import { getButtonRects, getSceneTabRects } from './state.js';

export function setupInput(canvas, state, callbacks) {
  canvas.addEventListener('mousedown', e => handleMouseDown(e, canvas, state, callbacks));
  canvas.addEventListener('mousemove', e => handleMouseMove(e, canvas, state));
  canvas.addEventListener('mouseup', e => handleMouseUp(e, canvas, state));
  canvas.addEventListener('mouseleave', () => handleMouseLeave(state));
  canvas.addEventListener('click', e => handleClick(e, canvas, state, callbacks));
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('keydown', e => handleKeyDown(e, state, callbacks));
  window.addEventListener('keyup', e => handleKeyUp(e, state));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      callbacks.pauseTimer();
    }
  });
}

function handleMouseDown(e, canvas, state, callbacks) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (isOverPanel(x, y, 'left')) {
    state.magnifier.panel = 'left';
  } else if (isOverPanel(x, y, 'right')) {
    state.magnifier.panel = 'right';
  } else {
    state.magnifier.panel = null;
  }

  const button = hitButton(x, y);
  if (button) {
    callbacks.buttonClick(button);
    return;
  }

  const tab = hitSceneTab(x, y);
  if (tab) {
    callbacks.switchScene(tab);
    return;
  }

  if (state.magnifier.panel) {
    state.magnifier.active = true;
    state.magnifier.x = x;
    state.magnifier.y = y;
  }

  if (isOverPanel(x, y, 'left') || isOverPanel(x, y, 'right')) {
    state.crosshair.active = true;
    updateCrosshairPosition(state, x, y, 'left');
  }
}

function handleMouseMove(e, canvas, state) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (state.magnifier.active && state.magnifier.panel) {
    state.magnifier.x = x;
    state.magnifier.y = y;
  }

  if (state.crosshair.active) {
    updateCrosshairPosition(state, x, y, 'left');
  }
}

function handleMouseUp(e, canvas, state) {
  state.magnifier.active = false;
  state.magnifier.panel = null;
}

function handleMouseLeave(state) {
  state.magnifier.active = false;
  state.magnifier.panel = null;
}

function handleClick(e, canvas, state, callbacks) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  let panel = null;
  let localX = 0;
  let localY = 0;

  if (isOverPanel(x, y, 'left')) {
    panel = 'left';
    localX = x - CONFIG.panel.left.x;
    localY = y - CONFIG.panel.left.y;
  } else if (isOverPanel(x, y, 'right')) {
    panel = 'right';
    localX = x - CONFIG.panel.right.x;
    localY = y - CONFIG.panel.right.y;
  }

  if (panel && localX >= 0 && localY >= 0) {
    callbacks.guess(panel, localX, localY);
  }
}

function handleKeyDown(e, state, callbacks) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  switch (e.key) {
    case 'ArrowUp':
      e.preventDefault();
      moveCrosshair(state, 0, -CONFIG.timing.crosshairSpeed);
      break;
    case 'ArrowDown':
      e.preventDefault();
      moveCrosshair(state, 0, CONFIG.timing.crosshairSpeed);
      break;
    case 'ArrowLeft':
      e.preventDefault();
      moveCrosshair(state, -CONFIG.timing.crosshairSpeed, 0);
      break;
    case 'ArrowRight':
      e.preventDefault();
      moveCrosshair(state, CONFIG.timing.crosshairSpeed, 0);
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      if (state.crosshair.active) {
        callbacks.guessFromCrosshair();
      }
      break;
    case 'h':
    case 'H':
      e.preventDefault();
      callbacks.useHint();
      break;
    case 'm':
    case 'M':
      e.preventDefault();
      callbacks.toggleMagnifier();
      break;
    case '1':
    case '2':
    case '3':
    case '4':
      e.preventDefault();
      const sceneIds = ['harbour', 'market', 'cabin', 'greenhouse'];
      const idx = parseInt(e.key) - 1;
      if (sceneIds[idx]) callbacks.switchScene(sceneIds[idx]);
      break;
  }
}

function handleKeyUp(e, state) {
}

function moveCrosshair(state, dx, dy) {
  if (!state.crosshair.active) {
    const { panel } = CONFIG;
    state.crosshair.x = panel.left.x + panel.left.w / 2;
    state.crosshair.y = panel.left.y + panel.left.h / 2;
    state.crosshair.active = true;
  }
  state.crosshair.x = Math.max(CONFIG.panel.left.x, Math.min(CONFIG.panel.left.x + CONFIG.panel.left.w, state.crosshair.x + dx));
  state.crosshair.y = Math.max(CONFIG.panel.left.y, Math.min(CONFIG.panel.left.y + CONFIG.panel.left.h, state.crosshair.y + dy));
}

function updateCrosshairPosition(state, x, y, panelId) {
  const panel = CONFIG.panel[panelId];
  state.crosshair.x = Math.max(panel.x, Math.min(panel.x + panel.w, x));
  state.crosshair.y = Math.max(panel.y, Math.min(panel.y + panel.h, y));
}

function isOverPanel(x, y, panelId) {
  const panel = CONFIG.panel[panelId];
  return x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h;
}

function hitButton(x, y) {
  const buttons = getButtonRects();
  for (const btn of buttons) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      return btn.id;
    }
  }
  return null;
}

function hitSceneTab(x, y) {
  const tabs = getSceneTabRects();
  for (const tab of tabs) {
    if (x >= tab.x && x <= tab.x + tab.w && y >= tab.y && y <= tab.y + tab.h) {
      return tab.id;
    }
  }
  return null;
}

export function getCrosshairSceneCoords(state) {
  if (!state.crosshair.active) return null;
  return {
    x: state.crosshair.x - CONFIG.panel.left.x,
    y: state.crosshair.y - CONFIG.panel.left.y,
  };
}

export function getMirroredCrosshair(state) {
  if (!state.crosshair.active) return null;
  const { panel } = CONFIG;
  const relX = state.crosshair.x - panel.left.x;
  const relY = state.crosshair.y - panel.left.y;
  return {
    x: panel.right.x + relX,
    y: panel.right.y + relY,
  };
}