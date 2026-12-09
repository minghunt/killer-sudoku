/* Killer Sudoku engine: seeded generator + solver with cage constraints.
   Pure functions; works in the browser (window.KS) and in Node (module.exports). */
(function (root) {
  'use strict';
  const ROW = new Int8Array(81), COL = new Int8Array(81), BOX = new Int8Array(81);
  for (let i = 0; i < 81; i++) {
    ROW[i] = (i / 9) | 0; COL[i] = i % 9; BOX[i] = ((ROW[i] / 3) | 0) * 3 + ((COL[i] / 3) | 0);
  }
  const UNITS = [];
  for (let u = 0; u < 9; u++) {
    UNITS.push([...Array(9)].map((_, k) => u * 9 + k));
    UNITS.push([...Array(9)].map((_, k) => k * 9 + u));
    const r0 = ((u / 3) | 0) * 3, c0 = (u % 3) * 3;
    UNITS.push([...Array(9)].map((_, k) => (r0 + ((k / 3) | 0)) * 9 + c0 + (k % 3)));
  }
  const PEERS = [...Array(81)].map((_, i) => {
    const s = new Set();
    for (let j = 0; j < 81; j++) if (j !== i && (ROW[j] === ROW[i] || COL[j] === COL[i] || BOX[j] === BOX[i])) s.add(j);
    return [...s];
  });
  const POP = new Uint8Array(512);
  for (let m = 1; m < 512; m++) POP[m] = POP[m & (m - 1)] + 1;
  // COMBOS[k][s]: every set of k distinct digits (bitmask, bit d-1 = digit d) summing to s
  const COMBOS = [...Array(10)].map(() => [...Array(46)].map(() => []));
  for (let m = 1; m < 512; m++) {
    let s = 0; for (let d = 0; d < 9; d++) if (m >> d & 1) s += d + 1;
    COMBOS[POP[m]][s].push(m);
  }
  const ADJ = [...Array(81)].map((_, i) => {
    const r = ROW[i], c = COL[i], a = [];
    if (r > 0) a.push(i - 9); if (r < 8) a.push(i + 9); if (c > 0) a.push(i - 1); if (c < 8) a.push(i + 1);
    return a;
  });

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function shuffle(a, R) {
    for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function fullGrid(R) {
    const g = new Int8Array(81), rm = new Int16Array(9), cm = new Int16Array(9), bm = new Int16Array(9);
    const order = [...Array(81).keys()];
    function rec(p) {
      if (p === 81) return true;
      const i = order[p], used = rm[ROW[i]] | cm[COL[i]] | bm[BOX[i]];
      for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], R)) {
        const b = 1 << (d - 1);
        if (used & b) continue;
        g[i] = d; rm[ROW[i]] |= b; cm[COL[i]] |= b; bm[BOX[i]] |= b;
        if (rec(p + 1)) return true;
        g[i] = 0; rm[ROW[i]] ^= b; cm[COL[i]] ^= b; bm[BOX[i]] ^= b;
      }
      return false;
    }
    rec(0);
    return g;
  }

  /* Count solutions (up to `limit`). cages: [{cells:[...], sum}], givens: Int8Array(81) or null.
     Constraint propagation (naked + hidden singles, cage combos) with MRV branching. */
  function countSolutions(cages, givens, limit, maxNodes) {
    const nc = cages.length, cageOf = new Int16Array(81).fill(-1);
    const size = new Int8Array(nc), total = new Int8Array(nc);
    cages.forEach((c, ci) => { size[ci] = c.cells.length; total[ci] = c.sum; c.cells.forEach(i => (cageOf[i] = ci)); });
    const g = new Int8Array(81), rm = new Int16Array(9), cm = new Int16Array(9), bm = new Int16Array(9);
    const cu = new Int16Array(nc), cs = new Int16Array(nc), cf = new Int8Array(nc);
    const trail = [];
    const cand = new Int16Array(81), callow = new Int16Array(nc);
    let found = 0, first = null, nodes = 0, aborted = false;

    function cageAllowed(ci) {
      if (ci < 0) return 511;
      const k = size[ci] - cf[ci], s = total[ci] - cs[ci];
      if (k <= 0 || s < 1 || s > 45) return 0;
      let u = 0; const L = COMBOS[k][s];
      for (let j = 0; j < L.length; j++) if (!(L[j] & cu[ci])) u |= L[j];
      return u;
    }
    function place(i, d) {
      const b = 1 << (d - 1), ci = cageOf[i];
      if ((rm[ROW[i]] | cm[COL[i]] | bm[BOX[i]]) & b) return false;
      if (!(cageAllowed(ci) & b)) return false;
      g[i] = d; rm[ROW[i]] |= b; cm[COL[i]] |= b; bm[BOX[i]] |= b;
      if (ci >= 0) { cu[ci] |= b; cs[ci] += d; cf[ci]++; }
      trail.push(i);
      return true;
    }
    function undoTo(n) {
      while (trail.length > n) {
        const i = trail.pop(), d = g[i], b = 1 << (d - 1), ci = cageOf[i];
        g[i] = 0; rm[ROW[i]] ^= b; cm[COL[i]] ^= b; bm[BOX[i]] ^= b;
        if (ci >= 0) { cu[ci] ^= b; cs[ci] -= d; cf[ci]--; }
      }
    }
    function propagate() {
      for (;;) {
        let changed = false;
        for (let ci = 0; ci < nc; ci++) callow[ci] = cageAllowed(ci);
        for (let i = 0; i < 81; i++) {
          if (g[i]) { cand[i] = 0; continue; }
          const ci = cageOf[i];
          const m = ~(rm[ROW[i]] | cm[COL[i]] | bm[BOX[i]]) & 511 & (ci >= 0 ? callow[ci] : 511);
          if (!m) return false;
          cand[i] = m;
          if (POP[m] === 1) { if (!place(i, 31 - Math.clz32(m) + 1)) return false; changed = true; }
        }
        if (changed) continue;
        // cage combos must be coverable by the remaining cells' candidates
        for (let ci = 0; ci < nc; ci++) {
          const k = size[ci] - cf[ci];
          if (k <= 0) continue;
          const s = total[ci] - cs[ci], L = COMBOS[k][s], cells = cages[ci].cells;
          let un = 0, req = 511, any = 0;
          for (let j = 0; j < L.length; j++) {
            const m = L[j];
            if (m & cu[ci]) continue;
            let cov = 0, ok = true;
            for (let q = 0; q < cells.length; q++) { const i = cells[q]; if (!g[i]) { if (!(cand[i] & m)) { ok = false; break; } cov |= cand[i]; } }
            if (!ok || (cov & m) !== m) continue;
            un |= m; req &= m; any = 1;
          }
          if (!any) return false;
          for (let q = 0; q < cells.length; q++) {
            const i = cells[q]; if (g[i]) continue;
            const m = cand[i] & un;
            if (!m) return false;
            if (m !== cand[i]) { cand[i] = m; if (POP[m] === 1) { if (!place(i, 31 - Math.clz32(m) + 1)) return false; changed = true; } }
          }
          let r = req;
          while (r) {
            const b = r & -r; r ^= b; let at = -1, n = 0;
            for (let q = 0; q < cells.length; q++) { const i = cells[q]; if (!g[i] && (cand[i] & b)) { at = i; n++; } else if (g[i] && (1 << (g[i] - 1)) === b) n = 9; }
            if (n === 0) return false;
            if (n === 1) { if (!place(at, 31 - Math.clz32(b) + 1)) return false; changed = true; }
          }
        }
        if (changed) continue;
        for (let u = 0; u < 27; u++) {
          const U = UNITS[u];
          let once = 0, twice = 0, used = 0;
          for (let k = 0; k < 9; k++) {
            const i = U[k];
            if (g[i]) { used |= 1 << (g[i] - 1); continue; }
            twice |= once & cand[i]; once |= cand[i];
          }
          if ((once | used) !== 511) return false;
          let single = once & ~twice & ~used;
          while (single) {
            const b = single & -single; single ^= b;
            for (let k = 0; k < 9; k++) {
              const i = U[k];
              if (!g[i] && (cand[i] & b)) { if (!place(i, 31 - Math.clz32(b) + 1)) return false; changed = true; break; }
            }
          }
        }
        if (!changed) return true;
      }
    }
    function rec() {
      if (aborted) return;
      if (++nodes > maxNodes) { aborted = true; return; }
      const mark = trail.length;
      if (!propagate()) { undoTo(mark); return; }
      let best = -1, bn = 10;
      for (let i = 0; i < 81; i++) if (!g[i]) { const n = POP[cand[i]]; if (n < bn) { bn = n; best = i; if (n === 2) break; } }
      if (best < 0) {
        found++;
        if (!first) first = Int8Array.from(g);
        undoTo(mark); return;
      }
      let m = cand[best];
      while (m && found < limit && !aborted) {
        const b = m & -m; m ^= b;
        const m2 = trail.length;
        if (place(best, 31 - Math.clz32(b) + 1)) { rec(); undoTo(m2); }
      }
      undoTo(mark);
    }
    if (givens) for (let i = 0; i < 81; i++) if (givens[i] && !place(i, givens[i])) return { count: 0, first: null, nodes, aborted };
    rec();
    return { count: found, first, nodes, aborted };
  }

  const LEVELS = {
    d: { name: 'Dễ', target: 37, max: 3, givens: 10, effort: 30 },
    t: { name: 'Trung bình', target: 33, max: 4, givens: 4, effort: 120 },
    k: { name: 'Khó', target: 29, max: 4, givens: 0, effort: 900 },
    c: { name: 'Chuyên gia', target: 25, max: 5, givens: 0, effort: 4000 },
    r: { name: 'Đề riêng' },
    i: { name: 'Đề từ ảnh' },
    // classic sudoku: effort 1 means the puzzle must stay solvable by naked and hidden singles alone
    sd: { name: 'Cổ điển dễ', short: 'Dễ', classic: true, clues: 38, effort: 1, sym: true },
    st: { name: 'Cổ điển trung bình', short: 'Trung bình', classic: true, clues: 30, effort: 1, sym: true },
    sk: { name: 'Cổ điển khó', short: 'Khó', classic: true, clues: 27, effort: 3000, hard: true, sym: true },
    sc: { name: 'Cổ điển chuyên gia', short: 'Chuyên gia', classic: true, clues: 17, effort: 8000, hard: true },
  };

  /* Puzzles typed in from elsewhere: [sum, [cell indexes]] per cage, cell = row * 9 + col. */
  const CUSTOM = {
    1: { name: 'Đề riêng 1', note: '34 lồng', cages: [
      [8, [0, 1]], [16, [2, 3, 11]], [13, [4, 5, 6]], [17, [7, 8]], [10, [9, 10]], [15, [12, 13, 22]], [10, [14, 23]],
      [12, [15, 16]], [8, [17, 26]], [10, [18, 19]], [12, [20, 21]], [9, [24, 33]], [19, [25, 34, 43, 42]], [12, [27, 28]],
      [13, [29, 30, 38]], [17, [31, 40]], [10, [32, 41]], [8, [35, 44]], [7, [36, 37, 46]], [10, [39, 48, 47]], [9, [45]],
      [12, [49, 50]], [10, [51, 60]], [16, [52, 61, 70, 71]], [11, [53, 62]], [21, [54, 55, 64, 65]], [6, [56, 57]],
      [6, [58, 59]], [15, [63, 72]], [22, [66, 67, 75]], [12, [68, 69]], [7, [73, 74]], [10, [76, 77]], [12, [78, 79, 80]]] },
  };
  function custom(num) {
    const d = CUSTOM[num];
    if (!d) return null;
    const cages = d.cages.map(([sum, cells]) => ({ cells: cells.slice().sort((x, y) => x - y), sum })).sort((x, y) => x.cells[0] - y.cells[0]);
    const r = countSolutions(cages, null, 1, 5e6);
    if (!r.first) return null;
    return { level: 'r', num, code: 'R-' + num, solution: Array.from(r.first), cages, givens: Array(81).fill(0) };
  }

  /* Puzzles read from a picture travel inside their code, I-<payload>: '1', then 24 characters holding the walls
     right of and below every cell (72 + 72 bits), then one character per cage sum, cages ordered by their first cell. */
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  // cages as the cells joined where there is no wall; right[i] / down[i]: a wall right of / below cell i
  function cagesOfWalls(right, down) {
    const par = Array.from({ length: 81 }, (_, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i])));
    for (let i = 0; i < 81; i++) {
      if (i % 9 < 8 && !right[i]) par[find(i)] = find(i + 1);
      if (i < 72 && !down[i]) par[find(i)] = find(i + 9);
    }
    const by = new Map();
    for (let i = 0; i < 81; i++) { const r = find(i); if (!by.has(r)) by.set(r, []); by.get(r).push(i); }
    return [...by.values()].sort((a, b) => a[0] - b[0]);
  }
  function encodeCages(cages) {
    const of = new Int16Array(81).fill(-1), bits = [];
    cages.forEach((c, k) => c.cells.forEach(i => (of[i] = k)));
    for (let i = 0; i < 81; i++) if (i % 9 < 8) bits.push(of[i] !== of[i + 1] ? 1 : 0);
    for (let i = 0; i < 72; i++) bits.push(of[i] !== of[i + 9] ? 1 : 0);
    let s = '1';
    for (let k = 0; k < bits.length; k += 6) { let v = 0; for (let j = 0; j < 6; j++) v = v * 2 + bits[k + j]; s += B64[v]; }
    return s + cages.slice().sort((a, b) => Math.min(...a.cells) - Math.min(...b.cells)).map(c => B64[c.sum]).join('');
  }
  function decodeCages(p) {
    if (typeof p !== 'string' || p[0] !== '1' || p.length < 26 || p.length > 106) return null;
    const bits = [];
    for (let k = 1; k <= 24; k++) { const v = B64.indexOf(p[k]); if (v < 0) return null; for (let j = 5; j >= 0; j--) bits.push((v >> j) & 1); }
    const right = new Uint8Array(81), down = new Uint8Array(81);
    let b = 0;
    for (let i = 0; i < 81; i++) if (i % 9 < 8) right[i] = bits[b++];
    for (let i = 0; i < 72; i++) down[i] = bits[b++];
    const groups = cagesOfWalls(right, down), sums = p.slice(25);
    if (sums.length !== groups.length) return null;
    const cages = groups.map((cells, k) => ({ cells, sum: B64.indexOf(sums[k]) }));
    if (cages.some(c => c.sum < 1 || c.sum > 45 || c.cells.length > 9) || cages.reduce((t, c) => t + c.sum, 0) !== 405) return null;
    return cages;
  }
  function imported(p) {
    const cages = decodeCages(p);
    if (!cages) return null;
    const r = countSolutions(cages, null, 1, 5e6);
    if (!r.first) return null;
    return { level: 'i', num: 0, code: 'I-' + p, solution: Array.from(r.first), cages, givens: Array(81).fill(0) };
  }

  /* Sums read from a picture: cages[k] = { cells, opts: [{ s, c }] }, the sums its marks might say with what each
     costs (how much worse it looks than the closest reading). Sets of sums are tried cheapest first, every one
     making 405, until one gives exactly one solution. A best-first search with an exact estimate of the cheapest way
     to finish brings out whole sets in order; each node only queues its next sibling when it is taken. */
  function findSums(cages, maxTries, maxMs, onFirst) {
    const t0 = Date.now(), n = cages.length, INF = 1e9;
    const best = [...Array(n + 1)].map(() => new Float64Array(406).fill(INF));
    best[n][0] = 0;
    for (let i = n - 1; i >= 0; i--) for (let t = 0; t <= 405; t++) {
      let m = INF;
      for (const o of cages[i].opts) if (o.s <= t && best[i + 1][t - o.s] + o.c < m) m = best[i + 1][t - o.s] + o.c;
      best[i][t] = m;
    }
    if (best[0][405] >= INF) return { found: false, tries: 0, first: null };
    const heap = [], less = (a, b) => a.f < b.f;
    const push = x => { heap.push(x); for (let k = heap.length - 1; k > 0; ) { const p = (k - 1) >> 1; if (!less(heap[k], heap[p])) break; [heap[k], heap[p]] = [heap[p], heap[k]]; k = p; } };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let k = 0; ; ) {
          const a = 2 * k + 1, b = a + 1;
          let m = k;
          if (a < heap.length && less(heap[a], heap[m])) m = a;
          if (b < heap.length && less(heap[b], heap[m])) m = b;
          if (m === k) break;
          [heap[k], heap[m]] = [heap[m], heap[k]]; k = m;
        }
      }
      return top;
    };
    const kids = p => cages[p.i].opts.filter(o => o.s <= p.t && best[p.i + 1][p.t - o.s] < INF)
      .map(o => ({ f: p.c + o.c + best[p.i + 1][p.t - o.s], c: p.c + o.c, i: p.i + 1, t: p.t - o.s, s: o.s, prev: p }))
      .sort((a, b) => a.f - b.f);
    push({ f: best[0][405], c: 0, i: 0, t: 405, s: 0, prev: null, list: null, k: 0 });
    let tries = 0, first = null;
    while (heap.length && tries < maxTries && Date.now() - t0 < maxMs) {
      const p = pop();
      if (p.list && p.k + 1 < p.list.length) { const q = p.list[p.k + 1]; q.list = p.list; q.k = p.k + 1; push(q); }
      if (p.i < n) {
        const L = kids(p);
        if (L.length) { L[0].list = L; L[0].k = 0; push(L[0]); }
        continue;
      }
      const sums = new Array(n);
      for (let x = p, i = n - 1; i >= 0; i--, x = x.prev) sums[i] = x.s;
      tries++;
      if (!first) { first = sums; if (onFirst) onFirst(sums); }
      const r = countSolutions(cages.map((c, k) => ({ cells: c.cells, sum: sums[k] })), null, 2, 2e6);
      if (r.count === 1 && !r.aborted) return { found: true, sums, tries, first };
    }
    return { found: false, tries, first };
  }

  /* Classic sudoku: clues are taken away while the solution stays unique; on symmetric levels each cell goes
     together with its mirror image through the centre. Easy levels must stay solvable by singles alone; hard ones
     keep going past their clue target until singles are no longer enough. */
  function classic(level, num) {
    const L = LEVELS[level], R = rng(hashStr('ks1:' + level + ':' + num));
    const solves = (g, effort) => { const r = countSolutions([], g, 2, effort); return r.count === 1 && !r.aborted; };
    let sol = null, g = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      sol = fullGrid(R); g = Int8Array.from(sol);
      const groups = L.sym ? [...Array(41).keys()].map(i => (i === 40 ? [40] : [i, 80 - i])) : [...Array(81).keys()].map(i => [i]);
      let clues = 81;
      for (const grp of shuffle(groups, R)) {
        if (clues - grp.length < L.clues && !(L.hard && solves(g, 1))) continue;
        grp.forEach(x => (g[x] = 0));
        if (solves(g, L.effort)) clues -= grp.length; else grp.forEach(x => (g[x] = sol[x]));
      }
      if (!L.hard || !solves(g, 1)) break;
    }
    return { level, num, code: level.toUpperCase() + '-' + num, solution: Array.from(sol), cages: [], givens: Array.from(g), classic: true };
  }

  function generate(level, num) {
    if (level === 'r') return custom(num);
    if (level === 'i') return imported(num);
    if (LEVELS[level] && LEVELS[level].classic) return classic(level, num);
    const L = LEVELS[level] || LEVELS.c;
    const R = rng(hashStr('ks1:' + level + ':' + num));
    const sol = fullGrid(R);
    // start from singletons and merge neighbours while the puzzle stays uniquely solvable
    let groups = [...Array(81)].map((_, i) => [i]);
    const owner = new Int16Array(81).map((_, i) => i);
    const mask = g => g.reduce((m, i) => m | (1 << (sol[i] - 1)), 0);
    const toCages = () => groups.filter(Boolean).map(cells => ({ cells, sum: cells.reduce((s, i) => s + sol[i], 0) }));
    const unique = () => { const r = countSolutions(toCages(), null, 2, L.effort); return r.count === 1 && !r.aborted; };
    let alive = 81, stuck = 0;
    while (alive > L.target && stuck < 2) {
      const ids = shuffle(groups.map((g, k) => (g ? k : -1)).filter(k => k >= 0), R).sort((a, b) => (groups[a].length > 1) - (groups[b].length > 1));
      let merged = false;
      for (const a of ids) {
        const A = groups[a]; if (!A) continue;
        const nb = new Set();
        A.forEach(i => ADJ[i].forEach(j => { if (owner[j] !== a) nb.add(owner[j]); }));
        const opts = shuffle([...nb], R).sort((x, y) => groups[x].length - groups[y].length);
        for (const b of opts) {
          const B = groups[b];
          if (A.length + B.length > L.max || (mask(A) & mask(B))) continue;
          groups[a] = A.concat(B); groups[b] = null;
          if (unique()) { B.forEach(i => (owner[i] = a)); alive--; merged = true; break; }
          groups[a] = A; groups[b] = B;
        }
        if (merged) break;
      }
      stuck = merged ? 0 : stuck + 1;
    }
    const cages = toCages().map(c => ({ cells: c.cells.slice().sort((x, y) => x - y), sum: c.sum }));
    cages.sort((x, y) => x.cells[0] - y.cells[0]);
    const givens = new Int8Array(81);
    const pick = shuffle([...Array(81).keys()].filter(i => !cages.some(c => c.cells.length === 1 && c.cells[0] === i)), R).slice(0, L.givens);
    pick.forEach(i => (givens[i] = sol[i]));
    return { level, num, code: level.toUpperCase() + '-' + num, solution: Array.from(sol), cages, givens: Array.from(givens) };
  }

  const API = { generate, countSolutions, findSums, encodeCages, decodeCages, cagesOfWalls, CUSTOM, COMBOS, POP, PEERS, ROW, COL, BOX, LEVELS, rng, hashStr };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.KS = API;
  // as a Web Worker: generate off the main thread
  if (typeof importScripts === 'function' && typeof window === 'undefined') {
    root.onmessage = e => {
      const d = e.data || {};
      // for the picture importer: how many solutions a set of cages has (0, 1 or 2 = more than one), and the
      // likeliest sums that give exactly one
      if (d.check) { const r = countSolutions(d.check, null, 2, 4e6); return root.postMessage({ id: d.id, check: { count: r.count, aborted: r.aborted } }); }
      if (d.sums) {
        const r = findSums(d.sums, d.tries || 4000, d.ms || 15000, first => root.postMessage({ id: d.id, first }));
        return root.postMessage({ id: d.id, sums: r });
      }
      root.postMessage({ id: d.id, puzzle: generate(d.level, d.num) });
    };
  }
})(typeof self !== 'undefined' ? self : this);
