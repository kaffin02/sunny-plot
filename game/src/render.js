// Canvas drawing for Sunny Plot: the beds, the soil (dark when wet, cracked when dry), the
// crops at their four growth stages, the watering can that follows the mouse, and the gold ring
// that marks a ripe crop. All art is drawn with canvas paths — no image files.

import { COLS, ROWS } from './garden.js';
import { cropById, growthStage } from './crops.js';

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 560;
const BED_X = 14;
const BED_WIDTH = 872;
const BED_HEIGHT = 124;
const BED_GAP = 12;
const BED_TOP = 14;
const PLOT_WIDTH = 128;
const PLOT_HEIGHT = 100;
const PLOT_GAP = 10;
const PLOT_X0 = BED_X + 18;
const PLOT_Y0 = BED_TOP + 12;

/** The plot under canvas point (x, y), or null. */
export function pickPlot(x, y) {
  for (let row = 0; row < ROWS; row += 1) {
    const top = PLOT_Y0 + row * (BED_HEIGHT + BED_GAP);
    for (let col = 0; col < COLS; col += 1) {
      const left = PLOT_X0 + col * (PLOT_WIDTH + PLOT_GAP);
      if (x >= left && x < left + PLOT_WIDTH && y >= top && y < top + PLOT_HEIGHT) {
        return { row, col };
      }
    }
  }
  return null;
}

function plotRect(row, col) {
  return {
    x: PLOT_X0 + col * (PLOT_WIDTH + PLOT_GAP),
    y: PLOT_Y0 + row * (BED_HEIGHT + BED_GAP),
    w: PLOT_WIDTH,
    h: PLOT_HEIGHT,
  };
}

function roundRect(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -length / 2, length * 0.28, length / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A small water droplet. */
function droplet(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.bezierCurveTo(x + size * 0.8, y - size * 0.1, x + size * 0.6, y + size * 0.7, x, y + size * 0.7);
  ctx.bezierCurveTo(x - size * 0.6, y + size * 0.7, x - size * 0.8, y - size * 0.1, x, y - size);
  ctx.fill();
}

/** A four-point sparkle, for ripe crops. */
function sparkle(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

/** Draw one crop at its growth stage, rooted at (x, baseY), `size` tall when mature. */
function drawCrop(ctx, crop, stage, x, baseY, size) {
  if (stage === 0) {
    ctx.fillStyle = '#5d3a1a';
    ellipse(ctx, x - 14, baseY - 4, 4, 3);
    ellipse(ctx, x + 2, baseY - 6, 4, 3);
    ellipse(ctx, x + 16, baseY - 3, 4, 3);
    return;
  }
  const height = size * (stage === 1 ? 0.3 : stage === 2 ? 0.62 : 1);
  const top = baseY - height;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, top + height * 0.35);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, x, top + 8, 16, -0.6, crop.leaf);
    leaf(ctx, x, top + 8, 16, 0.6, crop.leaf);
    return;
  }
  leaf(ctx, x - 4, top + height * 0.45, 22, -0.9, crop.leaf);
  leaf(ctx, x + 4, top + height * 0.4, 22, 0.9, crop.leaf);
  leaf(ctx, x, top + height * 0.2, 20, -0.2, crop.leaf);
  if (stage === 2) return;
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'pumpkin') {
    ellipse(ctx, x - 16, baseY - 16, 20, 15);
    ellipse(ctx, x + 14, baseY - 14, 17, 13);
    ctx.strokeStyle = '#7a4a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 16, baseY - 28);
    ctx.quadraticCurveTo(x - 14, baseY - 38, x - 6, baseY - 34);
    ctx.moveTo(x + 14, baseY - 26);
    ctx.quadraticCurveTo(x + 16, baseY - 36, x + 22, baseY - 32);
    ctx.stroke();
  } else if (crop.id === 'lettuce') {
    ellipse(ctx, x - 12, baseY - 12, 15, 10);
    ellipse(ctx, x + 12, baseY - 12, 15, 10);
    ellipse(ctx, x, baseY - 20, 17, 12);
  } else if (crop.id === 'radish') {
    ellipse(ctx, x - 14, baseY - 12, 11, 13);
    ellipse(ctx, x + 14, baseY - 12, 11, 13);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, x - 14, baseY - 4, 5, 4);
    ellipse(ctx, x + 14, baseY - 4, 5, 4);
  } else if (crop.id === 'pea') {
    ellipse(ctx, x - 16, baseY - 26, 7, 12);
    ellipse(ctx, x + 2, baseY - 32, 7, 12);
    ellipse(ctx, x + 16, baseY - 24, 7, 12);
  } else {
    ellipse(ctx, x - 18, baseY - 22, 10, 10);
    ellipse(ctx, x + 4, baseY - 30, 11, 11);
    ellipse(ctx, x + 20, baseY - 20, 10, 10);
  }
}

