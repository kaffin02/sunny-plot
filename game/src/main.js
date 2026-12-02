// Boot and the one loop for Sunny Plot: input is wired once, the renderer paints every frame,
// and the HUD refreshes after every action. The game moves between three screens: title, play
// and season over. ?shot=cover|plant|harvest|festival (with &seed ignored) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { applyTool, buySeed, createGarden, endDay } from './garden.js';
import { TOOL_CAN } from './garden.js';
import { createRenderer } from './render.js';
import { buildHud, updateHud } from './hud.js';
import { createInput } from './input.js';
import { playDayEnd, playError, playHarvest, playPlant, playWater, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const overlayButton = document.getElementById('overlay-button');
const garden = createGarden();
const renderer = createRenderer(canvas);

let screen = 'title';

function showOverlay(title, text, button) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayButton.textContent = button;
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function refresh() {
  updateHud(garden);
  if (garden.over && screen !== 'over') {
    screen = 'over';
    showOverlay(
      'Season Over!',
      `You earned ${garden.earned} coins from ${garden.harvested} harvests and finish with ${garden.coins} coins. The beds rest until next Sunseason.`,
      'Play Again',
    );
  }
}

function startGame() {
  screen = 'play';
  hideOverlay();
  refresh();
}

function handleApply(row, col) {
  if (screen !== 'play') return;
  const tool = garden.tool;
  const ok = applyTool(garden, row, col);
  if (ok) {
    if (tool === TOOL_CAN) playWater();
    else if (tool === 'harvest') playHarvest();
    else playPlant();
  } else {
    playError();
  }
  refresh();
}

function handleTool(tool) {
  if (screen !== 'play') return;
  garden.tool = tool;
  garden.message = tool === TOOL_CAN
    ? 'Watering can in hand — click a plot to water it.'
    : tool === 'harvest'
      ? 'Harvest hand ready — click a ripe crop to pick it.'
      : `Seed packet in hand — click an empty plot to plant.`;
  refresh();
}

function handleEndDay() {
  if (screen !== 'play') return;
  if (endDay(garden)) playDayEnd();
  refresh();
}

function runShot(name) {
  buildHud(handleTool, (cropId) => {
    if (buySeed(garden, cropId)) playPlant();
    else playError();
    refresh();
  }, handleEndDay);
  const staged = stageShot(name, garden);
  screen = 'play';
  hideOverlay();
  refresh();
  let painted = 0;
  function paint() {
    renderer.draw(garden, staged.mouse, 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, garden, {
    onTool: handleTool,
    onApply: handleApply,
    onEndDay: handleEndDay,
    onAnyGesture: unlockAudio,
  });
  buildHud(handleTool, (cropId) => {
    if (screen !== 'play') return;
    if (buySeed(garden, cropId)) playPlant();
    else playError();
    refresh();
  }, handleEndDay);
  overlayButton.addEventListener('click', () => {
    unlockAudio();
    if (screen === 'over') {
      const fresh = createGarden();
      Object.assign(garden, fresh);
      garden.tool = TOOL_CAN;
      startGame();
    } else {
      startGame();
    }
  });
  showOverlay(
    'Sunny Plot',
    'A 21-day gardening season. Plant seeds, keep the soil watered, harvest in each crop’s best window — and don’t miss the Harvest Festival on Day 14. Click or press Enter to start.',
    'Start Gardening',
  );
  refresh();
  function frame(now) {
    requestAnimationFrame(frame);
    renderer.draw(garden, input.mouse(), now);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
