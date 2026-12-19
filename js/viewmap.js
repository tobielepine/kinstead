import { COLS, riverCenter } from "./data.js";

function hash(x, y) {
  return ((x * 374761393 + y * 668265263) >>> 0) / 4294967295;
}

function isoPoint(x, y, camX, camY, tilePx, originX, originY) {
  const dx = x - camX;
  const dy = y - camY;
  return {
    x: originX + (dx - dy) * tilePx,
    y: originY + (dx + dy) * (tilePx / 2)
  };
}

function diamond(ctx, px, py, tilePx) {
  ctx.beginPath();
  ctx.moveTo(px, py - tilePx / 2);
  ctx.lineTo(px + tilePx, py);
  ctx.lineTo(px, py + tilePx / 2);
  ctx.lineTo(px - tilePx, py);
  ctx.closePath();
}

function landColor(tile, x, y) {
  const n = hash(x, y);
  if (tile.terrain === "hill") return n > 0.5 ? "#8d8470" : "#7a7260";
  if (tile.plaza) return "#d7c39a";
  if (tile.terrain === "water") return n > 0.5 ? "#2f6f96" : "#2a648c";
  if (tile.bush) return n > 0.55 ? "#4a7a38" : "#4d7d3a";
  if (tile.terrain === "fertile") return n > 0.5 ? "#8f9a48" : "#8a9644";
  if (tile.empty) return n > 0.5 ? "#8d9a52" : "#88964e";
  return n > 0.5 ? "#6f9440" : "#6d923e";
}

function drawTree(ctx, px, py, tilePx, shrub) {
  ctx.fillStyle = shrub ? "#3d6b28" : "#24501c";
  ctx.beginPath();
  ctx.ellipse(px, py - tilePx * 0.15, tilePx * (shrub ? 0.28 : 0.22), tilePx * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!shrub) {
    ctx.fillStyle = "#5a3a1c";
    ctx.fillRect(px - 1.5, py - tilePx * 0.08, 3, tilePx * 0.16);
  }
}

function drawBuilding(ctx, building, px, py, tilePx) {
  if (building.type === "road") {
    ctx.fillStyle = "#8d8478";
    diamond(ctx, px, py, tilePx * 0.72);
    ctx.fill();
    return;
  }
  const wall = building.type === "housing" ? "#efe0c4" : "#f4ead7";
  const roof = building.type === "housing" ? "#b85a32" : building.type === "temple" ? "#c4922a" : "#6d5a3a";
  ctx.fillStyle = wall;
  ctx.fillRect(px - tilePx * 0.28, py - tilePx * 0.42, tilePx * 0.56, tilePx * 0.36);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(px - tilePx * 0.34, py - tilePx * 0.4);
  ctx.lineTo(px, py - tilePx * 0.68);
  ctx.lineTo(px + tilePx * 0.34, py - tilePx * 0.4);
  ctx.closePath();
  ctx.fill();
}

export function paintCity(canvas, city, camX, camY, tilePx, selected) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#6d8f3e";
  ctx.fillRect(0, 0, width, height);

  const originX = width / 2;
  const originY = tilePx;
  const span = Math.ceil(Math.max(width, height) / tilePx) + 8;
  const cells = [];
  for (let y = camY; y < camY + span; y += 1) {
    for (let x = camX - span; x < camX + span; x += 1) {
      if (x < 0 || y < 0 || x >= COLS || y >= COLS) continue;
      cells.push({ x, y, tile: city.tiles[y * COLS + x] });
    }
  }
  cells.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);

  for (const cell of cells) {
    const tile = cell.tile;
    if (!tile) continue;
    const p = isoPoint(cell.x, cell.y, camX, camY, tilePx, originX, originY);
    if (p.x < -tilePx * 2 || p.y < -tilePx * 2 || p.x > width + tilePx * 2 || p.y > height + tilePx * 2) continue;
    diamond(ctx, p.x, p.y, tilePx);
    ctx.fillStyle = landColor(tile, cell.x, cell.y);
    ctx.fill();
    if (tile.terrain === "water") {
      ctx.strokeStyle = "rgba(212, 236, 246, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x - tilePx * 0.35, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 3, p.x + tilePx * 0.35, p.y);
      ctx.stroke();
    }
  }

  for (const cell of cells) {
    const tile = cell.tile;
    if (!tile || tile.terrain === "water") continue;
    const p = isoPoint(cell.x, cell.y, camX, camY, tilePx, originX, originY);
    if (tile.bush) drawTree(ctx, p.x, p.y, tilePx, hash(cell.x, cell.y) > 0.45);
    if (tile.terrain === "hill") {
      ctx.fillStyle = "#9a9180";
      ctx.beginPath();
      ctx.moveTo(p.x - tilePx * 0.3, p.y);
      ctx.lineTo(p.x, p.y - tilePx * 0.35);
      ctx.lineTo(p.x + tilePx * 0.3, p.y);
      ctx.fill();
    }
  }

  const buildings = [...city.buildings].sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const building of buildings) {
    const p = isoPoint(building.x, building.y, camX, camY, tilePx, originX, originY);
    drawBuilding(ctx, building, p.x, p.y, tilePx);
  }

  if (selected) {
    const p = isoPoint(selected.x, selected.y, camX, camY, tilePx, originX, originY);
    diamond(ctx, p.x, p.y, tilePx);
    ctx.strokeStyle = "#fff8ec";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  canvas.dataset.originX = String(originX);
  canvas.dataset.originY = String(originY);
}

export function tileFromCanvas(canvas, event, camX, camY, tilePx) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const sx = (event.clientX - rect.left) * scaleX - Number(canvas.dataset.originX || 0);
  const sy = (event.clientY - rect.top) * scaleY - Number(canvas.dataset.originY || 0);
  const a = sx / tilePx;
  const b = sy / (tilePx / 2);
  const x = camX + Math.round((a + b) / 2);
  const y = camY + Math.round((b - a) / 2);
  return { x, y };
}

export function riverHint(y) {
  return riverCenter(y);
}
