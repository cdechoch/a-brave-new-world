// Shared helpers: static world, live state, RNG, formatting.
export const W = {};              // static world (map, sources, scenario)
export const S = { G: null };     // live game state holder
export const hooks = { notify() {}, news() {}, dirty() {}, popup() {}, peace() {}, over() {} };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const sum = a => { let s = 0; for (const x of a) s += x; return s; };
export function rnd() { const G = S.G; G.seed = (G.seed + 0x6D2B79F5) | 0; let t = Math.imul(G.seed ^ G.seed >>> 15, 1 | G.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
export const pick = a => a[Math.floor(rnd() * a.length)];
export const nid = () => S.G.next++;
export const day = () => Math.floor(S.G.hour / 24);
export const yearF = () => 2027 + S.G.hour / 8766;
export const dateOf = h => new Date(Date.UTC(2027, 0, 1) + h * 36e5);
const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtDate = (h, hr) => { const d = dateOf(h); return `${d.getUTCDate()} ${MO[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}` + (hr ? `, ${String(d.getUTCHours()).padStart(2, '0')}:00` : ''); };
export const num = (v, d = 0) => { const a = Math.abs(v); if (a >= 1e9) return (v / 1e9).toFixed(1) + 'B'; if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M'; if (a >= 1e4) return (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K'; return d ? v.toFixed(d) : Math.round(v).toLocaleString('en-US'); };
export const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
export const sgn = (v, d = 0) => (v > 0 ? '+' : '') + (d ? v.toFixed(d) : Math.round(v));
export const spct = (v, d = 0) => (v > 0 ? '+' : '') + (v * 100).toFixed(d) + '%';
export const C = t => S.G.C[t];
export const nm = t => S.G.C[t]?.name || t;
export function initWorld(world, sources, scenario) {
  const p = world.p, n = p.n.length;
  Object.assign(W, { raw: world, src: sources, scen: scenario, N: n, prov: p });
  W.nb = Array.from({ length: n }, () => []); W.nbSet = Array.from({ length: n }, () => new Set());
  const link = (a, b) => { W.nb[a].push(b); W.nb[b].push(a); W.nbSet[a].add(b); W.nbSet[b].add(a); };
  for (let i = 0; i < world.adj.length; i += 2) link(world.adj[i], world.adj[i + 1]);
  W.strait = new Set(); for (const [a, b] of world.strait) if (!W.nbSet[a].has(b)) { link(a, b); W.strait.add(a * 1e4 + b); W.strait.add(b * 1e4 + a); }
  W.river = new Set(); for (let i = 0; i < world.river.length; i += 2) { const a = world.river[i], b = world.river[i + 1]; W.river.add(a * 1e4 + b); W.river.add(b * 1e4 + a); }
  W.rail0 = {}; W.railNb = Array.from({ length: n }, () => []);
  for (let i = 0; i < world.rail.length; i += 3) { const a = world.rail[i], b = world.rail[i + 1]; W.rail0[a < b ? a * 1e4 + b : b * 1e4 + a] = world.rail[i + 2]; W.railNb[a].push(b); W.railNb[b].push(a); }
  W.sp = world.s.map(() => []); for (let i = 0; i < n; i++) W.sp[p.s[i]].push(i);
  W.sCoast = W.sp.map(l => l.some(i => p.z[i].length)); 
  W.lon = x => x / world.W * 360 - 180;
  const top = 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * 84 * Math.PI / 180));
  W.lat = y => (Math.atan(Math.exp((top - y / world.W * 2 * Math.PI) / 1.25)) - Math.PI / 4) / .4 * 180 / Math.PI;
  W.ll = p.x.map((x, i) => [W.lon(x), W.lat(p.y[i])]);
  W.dist = (a, b) => gc(W.ll[a], W.ll[b]);
  W.sc = W.sp.map(l => { const c = l.reduce((a, b) => p.vp[b] > p.vp[a] || (p.vp[b] === p.vp[a] && p.pop[b] > p.pop[a]) ? b : a, l[0]); return c; }); // state centre province
  W.sAdj = W.sp.map((l, s) => { const o = new Set(); for (const i of l) for (const j of W.nb[i]) if (p.s[j] !== s) o.add(p.s[j]); return [...o]; });
  // sea graph
  const ns = world.sea.length; W.sea = world.sea; W.seaNb = Array.from({ length: ns }, () => []); W.choke = {};
  for (const [a, b] of world.sadj) { W.seaNb[a].push(b); W.seaNb[b].push(a); }
  for (const [a, b, name, own] of world.chokes) W.choke[a < b ? a * 1e3 + b : b * 1e3 + a] = { name, own };
  W.zProv = Array.from({ length: ns }, () => []); for (let i = 0; i < n; i++) for (const z of p.z[i]) W.zProv[z].push(i);
}
export function gc([a, b], [c, d]) { const r = Math.PI / 180, x = Math.sin((d - b) * r / 2), y = Math.sin((c - a) * r / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(b * r) * Math.cos(d * r) * y * y)); }
export function initAirZones(str) {
  W.air = str.split('|').map(l => { const [n, a, b] = l.split(','); return { n, ll: [+a, +b] }; });
  const near = ll => { let b = 0, bd = 1e9; W.air.forEach((z, i) => { const d = gc(z.ll, ll); if (d < bd) { bd = d; b = i; } }); return b; };
  W.sAir = W.sc.map(i => near(W.ll[i])); W.zAir = W.sea.map(z => near([z.lon, z.lat]));
  W.airStates = W.air.map(() => []); W.sAir.forEach((z, s) => W.airStates[z].push(s));
}
export function seaPath(a, b, blocked) { // BFS over sea zones; blocked(zoneA, zoneB) can close straits
  if (a === b) return [a]; const prev = { [a]: -1 }, q = [a];
  while (q.length) { const u = q.shift(); for (const v of W.seaNb[u]) { if (v in prev || (blocked && blocked(u, v))) continue; prev[v] = u; if (v === b) { const r = [b]; let k = u; while (k !== -1) { r.push(k); k = prev[k]; } return r.reverse(); } q.push(v); } }
  return null;
}
