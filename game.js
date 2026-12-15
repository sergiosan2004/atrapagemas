/* global fetch, localStorage */
// ATRAPAGEMAS - Firebase con partidas por codigo

const MAX_PLAYERS = Infinity;
const GRID_COLS = 7;
const GRID_ROWS = 7;

const FIREBASE_ROOT = 'https://atrapagemas-ea12d-default-rtdb.firebaseio.com';

const GEM_IMAGES = [
  { id: 1,  name: 'Arbol 1',    src: 'Gemas/Arbol1.png',    type: 1 },
  { id: 2,  name: 'Arbol 2',    src: 'Gemas/Arbol2.png',    type: 1 },
  { id: 3,  name: 'Arbol 3',    src: 'Gemas/Arbol3.png',    type: 1 },
  { id: 4,  name: 'Arbol 4',    src: 'Gemas/Arbol4.png',    type: 1 },
  { id: 5,  name: 'Arbol 5',    src: 'Gemas/Arbol5.png',    type: 1 },
  { id: 6,  name: 'Baston 1',   src: 'Gemas/Baston1.png',   type: 2 },
  { id: 7,  name: 'Baston 2',   src: 'Gemas/Baston2.png',   type: 2 },
  { id: 8,  name: 'Baston 3',   src: 'Gemas/Baston3.png',   type: 2 },
  { id: 9,  name: 'Baston 4',   src: 'Gemas/Baston4.png',   type: 2 },
  { id: 10, name: 'Baston 5',   src: 'Gemas/Baston5.png',   type: 2 },
  { id: 11, name: 'Campanas 1', src: 'Gemas/Campanas1.png', type: 3 },
  { id: 12, name: 'Campanas 2', src: 'Gemas/Campanas2.png', type: 3 },
  { id: 13, name: 'Campanas 3', src: 'Gemas/Campanas3.png', type: 3 },
  { id: 14, name: 'Campanas 4', src: 'Gemas/Campanas4.png', type: 3 },
  { id: 15, name: 'Campanas 5', src: 'Gemas/Campanas5.png', type: 3 },
  { id: 16, name: 'Galleta 1',  src: 'Gemas/Galleta1.png',  type: 4 },
  { id: 17, name: 'Galleta 2',  src: 'Gemas/Galleta2.png',  type: 4 },
  { id: 18, name: 'Galleta 3',  src: 'Gemas/Galleta3.png',  type: 4 },
  { id: 19, name: 'Galleta 4',  src: 'Gemas/Galleta4.png',  type: 4 },
  { id: 20, name: 'Galleta 5',  src: 'Gemas/Galleta5.png',  type: 4 },
  { id: 21, name: 'Jesus 1',    src: 'Gemas/Jesus1.png',    type: 5 },
  { id: 22, name: 'Jesus 2',    src: 'Gemas/Jesus2.png',    type: 5 },
  { id: 23, name: 'Jesus 3',    src: 'Gemas/Jesus3.png',    type: 5 },
  { id: 24, name: 'Jesus 4',    src: 'Gemas/Jesus4.png',    type: 5 },
  { id: 25, name: 'Jesus 5',    src: 'Gemas/Jesus5.png',    type: 5 },
  { id: 26, name: 'Regalo 1',   src: 'Gemas/regalo1.png',   type: 6 },
  { id: 27, name: 'Regalo 2',   src: 'Gemas/regalo2.png',   type: 6 },
  { id: 28, name: 'Regalo 3',   src: 'Gemas/regalo3.png',   type: 6 },
  { id: 29, name: 'Regalo 4',   src: 'Gemas/regalo4.png',   type: 6 },
  { id: 30, name: 'Regalo 5',   src: 'Gemas/regalo5.png',   type: 6 },
];

