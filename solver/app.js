const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const toastEl = document.getElementById('toast');

let mode = 'given';
let selected = null;
let cageSelection = new Set();
let givens = new Array(81).fill(0);
let cages = [];
let solved = null;

function idx(r, c) { return r * 9 + c; }
function rc(i) { return [Math.floor(i / 9), i % 9]; }

function render() {
  boardEl.innerHTML = '';
  const cageLabel = new Map();
  cages.forEach(cage => cage.cells.forEach(i => cageLabel.set(i, cage)));

  for (let i = 0; i < 81; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.setAttribute('aria-label', `Hàng ${Math.floor(i/9)+1}, cột ${i%9+1}`);

    if (selected === i) cell.classList.add('selected');
    if (cageSelection.has(i)) cell.classList.add('cage-selected');
    if (givens[i]) { cell.classList.add('given'); cell.textContent = givens[i]; }
    else if (solved && solved[i]) { cell.classList.add('solved'); cell.textContent = solved[i]; }

    const cage = cageLabel.get(i);
    if (cage) {
      const first = cage.cells[0] === i;
      if (first) {
        const label = document.createElement('span');
        label.className = 'cage-sum';
        label.textContent = cage.sum;
        cell.appendChild(label);
      }
    }
    cell.addEventListener('click', () => onCellClick(i));
    boardEl.appendChild(cell);
  }
}

function onCellClick(i) {
  if (mode === 'given') {
    selected = i;
  } else {
    selected = i;
    if (cageSelection.has(i)) cageSelection.delete(i);
    else cageSelection.add(i);
  }
  render();
}

function setMode(next) {
  mode = next;
  document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.mode === mode));
  document.getElementById('givenPanel').classList.toggle('hidden', mode !== 'given');
  document.getElementById('cagePanel').classList.toggle('hidden', mode !== 'cage');
}

