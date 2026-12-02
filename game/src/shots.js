// The screenshot scenes behind ?shot=cover|plant|harvest|festival. Each one plays the real
// rules forward from a fresh garden for a fixed number of days, steered by a simple autopilot
// (water what is thirsty, harvest what is ripe, plant the next seed on the list), so the frame
// is what a real game looks like and the same scene always gives the same frame.

import { COLS, ROWS, applyTool, buySeed, createGarden, endDay, harvestPlot, plantSeed, waterPlot } from './garden.js';
import { CROPS, cropById } from './crops.js';

/** The next empty plot in row-major order, or null when the garden is full. */
function nextEmptyPlot(garden) {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (!garden.plots[row * COLS + col].crop) return { row, col };
    }
  }
  return null;
}

/** Water every planted plot that is not soaked yet. */
function waterAll(garden) {
  garden.tool = 'can';
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const plot = garden.plots[row * COLS + col];
      if (plot.crop && plot.water < 3) waterPlot(garden, row, col);
    }
  }
}

/** Harvest every ripe crop. */
function harvestAll(garden) {
  garden.tool = 'harvest';
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const plot = garden.plots[row * COLS + col];
      if (plot.crop && plot.growth >= cropById(plot.crop).days) harvestPlot(garden, row, col);
    }
  }
}

/** Buy seeds at the market stall: top every packet up to 3 while the coins allow. */
function shopForSeeds(garden) {
  for (const crop of CROPS) {
    while (garden.seeds[crop.id] < 3 && garden.coins >= crop.seedCost) {
      buySeed(garden, crop.id);
    }
  }
}

/** Plant the next `count` seeds from `queue` into empty plots (the list refills when spent). */
function plantFromQueue(garden, queue, count) {
  let planted = 0;
  while (planted < count) {
    if (queue.length === 0) queue.push(...plantingQueue());
    const spot = nextEmptyPlot(garden);
    if (!spot) return;
    const cropId = queue[0];
    garden.tool = `seed:${cropId}`;
    const before = garden.plots[spot.row * COLS + spot.col].crop;
    plantSeed(garden, spot.row, spot.col);
    if (garden.plots[spot.row * COLS + spot.col].crop !== before) {
      queue.shift();
      planted += 1;
    } else {
      return;
    }
  }
}

/** The planting list, cycled so the autopilot never runs out of ideas. */
function plantingQueue() {
  const base = ['pea', 'radish', 'lettuce', 'tomato', 'pumpkin', 'radish', 'lettuce', 'pea', 'tomato', 'pumpkin', 'lettuce', 'radish'];
  return [...base, ...base, ...base, ...base];
}

/**
 * Play forward to `targetDay`, then set the tool in hand. `dailyPlant` seeds go in each morning;
 * `holdHarvest` skips the final days' harvests so ripe crops pile up for the camera.
 */
function playToDay(garden, targetDay, dailyPlant, holdHarvestDays, finalTool) {
  const queue = plantingQueue();
  while (garden.day < targetDay) {
    const daysLeft = targetDay - garden.day;
    if (daysLeft > holdHarvestDays) harvestAll(garden);
    shopForSeeds(garden);
    waterAll(garden);
    plantFromQueue(garden, queue, dailyPlant);
    waterAll(garden);
    endDay(garden);
  }
  garden.tool = finalTool;
  return garden;
}

const SHOTS = {
  cover: { day: 9, plant: 6, hold: 0, tool: 'can' },
  plant: { day: 4, plant: 5, hold: 0, tool: 'seed:lettuce' },
  harvest: { day: 16, plant: 6, hold: 2, tool: 'harvest' },
  festival: { day: 14, plant: 6, hold: 1, tool: 'can' },
};

/**
 * Set `garden` to the named scene (cover, plant, harvest or festival; any other name is cover)
 * and return the cursor plot and the mouse position for the renderer: the watering can in hand
 * over a plot for the cover, the seed packet over bare soil for planting, the harvest hand over
 * a ripe pumpkin for the harvest scene.
 */
export function stageShot(name, garden) {
  const shot = SHOTS[name] ?? SHOTS.cover;
  playToDay(garden, shot.day, shot.plant, shot.hold, shot.tool);
  let cursor = { row: 1, col: 2 };
  if (name === 'harvest') {
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const plot = garden.plots[row * COLS + col];
        if (plot.crop === 'pumpkin' && plot.growth >= cropById('pumpkin').days) {
          cursor = { row, col };
        }
      }
    }
  } else if (name === 'plant') {
    const empty = nextEmptyPlot(garden);
    if (empty) cursor = empty;
  } else if (name === 'festival') {
    // Festival day: hover the ripest crop, so the frame shows a harvest ready for the bonus.
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const plot = garden.plots[row * COLS + col];
        if (plot.crop && plot.growth >= cropById(plot.crop).days) {
          cursor = { row, col };
        }
      }
    }
    if (cursor.row === 1 && cursor.col === 2) {
      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          const plot = garden.plots[row * COLS + col];
          if (plot.crop === 'tomato' && plot.growth < cropById('tomato').days) {
            cursor = { row, col };
          }
        }
      }
    }
  } else {
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const plot = garden.plots[row * COLS + col];
        if (plot.crop === 'tomato' && plot.growth < cropById('tomato').days) {
          cursor = { row, col };
        }
      }
    }
  }
  garden.cursor = cursor;
  const mouse = { x: 32 + cursor.col * 138 + 64, y: 26 + cursor.row * 136 + 50 };
  return { cursor, mouse };
}

export { createGarden, applyTool };