const GEM_CODES = {
  1:'1492',  2:'8374',  3:'2056',  4:'9182',  5:'4731',
  6:'5620',  7:'3819',  8:'7241',  9:'5093',  10:'2814',
  11:'6359', 12:'4920', 13:'8173', 14:'3054', 15:'9681',
  16:'1743', 17:'5260', 18:'8937', 19:'4125', 20:'7362',
  21:'6051', 22:'3498', 23:'1584', 24:'9237', 25:'7416',
  26:'2847', 27:'6193', 28:'7502', 29:'4681', 30:'3915'
};

function generateGrid() {
  const allIds = GEM_IMAGES.map(g => g.id);
  // Garantizar que todas las imagenes aparezcan al menos una vez
  const mustPlace = allIds.slice().sort(() => Math.random() - 0.5);
  const totalCells = GRID_ROWS * GRID_COLS;
  const cells = new Array(totalCells).fill(null);
  const positions = Array.from({ length: totalCells }, (_, i) => i).sort(() => Math.random() - 0.5);
  for (let i = 0; i < mustPlace.length && i < positions.length; i++) cells[positions[i]] = mustPlace[i];
  // Rellenar huecos sin repetir dentro de la misma fila
  for (let i = 0; i < totalCells; i++) {
    if (cells[i] !== null) continue;
    const row = Math.floor(i / GRID_COLS);
    const rowUsed = new Set();
    for (let c = 0; c < GRID_COLS; c++) { const v = cells[row * GRID_COLS + c]; if (v !== null) rowUsed.add(v); }
    const pool = allIds.filter(id => !rowUsed.has(id));
    cells[i] = (pool.length ? pool : allIds)[Math.floor(Math.random() * (pool.length || allIds.length))];
  }
  // Resolver duplicados en fila y barajar
  for (let r = 0; r < GRID_ROWS; r++) {
    const seen = new Set();
    for (let c = 0; c < GRID_COLS; c++) {
      const idx = r * GRID_COLS + c;
      if (!seen.has(cells[idx])) { seen.add(cells[idx]); continue; }
      const pool = allIds.filter(id => !seen.has(id));
      if (pool.length) { cells[idx] = pool[Math.floor(Math.random() * pool.length)]; seen.add(cells[idx]); }
    }
    const rowSlice = cells.slice(r * GRID_COLS, (r + 1) * GRID_COLS).sort(() => Math.random() - 0.5);
    for (let c = 0; c < GRID_COLS; c++) cells[r * GRID_COLS + c] = rowSlice[c];
  }
  const grid = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const id = cells[r * GRID_COLS + c];
      row.push({ gemId: id, revealed: false, code: GEM_CODES[id] });
    }
    grid.push(row);
  }
  return grid;
}

function gridSignature(grid) {
  return grid.flat().map(c => c.gemId).join(',');
}

function generateUniqueGrid(existingSignatures = new Set()) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const grid = generateGrid();
    const sig = gridSignature(grid);
    if (!existingSignatures.has(sig)) {
      existingSignatures.add(sig);
      return grid;
    }
  }
  const grid = generateGrid();
  existingSignatures.add(gridSignature(grid));
  return grid;
}

function timeAgo(ts) {
  if (!ts) return '-';
  const d = Math.floor((Date.now() - ts) / 1000);
  if (d < 60) return `hace ${d}s`;
  if (d < 3600) return `hace ${Math.floor(d/60)}m`;
  return `hace ${Math.floor(d/3600)}h`;
}

function generateGameCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function getGameCode() {
  const me = GameState.getMe();
  if (me && me.code) return me.code;
  return localStorage.getItem('atrapagemas_code') || '';
}

function gameBase() {
  const code = getGameCode();
  return `${FIREBASE_ROOT}/partidas/${code}`;
}

async function fbGet(path) {
  try {
    const base = gameBase();
    const url = path ? `${base}/${path}.json` : `${base}.json`;
    const r = await fetch(url);
    return await r.json();
  } catch { return null; }
}

async function fbSet(path, value) {
  try {
    const base = gameBase();
    const url = path ? `${base}/${path}.json` : `${base}.json`;
    await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
  } catch(e) { console.error('fbSet error', e); }
}

