function svg(inner) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
}

const PANEL_ICONS = {
  overlay: `<rect x="10" y="14" width="44" height="36" rx="3" fill="#efe2c4" stroke="#5a3a1c" stroke-width="3"/><path d="M14 40c8-10 14-4 20-12 6 6 10 2 16 8" fill="none" stroke="#3d7a4a" stroke-width="3"/>`,
  hide: `<path d="M24 16l20 16-20 16" fill="none" stroke="#2a2118" stroke-width="5" stroke-linecap="round"/>`,
  advisors: `<circle cx="24" cy="24" r="8" fill="#c4922a"/><circle cx="40" cy="26" r="7" fill="#b85a32"/><path d="M12 50c2-12 22-12 24 0M34 50c2-10 18-10 20 0" fill="#6b4c8a"/>`,
  empire: `<circle cx="32" cy="32" r="18" fill="#2f6f8f"/><path d="M18 32h28M32 16c8 8 8 24 0 32M32 16c-8 8-8 24 0 32" fill="none" stroke="#f4ead7" stroke-width="2"/>`,
  mission: `<rect x="16" y="12" width="32" height="40" rx="2" fill="#f4ead7" stroke="#5a3a1c" stroke-width="3"/><path d="M22 24h20M22 32h20M22 40h12" stroke="#8a5a2b" stroke-width="2"/>`,
  rotl: `<path d="M40 18a16 16 0 1 0 6 14" fill="none" stroke="#2a2118" stroke-width="4"/><path d="M40 12v12h-12" fill="none" stroke="#2a2118" stroke-width="4"/>`,
  rotr: `<path d="M24 18a16 16 0 1 1-6 14" fill="none" stroke="#2a2118" stroke-width="4"/><path d="M24 12v12h12" fill="none" stroke="#2a2118" stroke-width="4"/>`,
  north: `<circle cx="32" cy="34" r="16" fill="#efe2c4" stroke="#5a3a1c" stroke-width="3"/><path d="M32 18v20" stroke="#9b2f2f" stroke-width="4"/><path d="M32 14l5 8h-10z" fill="#9b2f2f"/>`,
  housing: `<path d="M12 34l20-16 20 16v18H12z" fill="#e6d2ae" stroke="#5a3a1c" stroke-width="2"/><path d="M10 34l22-18 22 18" fill="#b85a32"/>`,
  clear: `<path d="M18 46l20-28 8 6-20 28z" fill="#8a6234"/><path d="M36 16l12 8" stroke="#3d7a4a" stroke-width="4"/>`,
  roads: `<path d="M14 48c8-20 28-20 36 0" fill="none" stroke="#6d6458" stroke-width="8"/><path d="M18 46c6-14 22-14 28 0" fill="none" stroke="#c4b49a" stroke-width="3"/>`,
  water: `<path d="M32 12c10 14 16 20 16 28a16 16 0 1 1-32 0c0-8 6-14 16-28z" fill="#2f6f8f"/>`,
  health: `<rect x="26" y="12" width="12" height="40" fill="#f4ead7"/><rect x="12" y="26" width="40" height="12" fill="#f4ead7"/><rect x="28" y="14" width="8" height="36" fill="#9b2f2f"/><rect x="14" y="28" width="36" height="8" fill="#9b2f2f"/>`,
  religion: `<path d="M12 30h40v22H12z" fill="#efe2c4"/><path d="M10 30l22-16 22 16" fill="#c4922a"/><rect x="28" y="36" width="8" height="16" fill="#5a3a1c"/>`,
  schools: `<rect x="12" y="18" width="40" height="30" fill="#f4ead7" stroke="#5a3a1c" stroke-width="2"/><path d="M18 26h28M18 34h20" stroke="#2f6f8f" stroke-width="2"/>`,
  shows: `<ellipse cx="32" cy="36" rx="18" ry="12" fill="#b85a32"/><circle cx="32" cy="24" r="8" fill="#f4ead7"/>`,
  forum: `<rect x="10" y="40" width="44" height="8" fill="#c4a46a"/><rect x="16" y="22" width="6" height="18" fill="#efe2c4"/><rect x="29" y="22" width="6" height="18" fill="#efe2c4"/><rect x="42" y="22" width="6" height="18" fill="#efe2c4"/><path d="M12 22h40l-4-8H16z" fill="#8a6a32"/>`,
  works: `<circle cx="32" cy="32" r="10" fill="none" stroke="#5a3a1c" stroke-width="4"/><path d="M32 12v8M32 44v8M12 32h8M44 32h8M18 18l6 6M40 40l6 6M46 18l-6 6M24 40l-6 6" stroke="#5a3a1c" stroke-width="3"/>`,
  army: `<path d="M32 10l18 8v14c0 12-8 20-18 24-10-4-18-12-18-24V18z" fill="#6b4c8a"/><path d="M32 18v24" stroke="#f4ead7" stroke-width="3"/>`,
  industry: `<rect x="12" y="28" width="40" height="22" fill="#8a6234"/><path d="M16 28V18h10v10M34 28V14h12v14" fill="#5a3a1c"/>`,
  farms: `<path d="M16 46c4-16 8-16 12 0M28 46c4-18 8-18 12 0M40 46c4-14 8-14 10 0" fill="none" stroke="#c4a032" stroke-width="3"/><path d="M12 48h40" stroke="#6b4420" stroke-width="3"/>`,
  decor: `<rect x="28" y="28" width="8" height="22" fill="#d8c49a"/><circle cx="32" cy="20" r="8" fill="#c4922a"/>`,
  undo: `<path d="M22 24h18a12 12 0 1 1 0 24H24" fill="none" stroke="#2a2118" stroke-width="4"/><path d="M22 16v16H8" fill="none" stroke="#2a2118" stroke-width="4"/>`,
  news: `<rect x="16" y="12" width="32" height="40" rx="2" fill="#f4ead7" stroke="#5a3a1c" stroke-width="3"/><path d="M22 24h20M22 32h16M22 40h18" stroke="#8a5a2b" stroke-width="2"/>`,
  turn: `<path d="M20 32a12 12 0 1 0 4-9" fill="none" stroke="#2a2118" stroke-width="4"/><path d="M18 16v12h12" fill="none" stroke="#2a2118" stroke-width="4"/>`,
  end: `<circle cx="32" cy="32" r="16" fill="#c4922a"/><path d="M32 20v14l8 6" fill="none" stroke="#2a2118" stroke-width="3"/>`
};

