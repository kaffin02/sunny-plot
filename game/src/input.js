// Keyboard and mouse input for Sunny Plot. Arrow keys move the plot cursor, Enter applies the
// selected tool, 1-5 pick a seed packet, W takes the watering can, H takes the harvest hand,
// Space ends the day. The mouse hovers a plot, clicks to apply the tool, and the toolbar buttons
// do the same jobs for pointer players.

import { COLS, ROWS, TOOL_CAN, TOOL_HARVEST, TOOL_SEED_PREFIX } from './garden.js';
import { CROPS } from './crops.js';
import { pickPlot } from './render.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

/**
 * Wire the canvas and the keyboard to `game` (the garden state plus its callbacks).
 * `hooks` carries onTool(id), onApply(row, col), onEndDay() and onAnyGesture().
 * Returns the live mouse position in canvas coordinates (null when the mouse is away).
 */
export function createInput(canvas, game, hooks) {
  let mouse = null;

  canvas.addEventListener('mousemove', (event) => {
    mouse = canvasPoint(canvas, event);
    const picked = pickPlot(mouse.x, mouse.y);
    if (picked) game.cursor = picked;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse = null;
  });
  canvas.addEventListener('click', (event) => {
    hooks.onAnyGesture();
    const point = canvasPoint(canvas, event);
    const picked = pickPlot(point.x, point.y);
    if (picked) {
      game.cursor = picked;
      hooks.onApply(picked.row, picked.col);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    hooks.onAnyGesture();
    const cursor = game.cursor;
    if (event.key === 'ArrowLeft') {
      cursor.col = Math.max(0, cursor.col - 1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      cursor.col = Math.min(COLS - 1, cursor.col + 1);
      event.preventDefault();
    } else if (event.key === 'ArrowUp') {
      cursor.row = Math.max(0, cursor.row - 1);
      event.preventDefault();
    } else if (event.key === 'ArrowDown') {
      cursor.row = Math.min(ROWS - 1, cursor.row + 1);
      event.preventDefault();
    } else if (event.key === 'Enter') {
      hooks.onApply(cursor.row, cursor.col);
      event.preventDefault();
    } else if (event.key === ' ') {
      hooks.onEndDay();
      event.preventDefault();
    } else if (event.key === 'w' || event.key === 'W') {
      hooks.onTool(TOOL_CAN);
    } else if (event.key === 'h' || event.key === 'H') {
      hooks.onTool(TOOL_HARVEST);
    } else if (event.key >= '1' && event.key <= String(CROPS.length)) {
      const crop = CROPS[Number(event.key) - 1];
      hooks.onTool(`${TOOL_SEED_PREFIX}${crop.id}`);
    }
  });

  return {
    mouse() {
      return mouse;
    },
  };
}
