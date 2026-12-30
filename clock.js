'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const columns = 24;
const row = document.createElement('canvas');
let pitch, frame, lastSecond;

// Cache a single row. Every layer uses the same spacing and radius.
function resize() {
  pitch = Math.ceil(canvas.clientWidth * devicePixelRatio / 28);
  canvas.width = 28 * pitch;
  canvas.height = 58 * pitch;
  row.width = columns * pitch;
  row.height = pitch;
  const ink = row.getContext('2d');
  ink.fillStyle = 'white';
  for (let i = 0; i < columns; i++) {
    ink.beginPath();
    ink.arc((i + 0.5) * pitch, pitch / 2, 0.3875 * pitch, 0, 2 * Math.PI);
    ink.fill();
  }
}

function layers(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60) % 60;
  const hours = Math.floor(seconds / 3600) % 24;
  return [hours, minutes, 60 - minutes, seconds % 60, ms % 1000];
}

function paint(ms) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let bottom = 56;
  for (const count of layers(ms)) {
    if (!count) continue;
    const top = bottom - Math.ceil(count / columns);
    let remaining = count;
    for (let y = top; y < bottom; y++) {
      const width = Math.min(remaining, columns) * pitch;
      ctx.drawImage(row, 0, 0, width, pitch, 2 * pitch, y * pitch, width, pitch);
      remaining -= columns;
    }
    bottom = top - 1;
  }
  const second = Math.floor(ms / 1000);
  if (second !== lastSecond) {
    canvas.setAttribute('aria-label', 'TOWER ' + new Date(ms).toISOString().slice(11, 19) + ' UTC');
    lastSecond = second;
  }
}

function tick() {
  paint(Date.now());
  frame = requestAnimationFrame(tick);
}

function resume() {
  cancelAnimationFrame(frame);
  if (document.hidden) return;
  resize();
  tick();
}

document.addEventListener('visibilitychange', resume);
window.addEventListener('resize', resume);
window.addEventListener('pageshow', resume);
window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
resume();
