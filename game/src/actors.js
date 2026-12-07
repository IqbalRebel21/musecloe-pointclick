// The two people in the workshop: Wren, who walks, and Master Aldous,
// who sits at the bench and remembers. Both are drawn in code, sized to
// read by silhouette at a glance.

import { FLOOR_Y } from './config.js';

/** Wren, the apprentice: green apron, red bun, boots. Faces left or right.
 * Drawn 15% larger than life so she reads by silhouette when shrunk. */
export function drawWren(ctx, x, dir, walkPhase, walking) {
  const y = FLOOR_Y;
  const bob = walking ? Math.sin(walkPhase * 10) * 3 : Math.sin(walkPhase) * 1;
  const legSwing = walking ? Math.sin(walkPhase * 10) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(1.15, 1.15);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots and legs.
  ctx.fillStyle = '#4a2e1c';
  ctx.fillRect(-14 + legSwing, -34, 11, 32);
  ctx.fillRect(4 - legSwing, -34, 11, 32);
  ctx.fillStyle = '#2e1c10';
  ctx.fillRect(-16 + legSwing, -6, 15, 7);
  ctx.fillRect(2 - legSwing, -6, 15, 7);
  // Green dress and apron.
  ctx.fillStyle = '#3f7a4a';
  ctx.beginPath();
  ctx.moveTo(-20, -34);
  ctx.lineTo(20, -34);
  ctx.lineTo(26, -96);
  ctx.lineTo(-26, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-14, -40);
  ctx.lineTo(14, -40);
  ctx.lineTo(18, -92);
  ctx.lineTo(-18, -92);
  ctx.closePath();
  ctx.fill();
  // Arms: one swings while walking, the other holds a small satchel.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -88);
  ctx.lineTo(-26 - legSwing * 0.5, -58);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -88);
  ctx.lineTo(24 + legSwing * 0.5, -60);
  ctx.stroke();
  ctx.fillStyle = '#8a5f38';
  ctx.fillRect(18, -62, 16, 18);
  // Head, hair bun, face.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b03a2a';
  ctx.beginPath();
  ctx.arc(0, -118, 17, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4, -132, 9, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and a smile, facing the walk direction.
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(7, -114, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(6, -105, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** Master Aldous, seated at the bench: white beard, cap, glasses, apron. */
export function drawAldous(ctx, t, talking) {
  const x = 420;
  const y = FLOOR_Y;
  const nod = talking ? Math.sin(t * 6) * 2 : Math.sin(t * 0.8) * 0.8;
  ctx.save();
  ctx.translate(x, y);
  // Stool.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(-26, -52, 52, 10);
  ctx.fillRect(-20, -42, 8, 42);
  ctx.fillRect(12, -42, 8, 42);
  // Body: brown coat, cream apron.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-34, -52);
  ctx.lineTo(34, -52);
  ctx.lineTo(40, -140);
  ctx.lineTo(-40, -140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-22, -56);
  ctx.lineTo(22, -56);
  ctx.lineTo(26, -136);
  ctx.lineTo(-26, -136);
  ctx.closePath();
  ctx.fill();
  // Arms resting on the bench edge.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -128);
  ctx.lineTo(-52, -96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, -128);
  ctx.lineTo(50, -100);
  ctx.stroke();
  // Head with cap, beard and glasses.
  ctx.save();
  ctx.translate(0, -158 + nod);
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6b8a';
  ctx.beginPath();
  ctx.arc(0, -8, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-21, -10, 42, 6);
  // White beard.
  ctx.fillStyle = '#f0ead8';
  ctx.beginPath();
  ctx.moveTo(-18, 2);
  ctx.lineTo(18, 2);
  ctx.lineTo(10, 44);
  ctx.lineTo(-10, 44);
  ctx.closePath();
  ctx.fill();
  // Glasses.
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-8, -4, 6, 0, Math.PI * 2);
  ctx.arc(8, -4, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.lineTo(2, -4);
  ctx.stroke();
  // Eyes behind the glasses.
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(-8, -4, 1.8, 0, Math.PI * 2);
  ctx.arc(8, -4, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
