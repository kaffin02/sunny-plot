// Garden state and rules for Sunny Plot. A plot holds a crop (or nothing), how many watered
// mornings it has grown, its soil moisture (0-3, carried between days), and whether the soil is
// enriched with compost from a past harvest. Water and soil carry between days: a plot watered
// today is still wet tomorrow, and a harvest leaves the soil richer for the next planting.

import { CROPS, cropById } from './crops.js';
import { SEASON, harvestValue, inBestWindow } from './season.js';

export const ROWS = 4;
export const COLS = 6;
export const MAX_WATER = 3;

export const TOOL_CAN = 'can';
export const TOOL_HARVEST = 'harvest';
export const TOOL_SEED_PREFIX = 'seed:';

/** A fresh garden: 24 empty plots, starting coins and seeds, day 1, watering can in hand. */
export function createGarden() {
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = crop.startSeeds;
  const plots = [];
  for (let index = 0; index < ROWS * COLS; index += 1) {
    plots.push({ crop: null, growth: 0, water: 0, enriched: false, thirsty: false });
  }
  return {
    day: 1,
    coins: SEASON.startCoins,
    seeds,
    basket: {},
    harvested: 0,
    earned: 0,
    over: false,
    tool: TOOL_CAN,
    cursor: { row: 1, col: 2 },
    message: 'Welcome to Sunny Plot! Water the soil, plant seeds, and end the day to grow.',
    plots,
  };
}

function plotAt(garden, row, col) {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null;
  return garden.plots[row * COLS + col];
}

/** The crop id of the seed tool currently selected, or null. */
export function selectedSeedId(garden) {
  return garden.tool.startsWith(TOOL_SEED_PREFIX) ? garden.tool.slice(TOOL_SEED_PREFIX.length) : null;
}

/** Plant the selected seed in `plot` (buying one first when the packet is empty). */
export function plantSeed(garden, row, col) {
  const plot = plotAt(garden, row, col);
  const crop = cropById(selectedSeedId(garden));
  if (!plot || !crop) return false;
  if (plot.crop) {
    garden.message = 'That plot is already planted.';
    return false;
  }
  if (garden.seeds[crop.id] <= 0) {
    if (garden.coins < crop.seedCost) {
      garden.message = `No ${crop.name} seeds left and only ${garden.coins} coins — not enough to buy one.`;
      return false;
    }
    garden.coins -= crop.seedCost;
    garden.seeds[crop.id] += 1;
    garden.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  }
  garden.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.thirsty = false;
  garden.message = `Planted ${crop.name}. Keep it watered and it will be ready in ${crop.days} watered mornings.`;
  return true;
}

/** Buy one seed of `cropId` when the player can afford it. */
export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (garden.coins < crop.seedCost) {
    garden.message = `A ${crop.name} seed costs ${crop.seedCost} coins — you have ${garden.coins}.`;
    return false;
  }
  garden.coins -= crop.seedCost;
  garden.seeds[crop.id] += 1;
  garden.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

/** Pour the watering can on a plot: +1 moisture, up to the cap. */
export function waterPlot(garden, row, col) {
  const plot = plotAt(garden, row, col);
  if (!plot) return false;
  if (plot.water >= MAX_WATER) {
    garden.message = 'That soil is soaked already.';
    return false;
  }
  plot.water += 1;
  plot.thirsty = false;
  const crop = plot.crop ? cropById(plot.crop) : null;
  garden.message = crop
    ? `Watered the ${crop.name}. Moisture ${plot.water}/${MAX_WATER}.`
    : `Watered the bare soil. Moisture ${plot.water}/${MAX_WATER} — ready for seeds.`;
  return true;
}

/** Harvest a mature crop: coins, basket and compost for the plot. */
export function harvestPlot(garden, row, col) {
  const plot = plotAt(garden, row, col);
  const crop = plot && plot.crop ? cropById(plot.crop) : null;
  if (!plot || !crop) return false;
  if (plot.growth < crop.days) {
    garden.message = `The ${crop.name} is not ripe yet — ${crop.days - plot.growth} watered morning(s) to go.`;
    return false;
  }
  const value = harvestValue(crop, garden.day);
  garden.coins += value;
  garden.earned += value;
  garden.harvested += 1;
  garden.basket[crop.id] = (garden.basket[crop.id] ?? 0) + 1;
  plot.crop = null;
  plot.growth = 0;
  plot.enriched = true;
  plot.thirsty = false;
  const bonuses = [];
  if (inBestWindow(crop, garden.day)) bonuses.push('best window x2');
  if (garden.day === SEASON.festivalDay) bonuses.push('Festival +50%');
  garden.message = `Harvested ${crop.name} for ${value} coins${bonuses.length > 0 ? ` (${bonuses.join(', ')})` : ''}! The soil is enriched with compost.`;
  return true;
}

/** Apply the currently selected tool to a plot. */
export function applyTool(garden, row, col) {
  if (garden.over) return false;
  if (garden.tool === TOOL_CAN) return waterPlot(garden, row, col);
  if (garden.tool === TOOL_HARVEST) return harvestPlot(garden, row, col);
  if (garden.tool.startsWith(TOOL_SEED_PREFIX)) return plantSeed(garden, row, col);
  return false;
}

/** End the day: every watered crop grows a morning (two on enriched soil, which is then spent),
 *  every crop drinks its thirst, and dry crops stall. The last day ends the season. */
export function endDay(garden) {
  if (garden.over) return false;
  let grew = 0;
  let stalled = 0;
  for (const plot of garden.plots) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    if (plot.water >= crop.thirst) {
      plot.water -= crop.thirst;
      plot.growth += plot.enriched ? 2 : 1;
      if (plot.enriched) plot.enriched = false;
      if (plot.growth > crop.days) plot.growth = crop.days;
      grew += 1;
    } else {
      plot.thirsty = true;
      stalled += 1;
    }
  }
  garden.day += 1;
  if (garden.day > SEASON.days) {
    garden.over = true;
    garden.message = `Season over! You earned ${garden.earned} coins from ${garden.harvested} harvests and finish with ${garden.coins} coins.`;
    return true;
  }
  const parts = [];
  if (grew > 0) parts.push(`${grew} crop${grew === 1 ? '' : 's'} grew`);
  if (stalled > 0) parts.push(`${stalled} thirsty crop${stalled === 1 ? '' : 's'} stalled — water them`);
  garden.message = `Day ${garden.day} of ${SEASON.days}. ${parts.length > 0 ? parts.join('; ') + '.' : 'Nothing planted yet.'}`;
  return true;
}

/** How many plots hold a mature crop right now. */
export function ripeCount(garden) {
  let count = 0;
  for (const plot of garden.plots) {
    if (plot.crop && plot.growth >= cropById(plot.crop).days) count += 1;
  }
  return count;
}