async function fbPatch(path, value) {
  try {
    const base = gameBase();
    const url = path ? `${base}/${path}.json` : `${base}.json`;
    await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
  } catch(e) { console.error('fbPatch error', e); }
}

async function fbDelete(path) {
  try {
    const base = gameBase();
    const url = path ? `${base}/${path}.json` : `${base}.json`;
    await fetch(url, { method: 'DELETE' });
  } catch(e) { console.error('fbDelete error', e); }
}

let cachedState = null;

async function fetchFullState() {
  const code = getGameCode();
  if (!code) {
    cachedState = { started: false, ended: false, startedAt: null, host: null, players: {}, log: [], code: '' };
    return cachedState;
  }
  const data = await fbGet('');
  if (!data) {
    cachedState = { started: false, ended: false, startedAt: null, host: null, players: {}, log: [], code };
  } else {
    cachedState = { ...data, code };
    if (!cachedState.players) cachedState.players = {};
    if (!cachedState.log) cachedState.log = [];
  }
  return cachedState;
}

function getPlayersArray(state) {
  if (!state || !state.players) return [];
  if (Array.isArray(state.players)) return state.players.filter(Boolean);
  return Object.keys(state.players)
    .sort((a,b) => Number(a) - Number(b))
    .map(k => state.players[k])
    .filter(Boolean);
}

setInterval(async () => {
  if (!getGameCode()) return;
  await fetchFullState();
  if (typeof refresh === 'function') refresh();
}, 1500);