/** The watering can the player holds, drawn at (x, y) with droplets falling from its spout. */
function drawWateringCan(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3b7dd8';
  roundRect(ctx, -22, -14, 40, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#2f6bc0';
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.lineTo(38, -22);
  ctx.lineTo(42, -16);
  ctx.lineTo(20, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6bc0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-24, -2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  const fall = (time / 300) % 1;
  droplet(ctx, 44, -14 + fall * 26, 4, '#7ec8f7');
  droplet(ctx, 50, -18 + ((fall + 0.5) % 1) * 26, 3, '#7ec8f7');
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSoil(plot, rect, time) {
    const wet = plot.water > 0;
    ctx.fillStyle = plot.enriched ? '#5e3d20' : wet ? '#7a5230' : '#b98a56';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    if (plot.enriched) {
      ctx.fillStyle = '#3f9e4d';
      for (let i = 0; i < 5; i += 1) {
        const sx = rect.x + 16 + i * 22;
        ellipse(ctx, sx, rect.y + rect.h - 10, 3, 2);
      }
    }
    if (!wet && plot.crop) {
      ctx.strokeStyle = '#8a6a42';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rect.x + 18, rect.y + 16);
      ctx.lineTo(rect.x + 30, rect.y + 26);
      ctx.lineTo(rect.x + 24, rect.y + 36);
      ctx.moveTo(rect.x + rect.w - 22, rect.y + 14);
      ctx.lineTo(rect.x + rect.w - 34, rect.y + 26);
      ctx.stroke();
    }
    for (let drop = 0; drop < plot.water; drop += 1) {
      droplet(ctx, rect.x + 14 + drop * 14, rect.y + 14, 5, '#7ec8f7');
    }
    if (plot.thirsty) {
      ctx.fillStyle = '#d7263d';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', rect.x + rect.w - 14, rect.y + 30);
    }
  }

  function draw(state, mouse, time) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const grass = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grass.addColorStop(0, '#8fce62');
    grass.addColorStop(1, '#6db34a');
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 8; i += 1) {
      const fx = 30 + ((i * 113) % 840);
      const fy = 8 + ((i * 67) % 40);
      ellipse(ctx, fx, fy, 5, 4);
      ellipse(ctx, fx + 12, fy + 3, 4, 3);
    }
    for (let row = 0; row < ROWS; row += 1) {
      const bedY = BED_TOP + row * (BED_HEIGHT + BED_GAP);
      ctx.fillStyle = '#8a5a2b';
      roundRect(ctx, BED_X, bedY, BED_WIDTH, BED_HEIGHT, 12);
      ctx.fill();
      ctx.fillStyle = '#a9743c';
      roundRect(ctx, BED_X + 4, bedY + 4, BED_WIDTH - 8, BED_HEIGHT - 8, 9);
      ctx.fill();
      ctx.fillStyle = '#f6ead2';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Bed ${'ABCD'[row]}`, BED_X + 12, bedY + 16);
      for (let col = 0; col < COLS; col += 1) {
        const plot = state.plots[row * COLS + col];
        const rect = plotRect(row, col);
        drawSoil(plot, rect, time);
        if (plot.crop) {
          const crop = cropById(plot.crop);
          const stage = growthStage(crop, plot.growth);
          drawCrop(ctx, crop, stage, rect.x + rect.w / 2, rect.y + rect.h - 8, 62);
          if (stage === 3) {
            const pulse = 0.6 + 0.4 * Math.sin(time / 350);
            ctx.strokeStyle = `rgba(255, 205, 60, ${0.5 + 0.5 * pulse})`;
            ctx.lineWidth = 3;
            roundRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 9);
            ctx.stroke();
            sparkle(ctx, rect.x + rect.w - 18, rect.y + 18, 7 + 2 * pulse, '#ffe066');
          }
        }
      }
    }
    const cursor = state.cursor;
    const cursorRect = plotRect(cursor.row, cursor.col);
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    roundRect(ctx, cursorRect.x - 3, cursorRect.y - 3, cursorRect.w + 6, cursorRect.h + 6, 11);
    ctx.stroke();
    if (mouse && state.tool === 'can') {
      drawWateringCan(ctx, mouse.x, mouse.y, time);
    }
    if (mouse && state.tool !== 'can') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return { draw, canvasWidth: CANVAS_WIDTH, canvasHeight: CANVAS_HEIGHT };
}