export function panelIcon(name) {
  return svg(PANEL_ICONS[name] || PANEL_ICONS.overlay);
}

function dirt() {
  return "";
}

function bushArt(tile = {}) {
  const n = ((tile.x || 0) * 17 + (tile.y || 0) * 31) % 5;
  const shift = ((tile.x || 0) * 13 + (tile.y || 0) * 7) % 9;
  const clumps = [
    `<ellipse cx="${18 + shift}" cy="40" rx="16" ry="12" fill="#2f6424"/><ellipse cx="${34 + (shift % 4)}" cy="34" rx="14" ry="11" fill="#3d7a2c"/>`,
    `<ellipse cx="22" cy="${36 + (shift % 5)}" rx="12" ry="14" fill="#27581f"/><ellipse cx="42" cy="42" rx="15" ry="10" fill="#468536"/>`,
    `<ellipse cx="30" cy="38" rx="20" ry="13" fill="#356e28"/><circle cx="${16 + shift}" cy="30" r="7" fill="#2a5c22"/>`,
    `<ellipse cx="16" cy="44" rx="11" ry="9" fill="#3f7a2c"/><ellipse cx="40" cy="32" rx="13" ry="12" fill="#2d5a22"/><ellipse cx="50" cy="46" rx="8" ry="7" fill="#4a8a38"/>`,
    `<path d="M4 52c8-20 18-24 26-12 6-14 20-12 24 2 8 2 8 12 0 14H8z" fill="#2d5a22"/><ellipse cx="28" cy="36" rx="10" ry="8" fill="#458434"/>`
  ];
  const berry = n % 2 === 0 ? `<circle cx="${20 + shift}" cy="32" r="2" fill="#c43b32"/>` : `<circle cx="${38 - (shift % 5)}" cy="28" r="1.8" fill="#e0b13a"/>`;
  return svg(`${clumps[n]}${berry}<path d="M${10 + n} 54h10" stroke="#3d6b28" stroke-width="2"/>`);
}

function emptyArt() {
  return svg(`
    ${dirt("#d7c48a")}
    <path d="M8 46c8-4 14 2 22-2s14 3 26-1" stroke="#c2a86a" stroke-width="2" fill="none"/>
    <circle cx="16" cy="22" r="2" fill="#c2a86a"/>
    <circle cx="40" cy="30" r="1.6" fill="#b89960"/>
    <circle cx="50" cy="18" r="2" fill="#c2a86a"/>
    <path d="M22 28c2-6 6-6 8 0" stroke="#8faf62" stroke-width="2" fill="none"/>
  `);
}

function riverArt() {
  return svg(`
    <path d="M18 0c8 12-6 20 4 32s-8 20 2 32" fill="none" stroke="#d4f1fb" stroke-width="4"/>
    <path d="M40 0c-6 14 8 22-2 34s6 18-2 30" fill="none" stroke="#8fd0e6" stroke-width="3"/>
    <ellipse cx="32" cy="20" rx="8" ry="3" fill="#bfe6f4"/>
  `);
}

function clearedArt() {
  return svg(`
    ${dirt("#c4a066")}
    <ellipse cx="18" cy="46" rx="7" ry="4" fill="#8a6234"/>
    <ellipse cx="18" cy="44" rx="5" ry="2.5" fill="#d8b57a"/>
    <path d="M16 44v-8M20 44v-6" stroke="#6b4420" stroke-width="2"/>
    <ellipse cx="42" cy="38" rx="6" ry="3.5" fill="#8a6234"/>
    <path d="M40 38v-7" stroke="#6b4420" stroke-width="2"/>
    <path d="M8 22c10 4 16-2 24 2s16-3 24 1" stroke="#a67c45" stroke-width="2" fill="none"/>
    <path d="M28 52l8-10 4 3" stroke="#7a5a32" stroke-width="2" fill="none"/>
    <circle cx="50" cy="50" r="2" fill="#8a6234"/>
  `);
}

function fertileArt() {
  return svg(`
    ${dirt("#b8924a")}
    <path d="M6 18h52M6 28h52M6 38h52M6 48h52" stroke="#e0c15a" stroke-width="4"/>
    <path d="M10 16v36M22 16v36M34 16v36M46 16v36" stroke="#d4b04a" stroke-width="1.5"/>
    <path d="M12 18c2-6 4-6 6 0M24 28c2-6 4-6 6 0M36 38c2-6 4-6 6 0" stroke="#f0d878" stroke-width="1.5" fill="none"/>
  `);
}

