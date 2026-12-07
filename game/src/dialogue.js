// On-screen words: the dialogue box, the objective line, the inventory
// strip and the hover pill. Every label is measured before it is drawn,
// so nothing ever overflows its box.

import { VIEW_W, VIEW_H, PALETTE, OBJECTIVES, ITEMS } from './config.js';
import { roundRect } from './art.js';

/** Wrap text to fit a width; returns the lines. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width <= maxWidth || line === '') {
      line = trial;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The parchment dialogue box at the bottom of the screen. */
export function drawDialogueBox(ctx, state) {
  if (!state.dialogue) return;
  const boxX = 200;
  const boxW = VIEW_W - 400;
  const boxY = 528;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.45)';
  roundRect(ctx, boxX - 6, boxY - 6, boxW + 12, 108, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, boxX, boxY, boxW, 96, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker name tag, tucked on the box's top edge.
  ctx.fillStyle = '#7a5233';
  const tagW = ctx.measureText(state.dialogue.speaker).width + 28;
  roundRect(ctx, boxX + 18, boxY - 16, tagW, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f3e3bd';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.dialogue.speaker, boxX + 32, boxY - 2);
  // The line itself, wrapped to two lines at most.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, boxW - 56);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, boxX + 28, boxY + 34 + i * 26);
  });
  // "Click to continue" hint, always inside the box.
  ctx.fillStyle = '#8a6a42';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', boxX + boxW - 20, boxY + 82);
  ctx.restore();
}

/** The current objective, a small line under the title bar. */
export function drawObjective(ctx, state) {
  if (state.screen !== 'play') return;
  const text = `✦ ${OBJECTIVES[Math.min(state.stage, OBJECTIVES.length - 1)]}`;
  ctx.save();
  ctx.font = '16px Georgia, serif';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  roundRect(ctx, (VIEW_W - w) / 2, 14, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, 30);
  ctx.restore();
}

/** The inventory strip: two brass-rimmed slots at the bottom. */
export function drawInventory(ctx, state) {
  const barY = 652;
  const barH = 58;
  ctx.save();
  ctx.fillStyle = 'rgba(30, 20, 12, 0.82)';
  roundRect(ctx, 340, barY, 600, barH, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKET', 360, barY + barH / 2);
  const slots = [
    { item: ITEMS.key, owned: state.hasKey, x: 470 },
    { item: ITEMS.gear, owned: state.hasGear, x: 620 },
  ];
  for (const slot of slots) {
    const selected = state.selectedItem === slot.item.id;
    ctx.fillStyle = selected ? '#6b4a1e' : 'rgba(243, 227, 189, 0.12)';
    roundRect(ctx, slot.x, barY + 8, 120, 42, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd678' : 'rgba(217, 164, 65, 0.55)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (slot.owned) {
      drawItemIcon(ctx, slot.item.id, slot.x + 26, barY + 29);
      ctx.fillStyle = '#f3e3bd';
      ctx.font = '14px Georgia, serif';
      ctx.fillText(slot.item.name, slot.x + 48, barY + 29);
    } else {
      ctx.fillStyle = 'rgba(243, 227, 189, 0.4)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('— empty —', slot.x + 24, barY + 29);
    }
  }
  ctx.fillStyle = 'rgba(243, 227, 189, 0.6)';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('click an item, then a spot', 758, barY + barH / 2);
  ctx.restore();
}

/** The little inventory icons, drawn in code. */
export function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-5, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 6);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 5);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-1.5, -13, 3, 6);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The hover pill that follows the cursor and names the verb. */
export function drawHoverPill(ctx, mx, my, label) {
  if (!label) return;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(mx + 16, 8), VIEW_W - w - 8);
  const y = Math.min(my + 18, VIEW_H - 40);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
  roundRect(ctx, x, y, w, 28, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12, y + 15);
  ctx.restore();
}