const GameState = {
  get() {
    if (!cachedState) return { started: false, ended: false, startedAt: null, host: null, players: {}, log: [], code: getGameCode() };
    return cachedState;
  },
  getPlayers() { return getPlayersArray(this.get()); },
  getMe() {
    try { return JSON.parse(localStorage.getItem('atrapagemas_me')); }
    catch { return null; }
  },
  getCode() { return getGameCode(); },

  async createGame(hostName) {
    const code = generateGameCode();
    localStorage.setItem('atrapagemas_code', code);
    const grid = generateGrid();
    const state = {
      code,
      started: false,
      ended: false,
      startedAt: null,
      host: { name: hostName, createdAt: Date.now() },
      players: {
        0: { name: hostName, idx: 0, joinedAt: Date.now(), grid, score: 0, moves: 0, lastAction: null, isHost: true }
      },
      log: []
    };
    await fetch(`${FIREBASE_ROOT}/partidas/${code}.json`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state)
    });
    localStorage.setItem('atrapagemas_me', JSON.stringify({ role: 'player', name: hostName, idx: 0, code, isHost: true }));
    await this._logDirect(code, `Partida ${code} creada por ${hostName}`);
    await fetchFullState();
    return code;
  },

  async joinGame(code, name) {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return { ok: false, reason: 'missing_code' };
    const snap = await fetch(`${FIREBASE_ROOT}/partidas/${clean}.json`).then(r => r.json()).catch(() => null);
    if (!snap) return { ok: false, reason: 'not_found' };
    if (snap.ended) return { ok: false, reason: 'ended' };

    localStorage.setItem('atrapagemas_code', clean);
    cachedState = { ...snap, code: clean };

    const playersObj = snap.players || {};
    const playersArr = Object.keys(playersObj).sort((a,b)=>Number(a)-Number(b)).map(k=>playersObj[k]).filter(Boolean);
    const existingIdx = playersArr.findIndex(p => p && p.name === name);
    if (existingIdx !== -1) {
      const existing = playersArr[existingIdx];
      const isHost = !!(existing && existing.isHost) || (snap.host && snap.host.name === name);
      localStorage.setItem('atrapagemas_me', JSON.stringify({ role: 'player', name, idx: existingIdx, code: clean, isHost }));
      await fetchFullState();
      return { ok: true, idx: existingIdx, code: clean };
    }
    if (Number.isFinite(MAX_PLAYERS) && playersArr.length >= MAX_PLAYERS) return { ok: false, reason: 'full' };
    const idx = playersArr.length;
    const existingSigs = new Set(playersArr.map(p => p.grid ? gridSignature(p.grid) : '').filter(Boolean));
    const grid = generateUniqueGrid(existingSigs);
    const isHost = !!(snap.host && snap.host.name === name);
    await fbSet(`players/${idx}`, {
      name, idx, joinedAt: Date.now(), grid, score: 0, moves: 0, lastAction: null, isHost
    });
    await this._log(`${name} se unio como Jugador ${idx + 1}`);
    localStorage.setItem('atrapagemas_me', JSON.stringify({ role: 'player', name, idx, code: clean, isHost }));
    await fetchFullState();
    return { ok: true, idx, code: clean };
  },

  async startGame() {
    const players = getPlayersArray(cachedState);
    const sigs = new Set();
    for (const p of players) {
      const grid = generateUniqueGrid(sigs);
      await fbPatch(`players/${p.idx}`, { score: 0, moves: 0, lastAction: null, grid });
    }
    await fbPatch('', { started: true, ended: false, startedAt: Date.now() });
    await this._log('La partida ha comenzado');
    await fetchFullState();
  },

  async endGame() {
    const players = getPlayersArray(cachedState);
    const finalResults = players.map(p => ({
      name: p.name, score: p.score, moves: p.moves,
      revealed: p.grid ? p.grid.flat().filter(c => c.revealed).length : 0
    })).sort((a,b) => b.score - a.score);
    await this._log('La partida ha finalizado');
    await fbSet('', {
      code: getGameCode(), started: false, ended: true, startedAt: null,
      host: (cachedState && cachedState.host) || null,
      players: {}, log: (cachedState && cachedState.log) || [], finalResults
    });
    localStorage.removeItem('atrapagemas_me');
    // keep code so leaderboard can show? no, clear it
    localStorage.removeItem('atrapagemas_code');
    await fetchFullState();
  },

  async revealCell(playerIdx, row, col, inputCode) {
    const state = this.get();
    if (!state.started || state.ended) return false;
    const players = getPlayersArray(state);
    const player = players[playerIdx];
    if (!player || !player.grid) return false;

    let activeRow = -1;
    for (let r = 0; r < GRID_ROWS; r++) {
      if (!player.grid[r].every(c => c.revealed)) { activeRow = r; break; }
    }
    if (activeRow === -1 || row !== activeRow) return false;
    const cell = player.grid[row][col];
    if (cell.revealed) return false;
    if (inputCode !== cell.code) return false;

    const newGrid = JSON.parse(JSON.stringify(player.grid));
    newGrid[row][col].revealed = true;
    newGrid[row][col].code = null;
    let newScore = (player.score || 0) + 10;
    const rowComplete = newGrid[row].every(c => c.revealed);
    if (rowComplete) newScore += 25;
    const gem = GEM_IMAGES.find(g => g.id === cell.gemId);

    await fbSet(`players/${playerIdx}`, {
      ...player, grid: newGrid, score: newScore, moves: (player.moves || 0) + 1,
      lastAction: { row, col, ts: Date.now() }
    });
    await this._log(`${player.name} desbloqueo "${gem.name}" (fila ${row + 1})`);
    if (rowComplete) await this._log(`${player.name} completo la fila ${row + 1} (+25 bonus)`);
    await fetchFullState();
    return true;
  },

  async _log(msg) {
    const code = getGameCode();
    if (!code) return;
    await this._logDirect(code, msg);
  },
  async _logDirect(code, msg) {
    try {
      const base = `${FIREBASE_ROOT}/partidas/${code}`;
      const current = await fetch(`${base}/log.json`).then(r=>r.json()).catch(()=>null) || [];
      const logs = Array.isArray(current) ? current : Object.values(current);
      logs.unshift({ msg, ts: Date.now() });
      if (logs.length > 150) logs.length = 150;
      await fetch(`${base}/log.json`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(logs)});
    } catch(e) { console.error('log error', e); }
  }
};

// auto-load state when code is present
if (getGameCode()) fetchFullState();