function waterArt() {
  return svg(`
    <path d="M-2 18c8 8 16-8 24 0s16-8 24 0 16-8 22 0" fill="none" stroke="#d4f1fb" stroke-width="3"/>
    <path d="M-2 32c8 8 16-8 24 0s16-8 24 0 16-8 22 0" fill="none" stroke="#9fd4ea" stroke-width="3"/>
    <path d="M-2 46c8 8 16-8 24 0s16-8 24 0 16-8 22 0" fill="none" stroke="#6fb8d4" stroke-width="3"/>
    <ellipse cx="48" cy="14" rx="6" ry="2" fill="#bfe6f4"/>
  `);
}

function hillArt() {
  return svg(`
    ${dirt("#a8b56e")}
    <path d="M2 54 L20 16 L34 38 L46 20 L62 54 Z" fill="#7d6a4c"/>
    <path d="M20 16 L26 28 L16 30 Z" fill="#efe6d2"/>
    <path d="M46 20 L50 30 L42 30 Z" fill="#d9d0bc"/>
    <path d="M8 54h48" stroke="#5c4d3e" stroke-width="2"/>
  `);
}

function ruinArt() {
  return svg(`
    ${dirt("#b39a72")}
    <rect x="10" y="30" width="9" height="22" fill="#8a8172"/>
    <rect x="27" y="16" width="9" height="36" fill="#9c9284"/>
    <rect x="45" y="34" width="9" height="18" fill="#746c60"/>
    <rect x="8" y="26" width="13" height="5" fill="#5f584e"/>
    <rect x="25" y="12" width="13" height="5" fill="#5f584e"/>
    <path d="M30 16l6 10" stroke="#5f584e" stroke-width="2"/>
    <rect x="14" y="50" width="36" height="4" fill="#6f675c"/>
  `);
}

function plazaArt() {
  return svg(`
    <rect x="4" y="4" width="56" height="56" fill="#cbb48a" stroke="#7a6240" stroke-width="2"/>
    <path d="M4 20h56M4 44h56M20 4v56M44 4v56" stroke="#b89a68" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="12" fill="#6aa8c0" stroke="#efe6d2" stroke-width="2"/>
    <circle cx="32" cy="32" r="4" fill="#eaf7fb"/>
    <path d="M32 20v-6M32 44v6" stroke="#d7f1fb" stroke-width="2"/>
    <rect x="8" y="8" width="6" height="6" fill="#8a7048"/>
    <rect x="50" y="50" width="6" height="6" fill="#8a7048"/>
  `);
}

function roadArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="0" y="16" width="64" height="32" fill="#7d7568"/>
    <rect x="16" y="0" width="32" height="64" fill="#7d7568"/>
    <rect x="2" y="20" width="10" height="8" rx="1" fill="#9a9184"/>
    <rect x="16" y="20" width="10" height="8" rx="1" fill="#8d8478"/>
    <rect x="30" y="20" width="10" height="8" rx="1" fill="#9a9184"/>
    <rect x="44" y="20" width="10" height="8" rx="1" fill="#8d8478"/>
    <rect x="20" y="4" width="10" height="8" rx="1" fill="#9a9184"/>
    <rect x="34" y="4" width="10" height="8" rx="1" fill="#8d8478"/>
    <rect x="20" y="36" width="10" height="8" rx="1" fill="#8d8478"/>
    <rect x="34" y="36" width="10" height="8" rx="1" fill="#9a9184"/>
    <rect x="20" y="50" width="10" height="8" rx="1" fill="#9a9184"/>
    <rect x="34" y="50" width="10" height="8" rx="1" fill="#8d8478"/>
  `);
}

function houseArt(level = 0) {
  const base = dirt("#c4a066");
  if (level <= 0) {
    return svg(`${base}
      <path d="M10 48 L32 20 L54 48 Z" fill="#d2b07a" stroke="#6b4420" stroke-width="2"/>
      <path d="M32 20 L32 48" stroke="#6b4420" stroke-width="2"/>
      <path d="M18 48h28" stroke="#8a6234" stroke-width="2"/>
      <path d="M14 50 L8 56M50 50 L56 56" stroke="#6b4420" stroke-width="2"/>`);
  }
  if (level === 1) {
    return svg(`${base}
      <path d="M6 50 L32 14 L58 50 Z" fill="#c9a36a" stroke="#6b4420" stroke-width="2"/>
      <path d="M16 50 L32 24 L48 50 Z" fill="#efe0b8"/>
      <path d="M32 14 L32 50" stroke="#6b4420" stroke-width="2"/>
      <path d="M8 52 L2 58M56 52 L62 58" stroke="#6b4420" stroke-width="2"/>`);
  }
  if (level === 2) {
    return svg(`${base}
      <path d="M12 50 V32 L34 22 L52 32 V50 Z" fill="#b08958" stroke="#5c3a1c" stroke-width="2"/>
      <path d="M10 34 L34 18 L54 34" fill="#8a5a2b"/>
      <rect x="28" y="38" width="8" height="12" fill="#5c3a1c"/>`);
  }
  if (level === 3) {
    return svg(`${base}
      <rect x="10" y="30" width="44" height="22" fill="#c49a62" stroke="#5c3a1c" stroke-width="2"/>
      <path d="M6 32 L32 12 L58 32 Z" fill="#8a5a2b"/>
      <rect x="16" y="36" width="8" height="8" fill="#efe6d2"/>
      <rect x="40" y="36" width="8" height="8" fill="#efe6d2"/>
      <rect x="28" y="38" width="8" height="14" fill="#5c3a1c"/>`);
  }
  if (level === 4) {
    return svg(`${base}
      <rect x="12" y="28" width="40" height="24" fill="#d8b48a" stroke="#6b4420" stroke-width="2"/>
      <path d="M8 30 L32 12 L56 30 Z" fill="#a14b2a"/>
      <rect x="18" y="34" width="8" height="8" fill="#7eb0c4"/>
      <rect x="38" y="34" width="8" height="8" fill="#7eb0c4"/>
      <rect x="28" y="38" width="8" height="14" fill="#6b4420"/>`);
  }
  if (level === 5) {
    return svg(`${base}
      <rect x="12" y="26" width="40" height="26" fill="#f0e2c8" stroke="#6b4420" stroke-width="2"/>
      <path d="M8 28 L32 10 L56 28 Z" fill="#b85a32"/>
      <rect x="18" y="32" width="8" height="8" fill="#7eb0c4"/>
      <rect x="38" y="32" width="8" height="8" fill="#7eb0c4"/>
      <rect x="28" y="36" width="8" height="16" fill="#6b4c8a"/>
      <rect x="14" y="48" width="36" height="4" fill="#c9a36a"/>`);
  }
  if (level === 6) {
    return svg(`${base}
      <rect x="10" y="16" width="44" height="38" fill="#efe6d2" stroke="#5c4d3e" stroke-width="2"/>
      <rect x="10" y="16" width="44" height="8" fill="#9b2f2f"/>
      <rect x="16" y="28" width="8" height="8" fill="#7eb0c4"/>
      <rect x="28" y="28" width="8" height="8" fill="#7eb0c4"/>
      <rect x="40" y="28" width="8" height="8" fill="#7eb0c4"/>
      <rect x="16" y="40" width="8" height="8" fill="#7eb0c4"/>
      <rect x="40" y="40" width="8" height="8" fill="#7eb0c4"/>
      <rect x="28" y="40" width="8" height="14" fill="#3f5f8a"/>`);
  }
  if (level === 7) {
    return svg(`${base}
      <rect x="8" y="24" width="48" height="30" fill="#fff8ec" stroke="#8a7048" stroke-width="2"/>
      <path d="M6 26 L32 8 L58 26 Z" fill="#9b2f2f"/>
      <rect x="14" y="32" width="6" height="22" fill="#d8c39a"/>
      <rect x="44" y="32" width="6" height="22" fill="#d8c39a"/>
      <rect x="28" y="36" width="8" height="18" fill="#3f5f8a"/>
      <rect x="22" y="30" width="8" height="8" fill="#7eb0c4"/>
      <rect x="34" y="30" width="8" height="8" fill="#7eb0c4"/>`);
  }
  return svg(`${base}
    <rect x="6" y="22" width="52" height="32" fill="#fffdf6" stroke="#c4922a" stroke-width="2"/>
    <path d="M4 24 L32 6 L60 24 Z" fill="#c4922a"/>
    <rect x="12" y="30" width="5" height="24" fill="#efe6d2"/>
    <rect x="24" y="30" width="5" height="24" fill="#efe6d2"/>
    <rect x="36" y="30" width="5" height="24" fill="#efe6d2"/>
    <rect x="48" y="30" width="5" height="24" fill="#efe6d2"/>
    <rect x="28" y="36" width="8" height="18" fill="#3f5f8a"/>
    <circle cx="32" cy="16" r="3" fill="#fff8ec"/>`);
}

function wheatArt() {
  return svg(`
    ${dirt("#c9a24a")}
    <rect x="6" y="10" width="52" height="46" fill="#b8923e"/>
    <path d="M12 50 V18 M22 50 V16 M32 50 V18 M42 50 V16 M52 50 V18" stroke="#f0d878" stroke-width="3"/>
    <path d="M12 20c-4-6 4-8 4-2M22 18c-4-6 4-8 4-2M32 20c-4-6 4-8 4-2M42 18c-4-6 4-8 4-2" stroke="#f6e7a8" stroke-width="2" fill="none"/>
  `);
}

function oliveArt() {
  return svg(`
    ${dirt("#b7c48a")}
    <rect x="18" y="40" width="6" height="14" fill="#6b4420"/>
    <rect x="40" y="38" width="6" height="16" fill="#6b4420"/>
    <ellipse cx="21" cy="30" rx="12" ry="14" fill="#3f6b2c"/>
    <ellipse cx="43" cy="28" rx="12" ry="14" fill="#4f7a32"/>
    <circle cx="18" cy="28" r="2" fill="#2a2118"/>
    <circle cx="44" cy="26" r="2" fill="#2a2118"/>
    <circle cx="24" cy="34" r="2" fill="#2a2118"/>
  `);
}

function pitArt() {
  return svg(`
    ${dirt("#c4a066")}
    <ellipse cx="32" cy="40" rx="22" ry="14" fill="#6b3a22"/>
    <ellipse cx="32" cy="36" rx="16" ry="9" fill="#b85a32"/>
    <path d="M18 28 L14 16 M46 28 L50 16" stroke="#8a5a2b" stroke-width="3"/>
    <rect x="12" y="12" width="8" height="6" fill="#8a8172"/>
  `);
}

function timberArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="38" width="48" height="9" rx="4" fill="#8a5a2b"/>
    <rect x="12" y="27" width="44" height="9" rx="4" fill="#a56b34"/>
    <rect x="10" y="16" width="40" height="9" rx="4" fill="#8a5a2b"/>
    <circle cx="14" cy="42" r="4" fill="#e0c090"/>
    <circle cx="50" cy="31" r="4" fill="#e0c090"/>
    <circle cx="16" cy="20" r="4" fill="#e0c090"/>
  `);
}

