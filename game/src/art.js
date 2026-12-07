// Scene painting for Wren & the Stopped Clock.
// Every pixel is drawn in code: wall, dusk window, workbench, the great
// clock, the gear shelf. Nothing is loaded from a file.

import { VIEW_W, VIEW_H, PALETTE, HOTSPOTS, STAGE } from './config.js';

/** Rounded rectangle path, for panels, doors and frames. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A brass gear: toothed wheel with a hub. */
export function drawGear(ctx, cx, cy, r, teeth, angle, brass = PALETTE.brass) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = brass;
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(-r * 0.09, -r * 1.18, r * 0.18, r * 0.36);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The dusk window: gradient sky, moon, rooftops, festival lanterns. */
function drawWindow(ctx, t, lit) {
  const { x, y, w, h } = HOTSPOTS.window;
  ctx.save();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moon.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(x + w - 52, y + 44, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 234, 208, 0.25)';
  ctx.beginPath();
  ctx.arc(x + w - 52, y + 44, 30, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops.
  ctx.fillStyle = '#33233f';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 52);
  ctx.lineTo(x + 52, y + h - 92);
  ctx.lineTo(x + 104, y + h - 52);
  ctx.lineTo(x + 150, y + h - 78);
  ctx.lineTo(x + 196, y + h - 48);
  ctx.lineTo(x + w, y + h - 66);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // Festival lanterns: dark before the win, warm and glowing after.
  for (let i = 0; i < 5; i += 1) {
    const lx = x + 24 + i * 40;
    const ly = y + h - 30 - (i % 2) * 12;
    ctx.fillStyle = lit ? '#ffd98a' : '#7a5a3a';
    ctx.beginPath();
    ctx.arc(lx, ly, lit ? 6 + Math.sin(t * 2 + i) * 1.5 : 5, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255, 200, 100, 0.3)';
      ctx.beginPath();
      ctx.arc(lx, ly, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wooden frame and crossbars.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(x - 5, y - 5, w + 10, h + 10);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

/** The workbench with its drawer, lamp and scattered tools. */
function drawBench(ctx, t, drawerOpen) {
  // Bench top and legs.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(120, 448, 400, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(140, 474, 22, 138);
  ctx.fillRect(478, 474, 22, 138);
  // Drawer front: slides out when open.
  const slide = drawerOpen ? 34 : 0;
  ctx.fillStyle = '#8a5f38';
  roundRect(ctx, 148 + slide, 462, 180, 104, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(238 + slide, 514, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(238 + slide, 514, 4, 0, Math.PI * 2);
  ctx.fill();
  // Lamp with a warm glow.
  ctx.fillStyle = 'rgba(255, 190, 90, 0.16)';
  ctx.beginPath();
  ctx.arc(452, 400, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(446, 400, 12, 48);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.moveTo(430, 402);
  ctx.lineTo(474, 402);
  ctx.lineTo(464, 366);
  ctx.lineTo(440, 366);
  ctx.closePath();
  ctx.fill();
  // Scattered gears and a mug on the bench.
  drawGear(ctx, 356, 436, 15, 8, t * 0.05);
  drawGear(ctx, 392, 440, 11, 7, -t * 0.08);
  ctx.fillStyle = '#7d4a2e';
  roundRect(ctx, 300, 420, 26, 28, 4);
  ctx.fill();
}

/** The great clock: the scene's focal point. */
function drawGreatClock(ctx, t, state) {
  const { x, y, w, h } = HOTSPOTS.clock;
  const cx = x + w / 2;
  // Case.
  const caseGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  caseGrad.addColorStop(0, '#3d2716');
  caseGrad.addColorStop(0.5, '#5d3d22');
  caseGrad.addColorStop(1, '#33200f');
  ctx.fillStyle = caseGrad;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Arched top.
  ctx.fillStyle = '#6b4526';
  ctx.beginPath();
  ctx.arc(cx, y + 26, 62, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, y + 26, 10, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  ctx.fillStyle = '#f3e3bd';
  ctx.beginPath();
  ctx.arc(cx, y + 128, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Roman numerals, twelve of them, drawn as short ticks with a dot.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], cx + Math.cos(a) * 62, y + 128 + Math.sin(a) * 62);
  }
  // Hands: stopped at dusk until the win, then they move.
  const running = state.stage >= 5;
  const minuteAngle = running ? -Math.PI / 2 + Math.sin(t * 0.4) * 0.12 : -Math.PI * 0.72;
  const hourAngle = running ? -Math.PI / 2 + 0.5 : -Math.PI * 0.62;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, y + 128);
  ctx.lineTo(cx + Math.cos(hourAngle) * 40, y + 128 + Math.sin(hourAngle) * 40);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, y + 128);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 60, y + 128 + Math.sin(minuteAngle) * 60);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, y + 128, 7, 0, Math.PI * 2);
  ctx.fill();
  // Glass door over the works: open once unlocked.
  const doorOpen = state.stage >= 2;
  if (doorOpen) {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
    roundRect(ctx, x + 34, y + 250, w - 68, 220, 8);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(180, 210, 235, 0.14)';
    roundRect(ctx, x + 34, y + 250, w - 68, 220, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 230, 240, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // A faint diagonal reflection on the closed glass.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 62, y + 452);
    ctx.lineTo(x + 118, y + 268);
    ctx.stroke();
  }
  // The works: a gear is missing until fitted.
  const fitted = state.stage >= 4;
  if (!fitted) {
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, y + 340, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(243, 227, 189, 0.75)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('gear missing', cx, y + 392);
  } else {
    drawGear(ctx, cx, y + 340, 34, 10, t * 0.6);
  }
  // Pendulum, swinging once the clock runs.
  const swing = running ? Math.sin(t * 2.2) * 0.22 : 0;
  ctx.save();
  ctx.translate(cx, y + 262);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 180);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 190, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(0, 190, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Warm glow from the face once it runs.
  if (running) {
    ctx.fillStyle = 'rgba(255, 200, 110, 0.12)';
    ctx.beginPath();
    ctx.arc(cx, y + 128, 130, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The gear shelf on the upper-right wall. The small gears turn slowly. */
function drawShelf(ctx, state, t) {
  const { x, y, w } = HOTSPOTS.shelf;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 8, y + 96, w + 16, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 8, y + 110, 10, 16);
  ctx.fillRect(x + w - 18, y + 110, 10, 16);
  drawGear(ctx, x + 34, y + 62, 24, 9, t * 0.15);
  drawGear(ctx, x + 92, y + 66, 18, 8, -t * 0.2);
  // The spare gear hangs here until Wren takes it — and stays gone once
  // it is fitted into the clock (hasGear is false again after fitting).
  if (!state.hasGear && state.stage < STAGE.FITTED) {
    drawGear(ctx, x + 140, y + 58, 26, 10, t * 0.1);
  } else {
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 140, y + 58, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** Pulsing gold outlines on the hotspots the player can use right now. */
export function drawHotspotHints(ctx, t, hoveredId, usableIds) {
  for (const id of usableIds) {
    const hs = HOTSPOTS[id];
    if (!hs) continue;
    const pulse = 0.22 + 0.14 * Math.sin(t * 3 + hs.x);
    ctx.strokeStyle = hoveredId === id ? 'rgba(255, 214, 120, 0.95)' : `rgba(255, 214, 120, ${pulse})`;
    ctx.lineWidth = hoveredId === id ? 3 : 2;
    roundRect(ctx, hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12, 10);
    ctx.stroke();
    if (hoveredId === id) {
      ctx.fillStyle = 'rgba(255, 214, 120, 0.9)';
      ctx.beginPath();
      ctx.arc(hs.x + hs.w / 2, hs.y - 14, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The whole workshop, painted fresh every frame. */
export function drawScene(ctx, state, t) {
  // Wall.
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(0.72, PALETTE.wallBottom);
  wall.addColorStop(0.72, PALETTE.wainscot);
  wall.addColorStop(1, '#3a2718');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Wainscot lines.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 516);
  ctx.lineTo(VIEW_W, 516);
  ctx.stroke();
  // Floor planks.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 600, VIEW_W, VIEW_H - 600);
  ctx.strokeStyle = PALETTE.floorDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 618 + i * 18);
    ctx.lineTo(VIEW_W, 618 + i * 18);
    ctx.stroke();
  }
  // Rug under the middle of the room.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 668, 220, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 668, 190, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawWindow(ctx, t, state.stage >= 5);
  drawBench(ctx, t, state.drawerOpen);
  drawShelf(ctx, state, t);
  drawGreatClock(ctx, t, state);

  // Dust motes drifting in the lamp light.
  ctx.fillStyle = 'rgba(255, 220, 150, 0.35)';
  for (let i = 0; i < 14; i += 1) {
    const mx = 380 + ((i * 67 + t * 12) % 260);
    const my = 380 + Math.sin(t * 0.7 + i * 1.3) * 26 + (i % 5) * 22;
    ctx.beginPath();
    ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
