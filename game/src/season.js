// The season calendar for Sunny Plot: one 21-day Sunseason. Day 14 is the Harvest Festival,
// when every harvest pays half as much again. Each crop's best window is defined in crops.js;
// harvesting inside it doubles the crop's value, so the calendar is also the player's plan.

export const SEASON = {
  name: 'Sunseason',
  days: 21,
  festivalDay: 14,
  startCoins: 40,
};

/** True when `day` falls inside the crop's best window. */
export function inBestWindow(crop, day) {
  return day >= crop.window[0] && day <= crop.window[1];
}

/** The payout multiplier for harvesting `crop` on `day`: 2 in its best window, else 1. */
export function windowMultiplier(crop, day) {
  return inBestWindow(crop, day) ? 2 : 1;
}

/** The festival multiplier for any harvest on `day`: 1.5 on Festival day, else 1. */
export function festivalMultiplier(day) {
  return day === SEASON.festivalDay ? 1.5 : 1;
}

/** The full coin value of harvesting `crop` on `day`, with both bonuses applied. */
export function harvestValue(crop, day) {
  return Math.round(crop.value * windowMultiplier(crop, day) * festivalMultiplier(day));
}

/** A short label for what makes `day` special, or '' when it is an ordinary day. */
export function dayNote(day) {
  if (day === SEASON.festivalDay) return 'Harvest Festival';
  if (day === 1) return 'Planting Day';
  if (day === SEASON.days) return 'Last Day';
  return '';
}