function factoryShell(body, extra) {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="26" width="40" height="28" fill="${body}" stroke="#3d2a1f" stroke-width="2"/>
    <rect x="42" y="10" width="10" height="24" fill="#5c4d3e"/>
    <path d="M44 10c2-6 8-6 8 0" fill="#9aa3a8"/>
    ${extra}
  `);
}

function potteryArt() {
  return factoryShell("#b85a32", `
    <ellipse cx="22" cy="42" rx="7" ry="8" fill="#efe0b8"/>
    <ellipse cx="34" cy="44" rx="6" ry="7" fill="#f4ead7"/>
    <rect x="14" y="30" width="8" height="6" fill="#7eb0c4"/>
  `);
}

function furnitureArt() {
  return factoryShell("#8a5a2b", `
    <rect x="14" y="40" width="22" height="4" fill="#e0c090"/>
    <rect x="16" y="44" width="3" height="8" fill="#e0c090"/>
    <rect x="31" y="44" width="3" height="8" fill="#e0c090"/>
    <rect x="18" y="32" width="14" height="8" fill="#d8b48a"/>
  `);
}

function oilArt() {
  return factoryShell("#c4922a", `
    <circle cx="24" cy="42" r="8" fill="#efe6d2"/>
    <circle cx="24" cy="42" r="3" fill="#8a5a2b"/>
    <rect x="34" y="36" width="8" height="12" fill="#e0c15a"/>
  `);
}

function weaponArt() {
  return factoryShell("#5c4d3e", `
    <rect x="14" y="42" width="22" height="6" fill="#8a8172"/>
    <path d="M20 42 L34 28" stroke="#d9d0bc" stroke-width="3"/>
    <rect x="32" y="26" width="8" height="4" fill="#c4922a"/>
  `);
}

function ironArt() {
  return svg(`
    ${dirt("#8d7a58")}
    <path d="M8 52 L20 22 L44 22 L56 52 Z" fill="#5c4d3e"/>
    <path d="M22 52 L32 30 L42 52 Z" fill="#2a2118"/>
    <rect x="40" y="40" width="14" height="8" fill="#8a8172"/>
    <circle cx="44" cy="50" r="3" fill="#3d2a1f"/>
    <circle cx="52" cy="50" r="3" fill="#3d2a1f"/>
  `);
}

function granaryArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="14" y="22" width="36" height="32" fill="#d2b07a" stroke="#6b4420" stroke-width="2"/>
    <path d="M10 24 L32 8 L54 24 Z" fill="#8a5a2b"/>
    <path d="M20 30h24M20 38h24M20 46h24" stroke="#e0c15a" stroke-width="3"/>
    <rect x="28" y="40" width="8" height="14" fill="#6b4420"/>
  `);
}

function warehouseArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="24" width="48" height="30" fill="#c9a36a" stroke="#5c3a1c" stroke-width="2"/>
    <path d="M6 26 L32 10 L58 26 Z" fill="#6b4420"/>
    <rect x="14" y="32" width="12" height="12" fill="#8a5a2b"/>
    <rect x="38" y="32" width="12" height="12" fill="#8a5a2b"/>
    <rect x="28" y="38" width="8" height="16" fill="#3d2a1f"/>
  `);
}

function marketArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="6" y="30" width="52" height="24" fill="#efe0b8" stroke="#6b4420" stroke-width="2"/>
    <path d="M4 30h56l-6-14H10z" fill="#b85a32"/>
    <path d="M10 16h10v14H10zM24 16h10v14H24zM38 16h10v14H38z" fill="#efe6d2"/>
    <rect x="12" y="36" width="10" height="10" fill="#e0c15a"/>
    <rect x="27" y="36" width="10" height="10" fill="#7eb0c4"/>
    <rect x="42" y="36" width="10" height="10" fill="#d4543a"/>
  `);
}

function wellArt(fountain) {
  return svg(`
    ${dirt("#c4a066")}
    <ellipse cx="32" cy="44" rx="18" ry="9" fill="#7a7368"/>
    <ellipse cx="32" cy="40" rx="13" ry="6" fill="#3f8fb0"/>
    ${fountain
      ? `<path d="M32 16 v18" stroke="#d7f1fb" stroke-width="3"/><circle cx="32" cy="14" r="5" fill="#d7f1fb"/><path d="M24 22c4 6 12 6 16 0" stroke="#9fd4ea" stroke-width="2" fill="none"/>`
      : `<rect x="18" y="18" width="4" height="20" fill="#6b4420"/><rect x="42" y="18" width="4" height="20" fill="#6b4420"/><rect x="16" y="16" width="32" height="4" fill="#6b4420"/><path d="M32 20 v12" stroke="#c9a36a" stroke-width="2"/>`}
  `);
}

