import { COLS, ROWS, riverCenter } from "./data.js";

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const a = hash(x0, y0);
  const b = hash(x0 + 1, y0);
  const c = hash(x0, y0 + 1);
  const d = hash(x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x, y) {
  return noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;
}

function rotateTile(x, y, turn = 0) {
  const t = ((turn % 4) + 4) % 4;
  if (t === 1) return { x: y, y: COLS - 1 - x };
  if (t === 2) return { x: COLS - 1 - x, y: ROWS - 1 - y };
  if (t === 3) return { x: ROWS - 1 - y, y: x };
  return { x, y };
}

function isoPoint(x, y, camX, camY, tilePx, originX, originY, turn = 0) {
  const spun = rotateTile(x, y, turn);
  const dx = spun.x - camX;
  const dy = spun.y - camY;
  return {
    x: originX + (dx - dy) * tilePx,
    y: originY + (dx + dy) * (tilePx / 2)
  };
}

function tileAt(city, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return city.tiles[y * COLS + x];
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function mixRgb(a, b, t) {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

function landRgb(tile, x, y) {
  const n = fbm(x * 0.35, y * 0.35);
  if (!tile) return [98, 132, 62];
  if (tile.terrain === "hill") return mixRgb([118, 108, 86], [148, 136, 108], n);
  if (tile.plaza) return mixRgb([196, 176, 132], [214, 194, 150], n);
  if (tile.terrain === "sand") return mixRgb([186, 158, 96], [210, 182, 118], n);
  if (tile.terrain === "fertile") return mixRgb([150, 132, 58], [176, 154, 70], n);
  if (tile.empty) return mixRgb([142, 138, 72], [162, 154, 84], n);
  if (tile.bush) return mixRgb([62, 104, 46], [78, 122, 52], n);
  if (tile.climate === "africa" || tile.climate === "desert") return mixRgb([168, 146, 78], [188, 164, 92], n);
  return mixRgb([86, 124, 52], [108, 146, 62], n);
}

function waterRgb(tile, x, y) {
  const n = fbm(x * 0.4, y * 0.55);
  if (tile?.waterKind === "sea") return mixRgb([24, 78, 112], [38, 108, 142], n);
  return mixRgb([36, 96, 124], [58, 128, 148], n);
}

function sampleField(city, fx, fy) {
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const corners = [
    [x0, y0, (1 - tx) * (1 - ty)],
    [x0 + 1, y0, tx * (1 - ty)],
    [x0, y0 + 1, (1 - tx) * ty],
    [x0 + 1, y0 + 1, tx * ty]
  ];
  let water = 0;
  let hill = 0;
  let land = [0, 0, 0];
  let wet = [0, 0, 0];
  let landW = 0;
  let waterW = 0;
  for (const [x, y, w] of corners) {
    const tile = tileAt(city, clamp(x, 0, COLS - 1), clamp(y, 0, ROWS - 1));
    if (tile?.terrain === "water") {
      water += w;
      const c = waterRgb(tile, x, y);
      wet[0] += c[0] * w;
      wet[1] += c[1] * w;
      wet[2] += c[2] * w;
      waterW += w;
    } else {
      const c = landRgb(tile, x, y);
      land[0] += c[0] * w;
      land[1] += c[1] * w;
      land[2] += c[2] * w;
      landW += w;
      if (tile?.terrain === "hill") hill += w;
    }
  }
  if (landW) {
    land = [land[0] / landW, land[1] / landW, land[2] / landW];
  } else land = [98, 132, 62];
  if (waterW) wet = [wet[0] / waterW, wet[1] / waterW, wet[2] / waterW];
  else wet = [36, 96, 124];
  return { water, hill, land, wet };
}

function terrainRgb(city, fx, fy) {
  const sample = sampleField(city, fx, fy);
  const grain = fbm(fx * 1.7, fy * 1.7);
  if (sample.water > 0.58) {
    const ripple = Math.sin(fx * 3.1 + fy * 1.7) * 10 + Math.sin(fx * 7.4 - fy * 4.2) * 5 + grain * 12;
    const depth = 0.88 + sample.water * 0.16;
    return [sample.wet[0] * depth + ripple * 0.25, sample.wet[1] * depth + ripple * 0.45, sample.wet[2] * depth + ripple];
  }
  if (sample.water > 0.28) {
    const t = (sample.water - 0.28) / 0.3;
    const bank = mixRgb(sample.land, [118, 102, 68], 0.55);
    let rgb = mixRgb(bank, sample.wet, t * t);
    if (sample.water > 0.46 && sample.water < 0.56) rgb = mixRgb(rgb, [214, 226, 214], 0.18);
    return rgb;
  }
  const tuft = Math.sin(fx * 9.2 + fy * 6.4) * 6 + Math.sin(fx * 3.3 - fy * 11.1) * 4;
  let rgb = [sample.land[0] + (grain - 0.5) * 18 + tuft * 0.3, sample.land[1] + (grain - 0.5) * 22 + tuft, sample.land[2] + (grain - 0.5) * 12];
  if (sample.hill > 0.2) {
    const shade = 0.74 + sample.hill * 0.32 + (fx - fy) * 0.01;
    rgb = [rgb[0] * shade + 12, rgb[1] * shade + 6, rgb[2] * shade + 2];
  }
  return rgb;
}

function unrotateTile(x, y, turn = 0) {
  const t = ((turn % 4) + 4) % 4;
  if (t === 1) return { x: COLS - 1 - y, y: x };
  if (t === 2) return { x: COLS - 1 - x, y: ROWS - 1 - y };
  if (t === 3) return { x: y, y: ROWS - 1 - x };
  return { x, y };
}

function paintTerrain(ctx, city, camX, camY, tilePx, originX, originY, turn = 0) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const scale = 2;
  const sw = Math.ceil(width / scale);
  const sh = Math.ceil(height / scale);
  const image = ctx.createImageData(sw, sh);
  const data = image.data;
  const half = tilePx / 2;
  for (let py = 0; py < sh; py += 1) {
    for (let px = 0; px < sw; px += 1) {
      const a = (px * scale - originX) / tilePx;
      const b = (py * scale - originY) / half;
      const spun = { x: camX + (a + b) / 2, y: camY + (b - a) / 2 };
      const world = unrotateTile(spun.x, spun.y, turn);
      const rgb = terrainRgb(city, world.x, world.y);
      const i = (py * sw + px) * 4;
      data[i] = clamp(rgb[0], 0, 255);
      data[i + 1] = clamp(rgb[1], 0, 255);
      data[i + 2] = clamp(rgb[2], 0, 255);
      data[i + 3] = 255;
    }
  }
  const buffer = paintTerrain.buffer || (paintTerrain.buffer = document.createElement("canvas"));
  buffer.width = sw;
  buffer.height = sh;
  buffer.getContext("2d").putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(buffer, 0, 0, width, height);
}

function drawTree(ctx, px, py, tilePx, kind, scale) {
  const s = tilePx * scale;
  ctx.fillStyle = "rgba(28, 42, 18, 0.28)";
  ctx.beginPath();
  ctx.ellipse(px + s * 0.08, py + s * 0.08, s * 0.28, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "cypress") {
    ctx.fillStyle = "#5a3a1c";
    ctx.fillRect(px - 1.4, py - s * 0.12, 2.8, s * 0.2);
    ctx.fillStyle = "#1f4a22";
    ctx.beginPath();
    ctx.moveTo(px, py - s * 0.78);
    ctx.lineTo(px + s * 0.16, py - s * 0.08);
    ctx.lineTo(px - s * 0.16, py - s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2f6a30";
    ctx.beginPath();
    ctx.moveTo(px, py - s * 0.7);
    ctx.lineTo(px + s * 0.1, py - s * 0.16);
    ctx.lineTo(px - s * 0.08, py - s * 0.16);
    ctx.closePath();
    ctx.fill();
    return;
  }
  ctx.fillStyle = "#5a3a1c";
  ctx.fillRect(px - 1.6, py - s * 0.1, 3.2, s * 0.22);
  const canopy = kind === "olive" ? "#6b7a38" : kind === "pine" ? "#245028" : "#2f6428";
  const light = kind === "olive" ? "#8a9a48" : kind === "pine" ? "#3a6e34" : "#4a8a38";
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.ellipse(px, py - s * 0.28, s * 0.28, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(px - s * 0.12, py - s * 0.22, s * 0.18, s * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(px + s * 0.12, py - s * 0.24, s * 0.16, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(px - s * 0.04, py - s * 0.36, s * 0.12, s * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRock(ctx, px, py, tilePx, n) {
  ctx.fillStyle = n > 0.5 ? "#8a8070" : "#746c5c";
  ctx.beginPath();
  ctx.moveTo(px - tilePx * 0.22, py);
  ctx.lineTo(px - tilePx * 0.08, py - tilePx * 0.28);
  ctx.lineTo(px + tilePx * 0.18, py - tilePx * 0.18);
  ctx.lineTo(px + tilePx * 0.24, py);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(px - tilePx * 0.08, py - tilePx * 0.28);
  ctx.lineTo(px + tilePx * 0.04, py - tilePx * 0.16);
  ctx.lineTo(px - tilePx * 0.02, py - tilePx * 0.12);
  ctx.closePath();
  ctx.fill();
}

function isoBox(ctx, px, py, tilePx, w, d, h, left, right, top) {
  const hw = tilePx * w;
  const hd = tilePx * d * 0.5;
  const hh = tilePx * h;
  ctx.fillStyle = left;
  ctx.beginPath();
  ctx.moveTo(px - hw, py);
  ctx.lineTo(px, py + hd);
  ctx.lineTo(px, py + hd - hh);
  ctx.lineTo(px - hw, py - hh);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = right;
  ctx.beginPath();
  ctx.moveTo(px + hw, py);
  ctx.lineTo(px, py + hd);
  ctx.lineTo(px, py + hd - hh);
  ctx.lineTo(px + hw, py - hh);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(px, py - hh - hd);
  ctx.lineTo(px + hw, py - hh);
  ctx.lineTo(px, py - hh + hd);
  ctx.lineTo(px - hw, py - hh);
  ctx.closePath();
  ctx.fill();
}

function drawRoof(ctx, px, py, tilePx, w, d, h, color) {
  const hw = tilePx * w;
  const hd = tilePx * d * 0.5;
  const base = py - tilePx * h;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(px, base - hd - tilePx * 0.22);
  ctx.lineTo(px + hw, base);
  ctx.lineTo(px, base + hd);
  ctx.lineTo(px - hw, base);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(90, 40, 20, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px - hw * 0.5, base - hd * 0.2);
  ctx.lineTo(px + hw * 0.15, base + hd * 0.35);
  ctx.stroke();
}

function drawWindows(ctx, px, py, tilePx, h) {
  ctx.fillStyle = "#3a2a1c";
  ctx.fillRect(px - tilePx * 0.18, py - tilePx * h * 0.55, tilePx * 0.08, tilePx * 0.1);
  ctx.fillRect(px + tilePx * 0.08, py - tilePx * h * 0.5, tilePx * 0.08, tilePx * 0.1);
}

function drawRoad(ctx, city, building, camX, camY, tilePx, originX, originY, turn = 0) {
  const p = isoPoint(building.x, building.y, camX, camY, tilePx, originX, originY, turn);
  const links = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ];
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const path = [];
  for (const [dx, dy] of links) {
    const other = city.buildings.find((b) => b.x === building.x + dx && b.y === building.y + dy && (b.type === "road" || b.type === "plaza"));
    if (!other) continue;
    path.push(isoPoint(other.x, other.y, camX, camY, tilePx, originX, originY, turn));
  }
  const drawStroke = (color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    if (!path.length) {
      ctx.moveTo(p.x - tilePx * 0.22, p.y);
      ctx.lineTo(p.x + tilePx * 0.22, p.y);
    } else {
      for (const q of path) {
        ctx.moveTo(p.x, p.y);
        ctx.lineTo((p.x + q.x) / 2, (p.y + q.y) / 2);
      }
    }
    ctx.stroke();
  };
  drawStroke("#5c5348", Math.max(9, tilePx * 0.4));
  drawStroke("#8d8374", Math.max(6, tilePx * 0.28));
  ctx.fillStyle = "rgba(62, 54, 44, 0.4)";
  for (let i = 0; i < 6; i += 1) {
    const n = hash(building.x + i * 0.7, building.y - i);
    ctx.beginPath();
    ctx.ellipse(p.x - tilePx * 0.12 + n * tilePx * 0.24, p.y - 3 + (i % 3) * 2, 2.2, 1.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarm(ctx, px, py, tilePx, crop) {
  ctx.fillStyle = crop === "vineyard" ? "#6a7a32" : crop === "olives" ? "#7a8440" : "#c2a24a";
  ctx.beginPath();
  ctx.ellipse(px, py, tilePx * 0.46, tilePx * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop === "wheat" ? "#e0c15a" : "#8a9a40";
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(px - tilePx * 0.32, py + i * tilePx * 0.06);
    ctx.lineTo(px + tilePx * 0.32, py + i * tilePx * 0.06);
    ctx.stroke();
  }
}

const BUILDING_DECOR = new Set(["hedge", "tallhedge", "shrub", "smalltree", "midtree", "talltree", "obelisk", "bust", "hunterstatue", "riderstatue", "chariotstatue", "wingedstatue", "bench", "milestone", "courtyard", "colonnade", "garden", "statue"]);

function drawBuilding(ctx, building, px, py, tilePx) {
  ctx.fillStyle = "rgba(28, 22, 14, 0.22)";
  ctx.beginPath();
  ctx.ellipse(px + 3, py + 4, tilePx * 0.34, tilePx * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  if (["wheat", "vegetables", "olives", "vineyard", "stables"].includes(building.type)) {
    drawFarm(ctx, px, py, tilePx, building.type);
    isoBox(ctx, px + tilePx * 0.18, py - tilePx * 0.04, tilePx, 0.16, 0.12, 0.18, "#c8b48a", "#b49a72", "#d8c49a");
    drawRoof(ctx, px + tilePx * 0.18, py - tilePx * 0.04, tilePx, 0.18, 0.14, 0.18, "#a24a2c");
    return;
  }
  if (building.type === "well") {
    ctx.fillStyle = "#8d8474";
    ctx.beginPath();
    ctx.ellipse(px, py, tilePx * 0.16, tilePx * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2f6f8f";
    ctx.beginPath();
    ctx.ellipse(px, py - 2, tilePx * 0.1, tilePx * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (building.type === "temple" || building.type === "shrine") {
    isoBox(ctx, px, py, tilePx, 0.34, 0.28, 0.28, "#e8dcc4", "#d4c4a4", "#f4ead4");
    ctx.fillStyle = "#f7f1e4";
    for (const ox of [-0.16, -0.05, 0.06, 0.17]) {
      ctx.fillRect(px + tilePx * ox, py - tilePx * 0.28, tilePx * 0.05, tilePx * 0.26);
    }
    drawRoof(ctx, px, py, tilePx, 0.38, 0.3, 0.3, "#c4922a");
    return;
  }
  if (BUILDING_DECOR.has(building.type)) {
    if (building.type.includes("tree") || building.type === "shrub" || building.type === "hedge" || building.type === "tallhedge") {
      drawTree(ctx, px, py, tilePx, building.type.includes("tree") ? "cypress" : "olive", building.type === "talltree" || building.type === "tallhedge" ? 1.1 : 0.7);
    } else {
      ctx.fillStyle = "#d8c49a";
      ctx.fillRect(px - tilePx * 0.08, py - tilePx * 0.28, tilePx * 0.16, tilePx * 0.28);
      ctx.fillStyle = "#c4922a";
      ctx.beginPath();
      ctx.arc(px, py - tilePx * 0.32, tilePx * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (building.type === "housing") {
    const level = building.level || 0;
    const tall = 0.26 + Math.min(level, 10) * 0.035;
    const wide = level >= 7 ? 0.36 : level >= 4 ? 0.32 : 0.28;
    const wallL = level >= 7 ? "#f3e6cc" : level >= 4 ? "#ead7b4" : "#e2cba4";
    const wallR = level >= 7 ? "#dcc8a4" : "#cbb48c";
    isoBox(ctx, px, py, tilePx, wide, 0.26, tall, wallL, wallR, "#efe0c0");
    drawRoof(ctx, px, py, tilePx, wide + 0.04, 0.28, tall, level >= 10 ? "#8e2f24" : level >= 7 ? "#a33b28" : "#b85a32");
    ctx.fillStyle = "#6a3a22";
    ctx.fillRect(px - tilePx * 0.04, py - tilePx * 0.08, tilePx * 0.08, tilePx * 0.12);
    drawWindows(ctx, px, py, tilePx, tall);
    if (level >= 4) {
      ctx.fillStyle = "#f7f1e4";
      ctx.fillRect(px - tilePx * 0.2, py - tilePx * tall * 0.72, tilePx * 0.05, tilePx * 0.16);
      ctx.fillRect(px + tilePx * 0.14, py - tilePx * tall * 0.68, tilePx * 0.05, tilePx * 0.16);
    }
    return;
  }
  if (building.type === "market") {
    isoBox(ctx, px, py, tilePx, 0.32, 0.24, 0.2, "#d8c49a", "#c4ae84", "#ead8b0");
    ctx.fillStyle = "#b85a32";
    ctx.beginPath();
    ctx.moveTo(px - tilePx * 0.34, py - tilePx * 0.2);
    ctx.lineTo(px, py - tilePx * 0.34);
    ctx.lineTo(px + tilePx * 0.34, py - tilePx * 0.2);
    ctx.lineTo(px, py - tilePx * 0.08);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (building.type === "granary" || building.type === "warehouse") {
    isoBox(ctx, px, py, tilePx, 0.34, 0.26, 0.3, "#c8b48a", "#b09870", "#dcc8a0");
    drawRoof(ctx, px, py, tilePx, 0.38, 0.28, 0.3, "#8a4a2c");
    return;
  }
  isoBox(ctx, px, py, tilePx, 0.28, 0.22, 0.26, "#e4d4b4", "#ccb894", "#f0e4cc");
  drawRoof(ctx, px, py, tilePx, 0.32, 0.24, 0.26, building.type === "forum" ? "#8a6a32" : "#6d5a3a");
}

export function paintCity(canvas, city, camX, camY, tilePx, selected, overlay = "none", turn = 0) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const originX = width / 2;
  const originY = tilePx * 0.8;
  paintTerrain(ctx, city, camX, camY, tilePx, originX, originY, turn);
  canvas.dataset.turn = String(turn);

  const span = Math.ceil(Math.max(width, height) / tilePx) + 10;
  const cells = [];
  for (let y = camY - 2; y < camY + span; y += 1) {
    for (let x = camX - span; x < camX + span; x += 1) {
      const tile = tileAt(city, x, y);
      if (!tile) continue;
      cells.push({ x, y, tile });
    }
  }
  cells.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);

  for (const cell of cells) {
    const p = isoPoint(cell.x, cell.y, camX, camY, tilePx, originX, originY, turn);
    if (p.x < -tilePx * 2 || p.y < -tilePx * 2 || p.x > width + tilePx * 2 || p.y > height + tilePx * 2) continue;
    if (cell.tile.terrain === "hill" && hash(cell.x, cell.y) > 0.35) drawRock(ctx, p.x, p.y, tilePx, hash(cell.x + 3, cell.y));
    if (cell.tile.bush && cell.tile.terrain !== "water") {
      const n = hash(cell.x, cell.y);
      const grove = fbm(cell.x * 0.18, cell.y * 0.18);
      if (n > 0.42 && grove > 0.38) {
        const count = grove > 0.62 ? 2 : 1;
        for (let i = 0; i < count; i += 1) {
          const ox = (hash(cell.x + 2 + i, cell.y) - 0.5) * tilePx * 0.7;
          const oy = (hash(cell.x, cell.y + 4 + i) - 0.5) * tilePx * 0.4;
          const kind = n > 0.84 ? "cypress" : n > 0.66 ? "olive" : n > 0.5 ? "pine" : "oak";
          drawTree(ctx, p.x + ox, p.y + oy, tilePx, kind, 0.62 + n * 0.55 + i * 0.08);
        }
      }
    } else if (!cell.tile.bush && cell.tile.terrain !== "water" && cell.tile.terrain !== "hill" && hash(cell.x, cell.y) > 0.78) {
      ctx.strokeStyle = "rgba(70, 110, 42, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x - 3, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 6, p.x + 3, p.y - 1);
      ctx.stroke();
    }
  }

  const roads = city.buildings.filter((b) => b.type === "road" || b.type === "plaza").sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const road of roads) drawRoad(ctx, city, road, camX, camY, tilePx, originX, originY, turn);

  const buildings = city.buildings.filter((b) => b.type !== "road" && b.type !== "plaza").sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const building of buildings) {
    const p = isoPoint(building.x, building.y, camX, camY, tilePx, originX, originY, turn);
    drawBuilding(ctx, building, p.x, p.y, tilePx);
  }

  if (overlay && overlay !== "none") {
    for (const house of city.buildings.filter((b) => b.type === "housing")) {
      const p = isoPoint(house.x, house.y, camX, camY, tilePx, originX, originY, turn);
      let ok = true;
      if (overlay === "water") ok = (house.services?.water || 0) > 0;
      if (overlay === "food") ok = (house.services?.food || 0) > 0;
      if (overlay === "religion") ok = (house.services?.religion || 0) > 0;
      if (overlay === "crime") ok = (city.crime || 0) < 5;
      if (overlay === "fire") ok = (city.risk || 0) < 4;
      ctx.fillStyle = ok ? "rgba(70, 150, 80, 0.35)" : "rgba(170, 50, 40, 0.4)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, tilePx * 0.28, tilePx * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const person of city.speakers || []) {
    const p = isoPoint(person.x, person.y, camX, camY, tilePx, originX, originY, turn);
    ctx.fillStyle = "#f4ead7";
    ctx.beginPath();
    ctx.arc(p.x + tilePx * 0.18, p.y - tilePx * 0.22, Math.max(3, tilePx * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3d2a1f";
    ctx.fillRect(p.x + tilePx * 0.15, p.y - tilePx * 0.16, Math.max(2, tilePx * 0.06), tilePx * 0.16);
  }

  if (selected) {
    const p = isoPoint(selected.x, selected.y, camX, camY, tilePx, originX, originY, turn);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - tilePx / 2);
    ctx.lineTo(p.x + tilePx, p.y);
    ctx.lineTo(p.x, p.y + tilePx / 2);
    ctx.lineTo(p.x - tilePx, p.y);
    ctx.closePath();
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
  const spun = { x: camX + (a + b) / 2, y: camY + (b - a) / 2 };
  const world = unrotateTile(spun.x, spun.y, Number(canvas.dataset.turn || 0));
  return { x: Math.round(world.x), y: Math.round(world.y) };
}

export function riverHint(y) {
  return riverCenter(y);
}
