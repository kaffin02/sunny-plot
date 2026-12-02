// The DOM side of Sunny Plot: the header, the season calendar strip, the tool buttons, the
// seed and harvest inventory, the season board and the message line. The garden itself is drawn
// on canvas (render.js); this file owns everything around it.

import { CROPS } from './crops.js';
import { SEASON, dayNote, harvestValue, inBestWindow } from './season.js';
import { TOOL_CAN, TOOL_HARVEST, TOOL_SEED_PREFIX, ripeCount, selectedSeedId } from './garden.js';

function el(id) {
  return document.getElementById(id);
}

/** Build the calendar cells and the seed rows once; update() refreshes their state. */
export function buildHud(onTool, onBuySeed, onEndDay) {
  const calendar = el('calendar');
  calendar.innerHTML = '';
  for (let day = 1; day <= SEASON.days; day += 1) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    cell.dataset.day = String(day);
    cell.innerHTML = `<span class="cal-num">${day}</span>${day === SEASON.festivalDay ? '<span class="cal-star" title="Harvest Festival">★</span>' : ''}`;
    calendar.appendChild(cell);
  }
  const seeds = el('seeds');
  seeds.innerHTML = '';
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'seed-row';
    row.dataset.crop = crop.id;
    row.innerHTML = `
      <button class="seed-pick" type="button">
        <span class="seed-dot" style="background:${crop.fruit}"></span>
        <span class="seed-name">${crop.name}</span>
        <span class="seed-window">Best D${crop.window[0]}–${crop.window[1]}</span>
        <span class="seed-count"></span>
      </button>
      <button class="seed-buy" type="button" title="Buy one ${crop.name} seed">+${crop.seedCost}c</button>`;
    row.querySelector('.seed-pick').addEventListener('click', () => onTool(`${TOOL_SEED_PREFIX}${crop.id}`));
    row.querySelector('.seed-buy').addEventListener('click', () => onBuySeed(crop.id));
    seeds.appendChild(row);
  }
  el('tool-can').addEventListener('click', () => onTool(TOOL_CAN));
  el('tool-harvest').addEventListener('click', () => onTool(TOOL_HARVEST));
  el('end-day').addEventListener('click', onEndDay);
}

/** Refresh every HUD element from the garden state. */
export function updateHud(state) {
  el('day-label').textContent = `Day ${state.day} of ${SEASON.days} · ${SEASON.name}`;
  el('coins-label').textContent = `${state.coins} coins`;
  el('ripe-label').textContent = `${ripeCount(state)} ripe`;
  el('day-note').textContent = dayNote(state.day);
  for (const cell of el('calendar').children) {
    const day = Number(cell.dataset.day);
    cell.classList.toggle('today', day === state.day);
    cell.classList.toggle('past', day < state.day);
    cell.classList.toggle('festival', day === SEASON.festivalDay);
  }
  const selectedSeed = selectedSeedId(state);
  el('tool-can').classList.toggle('selected', state.tool === TOOL_CAN);
  el('tool-harvest').classList.toggle('selected', state.tool === TOOL_HARVEST);
  for (const crop of CROPS) {
    const row = el('seeds').querySelector(`[data-crop="${crop.id}"]`);
    if (!row) continue;
    row.querySelector('.seed-count').textContent = `×${state.seeds[crop.id]}`;
    row.querySelector('.seed-pick').classList.toggle('selected', selectedSeed === crop.id);
    row.querySelector('.seed-pick').classList.toggle('in-window', inBestWindow(crop, state.day));
    row.querySelector('.seed-buy').disabled = state.coins < crop.seedCost;
  }
  const basket = el('basket');
  const entries = CROPS.filter((crop) => (state.basket[crop.id] ?? 0) > 0);
  basket.innerHTML = entries.length === 0
    ? '<li class="basket-empty">Nothing harvested yet — ripe crops glow gold.</li>'
    : entries.map((crop) => `<li><span class="seed-dot" style="background:${crop.fruit}"></span>${crop.name} ×${state.basket[crop.id]} · ${harvestValue(crop, state.day)}c each now</li>`).join('');
  el('earned-label').textContent = `Earned ${state.earned} coins · ${state.harvested} harvests`;
  el('message').textContent = state.message;
  el('end-day').disabled = state.over;
}