function gardenArt() {
  return svg(`
    ${dirt("#6f9a48")}
    <path d="M32 8 v48" stroke="#c4a066" stroke-width="6"/>
    <path d="M8 32 h48" stroke="#c4a066" stroke-width="6"/>
    <circle cx="18" cy="18" r="7" fill="#d4543a"/>
    <circle cx="46" cy="18" r="7" fill="#e0b13a"/>
    <circle cx="18" cy="46" r="7" fill="#c46bb0"/>
    <circle cx="46" cy="46" r="7" fill="#f4ead7"/>
    <circle cx="18" cy="18" r="2" fill="#fff8ec"/>
    <circle cx="46" cy="18" r="2" fill="#fff8ec"/>
  `);
}

function templeArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="28" width="48" height="24" fill="#f4ead7" stroke="#8a7048" stroke-width="2"/>
    <path d="M4 28 L32 10 L60 28 Z" fill="#c4922a"/>
    <rect x="14" y="32" width="5" height="20" fill="#d8c39a"/>
    <rect x="24" y="32" width="5" height="20" fill="#d8c39a"/>
    <rect x="35" y="32" width="5" height="20" fill="#d8c39a"/>
    <rect x="45" y="32" width="5" height="20" fill="#d8c39a"/>
    <rect x="10" y="50" width="44" height="4" fill="#cbb48a"/>
  `);
}

function theaterArt(arena) {
  return svg(`
    ${dirt("#c4a066")}
    <ellipse cx="32" cy="36" rx="${arena ? 26 : 22}" ry="16" fill="#d8c39a" stroke="#6b4420" stroke-width="2"/>
    <ellipse cx="32" cy="38" rx="${arena ? 14 : 10}" ry="8" fill="#8a7048"/>
    <path d="M10 36 a22 14 0 0 1 44 0" fill="none" stroke="#b85a32" stroke-width="4"/>
    <path d="M14 32 a18 10 0 0 1 36 0" fill="none" stroke="#efe6d2" stroke-width="2"/>
  `);
}

function prefectureArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="12" y="24" width="40" height="28" fill="#3f5f8a" stroke="#1f2f48" stroke-width="2"/>
    <path d="M10 26 L32 10 L54 26 Z" fill="#2a2118"/>
    <rect x="28" y="36" width="8" height="16" fill="#efe6d2"/>
    <circle cx="32" cy="20" r="4" fill="#c4922a"/>
  `);
}

function schoolArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="10" y="26" width="44" height="26" fill="#3d7a4a" stroke="#1f3f28" stroke-width="2"/>
    <path d="M8 28 L32 12 L56 28 Z" fill="#2f5a24"/>
    <rect x="16" y="32" width="10" height="8" fill="#efe6d2"/>
    <rect x="38" y="32" width="10" height="8" fill="#efe6d2"/>
    <rect x="28" y="38" width="8" height="14" fill="#f4ead7"/>
  `);
}

function bathArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="24" width="48" height="28" rx="4" fill="#7eb0c4" stroke="#2f6f8f" stroke-width="2"/>
    <ellipse cx="32" cy="40" rx="16" ry="8" fill="#d7f1fb"/>
    <path d="M20 28c4-8 8-8 12 0M32 28c4-8 8-8 12 0" stroke="#eaf7fb" stroke-width="2" fill="none"/>
  `);
}

function clinicArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="12" y="22" width="40" height="30" fill="#fff8ec" stroke="#9b2f2f" stroke-width="2"/>
    <rect x="28" y="28" width="8" height="18" fill="#9b2f2f"/>
    <rect x="22" y="34" width="20" height="6" fill="#9b2f2f"/>
  `);
}

function forumArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="26" width="48" height="26" fill="#e8d7b0" stroke="#8a7048" stroke-width="2"/>
    <path d="M6 28 L32 12 L58 28 Z" fill="#8a7048"/>
    <rect x="14" y="32" width="5" height="20" fill="#cbb48a"/>
    <rect x="29" y="32" width="5" height="20" fill="#cbb48a"/>
    <rect x="44" y="32" width="5" height="20" fill="#cbb48a"/>
  `);
}

function vineyardArt() {
  return svg(`
    ${dirt("#b7c48a")}
    <path d="M10 50 V22 M22 50 V18 M34 50 V22 M46 50 V18 M54 50 V24" stroke="#6b4420" stroke-width="3"/>
    <circle cx="14" cy="28" r="4" fill="#6b4c8a"/>
    <circle cx="26" cy="24" r="4" fill="#6b4c8a"/>
    <circle cx="38" cy="30" r="4" fill="#5a3d78"/>
    <circle cx="48" cy="24" r="4" fill="#6b4c8a"/>
    <path d="M8 50h48" stroke="#3f6b2c" stroke-width="3"/>
  `);
}

function wineArt() {
  return factoryShell("#6b4c8a", `
    <ellipse cx="22" cy="42" rx="6" ry="9" fill="#8a2f4a"/>
    <rect x="32" y="34" width="8" height="14" fill="#c9a36a"/>
    <circle cx="36" cy="32" r="3" fill="#8a2f4a"/>
  `);
}