function setStatus(message, type = '') {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`.trim();
}

function clearSolved() {
  solved = null;
  setStatus('Đã thay đổi đề. Bấm “Giải đề” để tìm lời giải mới.');
}

function validate() {
  const seenRows = Array.from({length: 9}, () => new Set());
  const seenCols = Array.from({length: 9}, () => new Set());
  const seenBoxes = Array.from({length: 9}, () => new Set());

  for (let i = 0; i < 81; i++) {
    const v = givens[i];
    if (!v) continue;
    const [r,c] = rc(i);
    const b = Math.floor(r/3)*3 + Math.floor(c/3);
    if (seenRows[r].has(v) || seenCols[c].has(v) || seenBoxes[b].has(v)) {
      throw new Error(`Số gợi ý bị trùng ở hàng ${r+1}, cột ${c+1}.`);
    }
    seenRows[r].add(v); seenCols[c].add(v); seenBoxes[b].add(v);
  }

  if (cages.length === 0) throw new Error('Hãy tạo ít nhất một lồng hoặc bấm “Đề mẫu”.');
  const owners = new Map();
  for (const cage of cages) {
    if (!Number.isInteger(cage.sum) || cage.sum < 1 || cage.sum > 45) throw new Error('Tổng lồng phải là số nguyên từ 1 đến 45.');
    if (!cage.cells.length || cage.cells.length > 9) throw new Error('Mỗi lồng phải có từ 1 đến 9 ô.');
    for (const i of cage.cells) {
      if (i < 0 || i > 80) throw new Error('Lồng chứa ô không hợp lệ.');
      if (owners.has(i)) throw new Error('Một ô không thể thuộc hai lồng.');
      owners.set(i, cage);
    }
  }
}

function solve() {
  clearSolved();
  try { validate(); } catch (e) { setStatus(e.message, 'error'); return; }

  const grid = [...givens];
  const cageMap = new Map();
  cages.forEach(cage => cage.cells.forEach(i => cageMap.set(i, cage)));

  function candidates(i) {
    const [r,c] = rc(i);
    const b = Math.floor(r/3)*3 + Math.floor(c/3);
    const result = [];
    for (let v=1; v<=9; v++) {
      let ok = true;
      for (let k=0;k<9;k++) if (grid[r*9+k]===v || grid[k*9+c]===v) ok=false;
      for (let br=Math.floor(r/3)*3;br<Math.floor(r/3)*3+3;br++)
        for (let bc=Math.floor(c/3)*3;bc<Math.floor(c/3)*3+3;bc++)
          if (grid[br*9+bc]===v) ok=false;
      if (!ok) continue;

      const cage = cageMap.get(i);
      if (cage) {
        let sum=v, remaining=0, duplicate=false;
        for (const j of cage.cells) {
          if (j !== i && grid[j]) {
            if (grid[j] === v) duplicate=true;
            else sum += grid[j];
          }
          if (j !== i && !grid[j]) remaining++;
        }
        if (duplicate || sum>cage.sum) continue;
        const low=remaining;
        const high=remaining*9;
        if (cage.sum-sum < low || cage.sum-sum > high) continue;
      }
      result.push(v);
    }
    return result;
  }

  function backtrack() {
    let best=-1, bestOptions=null;
    for (let i=0;i<81;i++) {
      if (grid[i]) continue;
      const options=candidates(i);
      if (options.length===0) return false;
      if (bestOptions===null || options.length<bestOptions.length) { best=i; bestOptions=options; }
      if (options.length===1) break;
    }
    if (best===-1) return true;

    for (const v of bestOptions) {
      grid[best]=v;
      if (backtrack()) return true;
      grid[best]=0;
    }
    return false;
  }

  if (!backtrack()) { setStatus('Không tìm thấy lời giải với đề này.', 'error'); return; }
  solved=[...grid];
  render();
  setStatus('Đã tìm thấy lời giải!', 'success');
}

function applyCage() {
  if (cageSelection.size === 0) { setStatus('Hãy chọn ít nhất một ô cho lồng.', 'error'); return; }
  const sum = Number(document.getElementById('cageSum').value);
  if (!Number.isInteger(sum) || sum < 1 || sum > 45) { setStatus('Nhập tổng lồng từ 1 đến 45.', 'error'); return; }

  const selectedCells=[...cageSelection];
  cages = cages.map(cage => ({...cage, cells:cage.cells.filter(i => !cageSelection.has(i))})).filter(cage => cage.cells.length);
  cages.push({sum, cells:selectedCells});
  cageSelection.clear();
  solved=null;
  render();
  setStatus(`Đã tạo lồng tổng ${sum}.`);
}

function clearCageCells() {
  if (cageSelection.size===0) { setStatus('Chọn ô cần xóa khỏi lồng.', 'error'); return; }
  cages = cages.map(cage => ({...cage, cells:cage.cells.filter(i => !cageSelection.has(i))})).filter(cage => cage.cells.length);
  cageSelection.clear(); solved=null; render(); setStatus('Đã xóa ô khỏi lồng.');
}

function loadSample() {
  givens = new Array(81).fill(0);
  cages=[];
  const solution = [
    [1,2,3,4,5,6,7,8,9],[4,5,6,7,8,9,1,2,3],[7,8,9,1,2,3,4,5,6],
    [2,3,4,5,6,7,8,9,1],[5,6,7,8,9,1,2,3,4],[8,9,1,2,3,4,5,6,7],
    [3,4,5,6,7,8,9,1,2],[6,7,8,9,1,2,3,4,5],[9,1,2,3,4,5,6,7,8]
  ];
  for (let r=0;r<9;r++) {
    for (let start=0;start<9;start+=3) {
      const cells=[]; let sum=0;
      for (let c=start;c<start+3;c++) { const i=idx(r,c); cells.push(i); sum+=solution[r][c]; }
      cages.push({sum,cells});
    }
  }
  [idx(0,0),idx(1,4),idx(2,8),idx(4,1),idx(5,5),idx(7,3),idx(8,7)].forEach(i => givens[i]=solution[Math.floor(i/9)][i%9]);
  solved=null; cageSelection.clear(); selected=null;
  render(); setStatus('Đã tải đề mẫu. Bấm “Giải đề” để xem kết quả.', 'success');
}

function reset() {
  givens=new Array(81).fill(0); cages=[]; solved=null; selected=null; cageSelection.clear();
  history.replaceState(null,'',location.pathname+location.search);
  render(); setStatus('Đã làm mới bàn cờ.');
}

function encodeState() {
  const json=JSON.stringify({givens,cages});
  const bytes=new TextEncoder().encode(json);
  let binary=''; bytes.forEach(b=>binary+=String.fromCharCode(b));
  return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeState(data) {
  const base=data.replace(/-/g,'+').replace(/_/g,'/');
  const padded=base+'='.repeat((4-base.length%4)%4);
  const binary=atob(padded);
  const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
function share() {
  try {
    const url=new URL(location.href); url.hash=`p=${encodeState()}`;
    navigator.clipboard.writeText(url.toString()).then(()=>showToast('Đã sao chép liên kết đề')).catch(()=>fallbackCopy(url.toString()));
  } catch(e) { setStatus('Không thể tạo liên kết chia sẻ.', 'error'); }
}
function fallbackCopy(text) {
  const area=document.createElement('textarea'); area.value=text; document.body.appendChild(area); area.select();
  document.execCommand('copy'); area.remove(); showToast('Đã sao chép liên kết đề');
}
function showToast(text) { toastEl.textContent=text; toastEl.classList.add('show'); setTimeout(()=>toastEl.classList.remove('show'),2200); }

function loadHash() {
  if (!location.hash.startsWith('#p=')) return;
  try {
    const state=decodeState(location.hash.slice(3));
    if (!Array.isArray(state.givens)||!Array.isArray(state.cages)) throw new Error();
    givens=state.givens.slice(0,81); while(givens.length<81) givens.push(0);
    cages=state.cages; solved=null; render(); setStatus('Đã tải đề được chia sẻ.', 'success');
  } catch(e) { setStatus('Liên kết đề không hợp lệ.', 'error'); }
}

document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>setMode(tab.dataset.mode)));
document.querySelectorAll('[data-digit]').forEach(button=>button.addEventListener('click',()=>{
  if (selected===null) { setStatus('Chọn một ô trên bàn cờ trước.', 'error'); return; }
  givens[selected]=Number(button.dataset.digit); solved=null; render(); setStatus(`Đã nhập số ${button.dataset.digit}.`);
}));
document.getElementById('clearCellBtn').addEventListener('click',()=>{
  if(selected===null) return; givens[selected]=0; solved=null; render(); setStatus('Đã xóa số gợi ý ở ô đã chọn.');
});
document.getElementById('applyCageBtn').addEventListener('click',applyCage);
document.getElementById('clearCageBtn').addEventListener('click',clearCageCells);
document.getElementById('solveBtn').addEventListener('click',solve);
document.getElementById('sampleBtn').addEventListener('click',loadSample);
document.getElementById('resetBtn').addEventListener('click',reset);
document.getElementById('shareBtn').addEventListener('click',share);
document.getElementById('themeBtn').addEventListener('click',()=>{ document.body.classList.toggle('dark'); document.getElementById('themeBtn').textContent=document.body.classList.contains('dark')?'☾':'☀'; });

document.addEventListener('keydown',e=>{
  if(mode==='given' && /^[1-9]$/.test(e.key) && selected!==null) { givens[selected]=Number(e.key); solved=null; render(); }
  if(e.key==='Backspace'||e.key==='Delete') { if(selected!==null&&mode==='given') { givens[selected]=0; solved=null; render(); } }
});

render(); loadHash();
