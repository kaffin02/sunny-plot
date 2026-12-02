// Crop definitions for Sunny Plot: every crop pays off on its own schedule and has its own
// best window inside the 21-day season, so the player must choose between planting now and
// waiting for the window a crop rewards. `thirst` is how much soil moisture a crop drinks each
// morning; `days` is how many watered mornings it needs to mature.

export const CROPS = [
  {
    id: 'pea',
    name: 'Pea Shoot',
    short: 'Pea',
    days: 2,
    thirst: 1,
    seedCost: 2,
    value: 6,
    window: [1, 7],
    startSeeds: 4,
    leaf: '#3f9e4d',
    fruit: '#7ed957',
    blurb: 'Quick and cheap. Best early.',
  },
  {
    id: 'radish',
    name: 'Sun Radish',
    short: 'Radish',
    days: 3,
    thirst: 1,
    seedCost: 3,
    value: 10,
    window: [4, 10],
    startSeeds: 3,
    leaf: '#2f7d3a',
    fruit: '#e4572e',
    blurb: 'A steady earner mid-week.',
  },
  {
    id: 'lettuce',
    name: 'Moon Lettuce',
    short: 'Lettuce',
    days: 4,
    thirst: 1,
    seedCost: 4,
    value: 14,
    window: [7, 14],
    startSeeds: 2,
    leaf: '#8fce62',
    fruit: '#cde8a3',
    blurb: 'Pays double around Festival.',
  },
  {
    id: 'tomato',
    name: 'Fire Tomato',
    short: 'Tomato',
    days: 5,
    thirst: 1,
    seedCost: 6,
    value: 22,
    window: [11, 18],
    startSeeds: 1,
    leaf: '#2e6b34',
    fruit: '#d7263d',
    blurb: 'Late-season star, worth the wait.',
  },
  {
    id: 'pumpkin',
    name: 'Golden Pumpkin',
    short: 'Pumpkin',
    days: 7,
    thirst: 2,
    seedCost: 10,
    value: 40,
    window: [15, 21],
    startSeeds: 1,
    leaf: '#3a7d2c',
    fruit: '#f28c1e',
    blurb: 'Thirsty and slow, but the richest.',
  },
];

/** Look a crop up by its id. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

/** The growth stage a crop shows: 0 seed, 1 sprout, 2 growing, 3 mature. */
export function growthStage(crop, growth) {
  if (growth >= crop.days) return 3;
  if (growth <= 0) return 0;
  return 1 + Math.floor((growth / crop.days) * 2);
}