function artStudioArt() {
  return factoryShell("#c46bb0", `
    <rect x="14" y="32" width="16" height="14" fill="#efe6d2"/>
    <circle cx="22" cy="39" r="4" fill="#d4543a"/>
    <path d="M34 46 L40 30" stroke="#2a2118" stroke-width="2"/>
  `);
}

function ironworksArt() {
  return factoryShell("#6f675c", `
    <rect x="14" y="40" width="20" height="6" fill="#8a8172"/>
    <path d="M18 40 L30 28" stroke="#d9d0bc" stroke-width="3"/>
    <circle cx="34" cy="42" r="4" fill="#c4922a"/>
  `);
}

function dockArt() {
  return svg(`
    <rect x="0" y="28" width="64" height="10" fill="#8a5a2b"/>
    <rect x="8" y="38" width="6" height="18" fill="#6b4420"/>
    <rect x="28" y="38" width="6" height="18" fill="#6b4420"/>
    <rect x="48" y="38" width="6" height="18" fill="#6b4420"/>
    <path d="M18 22 h20 l-4 8 h-12 z" fill="#efe6d2"/>
    <path d="M28 14 v10" stroke="#5c4d3e" stroke-width="2"/>
  `);
}

function wharfArt() {
  return svg(`
    <rect x="0" y="30" width="64" height="12" fill="#a56b34"/>
    <rect x="10" y="42" width="5" height="14" fill="#6b4420"/>
    <rect x="48" y="42" width="5" height="14" fill="#6b4420"/>
    <ellipse cx="24" cy="22" rx="10" ry="5" fill="#d9d0bc"/>
    <path d="M34 22 l8 -3" stroke="#5c4d3e" stroke-width="2"/>
    <rect x="40" y="18" width="10" height="8" fill="#c9a36a"/>
  `);
}

function stablesArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="26" width="48" height="26" fill="#c9a36a" stroke="#6b4420" stroke-width="2"/>
    <path d="M6 28 L32 12 L58 28 Z" fill="#8a5a2b"/>
    <rect x="14" y="34" width="12" height="18" fill="#5c3a1c"/>
    <rect x="38" y="34" width="12" height="18" fill="#5c3a1c"/>
    <ellipse cx="32" cy="48" rx="8" ry="4" fill="#8a5a2b"/>
  `);
}

function fortArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="10" y="24" width="44" height="30" fill="#7a7368" stroke="#2a2118" stroke-width="2"/>
    <rect x="8" y="16" width="10" height="14" fill="#5c4d3e"/>
    <rect x="46" y="16" width="10" height="14" fill="#5c4d3e"/>
    <rect x="27" y="12" width="10" height="16" fill="#5c4d3e"/>
    <rect x="28" y="38" width="8" height="16" fill="#2a2118"/>
    <path d="M32 12 v-6" stroke="#9b2f2f" stroke-width="2"/>
  `);
}

function navyArt() {
  return svg(`
    <rect x="6" y="34" width="52" height="16" fill="#8a5a2b"/>
    <path d="M12 34 L32 16 L52 34 Z" fill="#efe6d2"/>
    <path d="M32 16 v18" stroke="#5c4d3e" stroke-width="2"/>
    <rect x="4" y="48" width="56" height="8" fill="#6b4420"/>
  `);
}

function barracksArt() {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="8" y="26" width="48" height="26" fill="#5c4d3e" stroke="#2a2118" stroke-width="2"/>
    <path d="M6 28 L32 12 L58 28 Z" fill="#9b2f2f"/>
    <rect x="16" y="34" width="8" height="8" fill="#efe6d2"/>
    <rect x="40" y="34" width="8" height="8" fill="#efe6d2"/>
    <path d="M30 50 L34 34 L38 50" fill="#c4922a"/>
  `);
}

function civicArt(color, roof) {
  return svg(`
    ${dirt("#c4a066")}
    <rect x="12" y="26" width="40" height="26" fill="${color}" stroke="#3d2a1f" stroke-width="2"/>
    <path d="M10 28 L32 12 L54 28 Z" fill="${roof}"/>
    <rect x="28" y="36" width="8" height="16" fill="#2a2118"/>
    <rect x="16" y="32" width="8" height="8" fill="#efe6d2"/>
    <rect x="40" y="32" width="8" height="8" fill="#efe6d2"/>
  `);
}

const BUILDING_ART = {
  road: roadArt,
  housing: (b) => houseArt(b.level || 0),
  wheat: wheatArt,
  olives: oliveArt,
  claypit: pitArt,
  timberyard: timberArt,
  ironmine: ironArt,
  pottery: potteryArt,
  furniture: furnitureArt,
  vineyard: vineyardArt,
  wineworks: wineArt,
  artstudio: artStudioArt,
  ironworks: ironworksArt,
  dock: dockArt,
  wharf: wharfArt,
  stables: stablesArt,
  fort: fortArt,
  navyyard: navyArt,
  oilworks: oilArt,
  weaponsmith: weaponArt,
  granary: granaryArt,
  warehouse: warehouseArt,
  market: marketArt,
  well: () => wellArt(false),
  fountain: () => wellArt(true),
  prefecture: prefectureArt,
  engineer: () => civicArt("#8a7048", "#5c4d3e"),
  temple: templeArt,
  actor: () => civicArt("#6b4c8a", "#3d2a1f"),
  theater: () => theaterArt(false),
  gladiator: () => civicArt("#9b2f2f", "#3d2a1f"),
  amphitheater: () => theaterArt(true),
  school: schoolArt,
  library: () => civicArt("#2f6f8f", "#1f3f52"),
  barber: () => civicArt("#efe6d2", "#b85a32"),
  baths: bathArt,
  clinic: clinicArt,
  hospital: clinicArt,
  forum: forumArt,
  senate: forumArt,
  garden: gardenArt,
  barracks: barracksArt,
  caravan: caravanArt
};

function caravanArt() {
  return svg(`
    <ellipse cx="22" cy="40" rx="12" ry="8" fill="#c4a066"/>
    <ellipse cx="42" cy="38" rx="12" ry="8" fill="#b8924a"/>
    <circle cx="16" cy="46" r="3" fill="#5c4d3e"/>
    <circle cx="28" cy="46" r="3" fill="#5c4d3e"/>
    <circle cx="36" cy="44" r="3" fill="#5c4d3e"/>
    <circle cx="48" cy="44" r="3" fill="#5c4d3e"/>
    <path d="M18 32c2-8 8-10 12-4" stroke="#8a6234" stroke-width="3" fill="none"/>
    <path d="M38 30c2-8 8-10 12-4" stroke="#8a6234" stroke-width="3" fill="none"/>
    <rect x="28" y="22" width="10" height="8" fill="#9b2f2f"/>
  `);
}

const GROUND = {
  water: "#2f7fa3",
  river: "#2a6f96",
  sea: "#2f7fa3",
  hill: "#a8b56e",
  fertile: "#b8924a",
  grass: "#c4a066",
  bush: "#5f8a3c",
  empty: "#d7c48a",
  plaza: "#d7c39a",
  plain: "#8faf62",
  desert: "#d2b277",
  cleared: "#c4a066"
};

function tileFill(tile) {
  if (!tile) return GROUND.grass;
  if (tile.terrain === "water") return tile.waterKind === "sea" ? GROUND.sea : GROUND.river;
  if (tile.terrain === "hill") return GROUND.hill;
  if (tile.plaza) return GROUND.plaza;
  if (tile.bush) return "#5f8a3c";
  if (tile.empty) return GROUND.empty;
  if (tile.terrain === "fertile") return "#6f9a48";
  return "#6a9440";
}

export function cityGroundSvg(city, camX, camY, visCols, visRows, tilePx) {
  const w = visCols * tilePx;
  const h = visRows * tilePx;
  const parts = [`<rect width="${w}" height="${h}" fill="#5f8a3c"/>`];
  const river = [];
  for (let y = camY; y < camY + visRows; y += 1) {
    for (let x = camX; x < camX + visCols; x += 1) {
      const tile = city.tiles[y * 162 + x];
      if (!tile || tile.bush || tile.empty || (tile.terrain === "fertile" && !tile.plaza)) continue;
      const px = (x - camX) * tilePx;
      const py = (y - camY) * tilePx;
      parts.push(`<rect x="${px - 1}" y="${py - 1}" width="${tilePx + 2}" height="${tilePx + 2}" fill="${tileFill(tile)}"/>`);
      if (tile.terrain === "water" && tile.waterKind !== "sea") {
        river.push([px + tilePx / 2, py + tilePx / 2]);
      }
    }
  }
  if (river.length) {
    const byRow = new Map();
    for (const [px, py] of river) {
      const row = Math.round(py);
      if (!byRow.has(row)) byRow.set(row, []);
      byRow.get(row).push(px);
    }
    const centers = [...byRow.entries()].sort((a, b) => a[0] - b[0]).map(([py, xs]) => [xs.reduce((s, n) => s + n, 0) / xs.length, py]);
    const line = centers.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
    parts.push(`<polyline points="${line}" fill="none" stroke="#d4f1fb" stroke-width="${Math.max(3, tilePx * 0.18)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  return `<svg class="map-ground" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${parts.join("")}</svg>`;
}

export function worldGroundSvg(terrainAt, camX, camY, visCols, visRows, tilePx, cols, rows) {
  const parts = [];
  for (let y = camY; y < Math.min(rows, camY + visRows); y += 1) {
    for (let x = camX; x < Math.min(cols, camX + visCols); x += 1) {
      const kind = terrainAt(x, y);
      const fill = GROUND[kind] || GROUND.plain;
      parts.push(`<rect x="${(x - camX) * tilePx}" y="${(y - camY) * tilePx}" width="${tilePx + 0.6}" height="${tilePx + 0.6}" fill="${fill}"/>`);
    }
  }
  const w = visCols * tilePx;
  const h = visRows * tilePx;
  return `<svg class="map-ground" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${parts.join("")}</svg>`;
}

export function tileArt(tile, building) {
  if (building) {
    const draw = BUILDING_ART[building.type];
    return draw ? draw(building) : civicArt("#c9a36a", "#8a5a2b");
  }
  if (tile.siteId && !tile.explored) return ruinArt();
  if (tile.terrain === "water") return "";
  if (tile.terrain === "hill") return hillArt();
  if (tile.plaza) return plazaArt();
  if (tile.bush) return bushArt(tile);
  if (tile.empty) return emptyArt();
  if (tile.terrain === "fertile") return fertileArt();
  return emptyArt();
}
