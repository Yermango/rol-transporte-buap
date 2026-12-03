/* 5.7 · Tablas tipo Excel en los módulos de Reportes (Kilometraje, Excesos y Eventos).
   Se pega encima de las tablas que ya tiene cada módulo, sin cambiarlas:
   - ancho de columna: arrastra el borde derecho del encabezado
   - alto de renglón: arrastra el borde de abajo de la primera celda
   - celda marcada en azul y renglón en amarillo; flechas, Tab e Inicio/Fin para moverse
   - si la tabla no se ordena sola, al tocar un encabezado se ordena de menor a mayor y al revés */
(function () {
  if (window.HOJA58) return;
  window.HOJA58 = true;
  const st = document.createElement('style');
  st.textContent = `
  table.xh th { position: relative; }
  table.xh th > .xh-rs { position: absolute; top: 0; right: -4px; width: 8px; height: 100%; cursor: col-resize; z-index: 4; }
  table.xh th > .xh-rs:hover, table.xh th > .xh-rs.on { background: rgba(255,255,255,.45); }
  table.xh td.xh-foco { outline: 2.5px solid #1D3F94 !important; outline-offset: -2px; background: #E8EFFF !important; }
  table.xh tr.xh-sel > td { background-color: #FFF6D6 !important; }
  table.xh tr.xh-sel > td.xh-foco { background: #E8EFFF !important; }
  body.xh-arrastra, body.xh-arrastra * { cursor: col-resize !important; user-select: none !important; }
  body.xh-arrastra-f, body.xh-arrastra-f * { cursor: row-resize !important; user-select: none !important; }
  table.xh th.xh-ord { cursor: pointer; }`;
  document.head.appendChild(st);
  const ANCHO = {}, ALTO = {};
  const llave = t => t.id || t.dataset.xh || (t.dataset.xh = 'xh' + Math.random().toString(36).slice(2, 8));
  const yaOrdena = th => th.hasAttribute('data-sort') || th.hasAttribute('onclick') || [...th.attributes].some(a => /^data-.*sort$/.test(a.name)) || th.querySelector('button');
  function preparar(t) {
    if (!t.tHead && !t.querySelector('th')) return;
    t.classList.add('xh');
    const k = llave(t), w = ANCHO[k] || {};
    const fila = t.tHead ? t.tHead.rows[t.tHead.rows.length - 1] : t.rows[0];
    if (!fila) return;
    [...fila.cells].forEach((th, i) => {
      if (th.tagName !== 'TH') return;
      if (!th.querySelector(':scope > .xh-rs')) { const s = document.createElement('span'); s.className = 'xh-rs'; s.dataset.i = i; th.appendChild(s); }
      if (w[i]) { th.style.width = th.style.minWidth = th.style.maxWidth = w[i] + 'px'; }
      if (!yaOrdena(th) && t.dataset.xhOrdena !== '0' && t.tBodies[0] && !t.querySelector('tr.det')) th.classList.add('xh-ord');
    });
    const h = ALTO[k]; if (h) [...t.tBodies].forEach(b => [...b.rows].forEach((r, i) => { if (h[i]) r.style.height = h[i] + 'px'; }));
  }
  let tPrep = null;
  const SEL = window.HOJA58_SEL || 'table';
  function prepararTodo() { document.querySelectorAll(SEL).forEach(t => { try { preparar(t); } catch (e) {} }); }
  new MutationObserver(() => { clearTimeout(tPrep); tPrep = setTimeout(prepararTodo, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', prepararTodo);
  setTimeout(prepararTodo, 300);
  // arrastrar columnas y renglones
  let arr = null, recienArrastre = 0;
  document.addEventListener('mousedown', e => {
    const rs = e.target.closest('table.xh th > .xh-rs');
    if (rs) {
      e.preventDefault(); e.stopPropagation();
      const th = rs.parentElement, t = th.closest('table');
      arr = { tipo: 'c', th, t, i: +rs.dataset.i, x0: e.clientX, w0: th.getBoundingClientRect().width, rs };
      rs.classList.add('on'); document.body.classList.add('xh-arrastra'); return;
    }
    const td = e.target.closest('table.xh td');
    if (td && td.cellIndex === 0) {
      const r = td.getBoundingClientRect();
      if (e.clientY > r.bottom - 5) { e.preventDefault(); const tr = td.parentElement; arr = { tipo: 'f', tr, t: tr.closest('table'), y0: e.clientY, h0: tr.getBoundingClientRect().height }; document.body.classList.add('xh-arrastra-f'); }
    }
  }, true);
  document.addEventListener('mousemove', e => {
    if (!arr) {
      const td = e.target.closest && e.target.closest('table.xh td');
      if (td && td.cellIndex === 0) { const r = td.getBoundingClientRect(); td.style.cursor = e.clientY > r.bottom - 5 ? 'row-resize' : ''; }
      return;
    }
    if (arr.tipo === 'c') { const w = Math.max(36, Math.round(arr.w0 + e.clientX - arr.x0)); arr.th.style.width = arr.th.style.minWidth = arr.th.style.maxWidth = w + 'px'; arr.w = w; }
    else { const h = Math.max(20, Math.round(arr.h0 + e.clientY - arr.y0)); arr.tr.style.height = h + 'px'; arr.h = h; }
  });
  document.addEventListener('mouseup', () => {
    if (!arr) return;
    const k = llave(arr.t);
    if (arr.tipo === 'c' && arr.w) { (ANCHO[k] = ANCHO[k] || {})[arr.i] = arr.w; }
    if (arr.tipo === 'f' && arr.h) { const i = [...arr.tr.parentElement.rows].indexOf(arr.tr); (ALTO[k] = ALTO[k] || {})[i] = arr.h; }
    if (arr.rs) arr.rs.classList.remove('on');
    document.body.classList.remove('xh-arrastra', 'xh-arrastra-f');
    arr = null; recienArrastre = Date.now();
  });
  // un arrastre no cuenta como toque (no ordena ni abre el renglón)
  document.addEventListener('click', e => { if (Date.now() - recienArrastre < 250 && e.target.closest('table.xh')) { e.stopPropagation(); e.preventDefault(); } }, true);
  // ordenar tablas que no se ordenan solas
  const valor = td => { const t = (td ? td.innerText : '').trim(); const n = t.replace(/\s/g, '').replace(/[%+$]/g, '').replace(/,(?=\d{3}\b)/g, ''); const x = Number(n.replace(',', '.')); return t === '' || t === '—' ? null : !isNaN(x) && /\d/.test(n) ? x : t.toLowerCase(); };
  document.addEventListener('click', e => {
    const th = e.target.closest('table.xh th.xh-ord'); if (!th || e.target.closest('.xh-rs')) return;
    const t = th.closest('table'), b = t.tBodies[0]; if (!b) return;
    const i = th.cellIndex, dir = th.dataset.xhDir === '1' ? -1 : 1;
    t.querySelectorAll('th.xh-ord').forEach(x => { delete x.dataset.xhDir; x.querySelectorAll('.xh-fl').forEach(f => f.remove()); });
    th.dataset.xhDir = dir === 1 ? '1' : '-1';
    th.insertAdjacentHTML('beforeend', `<span class="xh-fl">${dir === 1 ? ' ▲' : ' ▼'}</span>`);
    const filas = [...b.rows];
    filas.sort((a, c) => { const x = valor(a.cells[i]), y = valor(c.cells[i]); if (x === null) return 1; if (y === null) return -1; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true })) * dir; });
    filas.forEach(r => b.appendChild(r));
  });
  // celda marcada y flechas
  let foco = null;
  function marcar(td) {
    document.querySelectorAll('td.xh-foco').forEach(x => x.classList.remove('xh-foco'));
    document.querySelectorAll('tr.xh-sel').forEach(x => x.classList.remove('xh-sel'));
    foco = td; if (!td) return;
    td.classList.add('xh-foco'); td.parentElement.classList.add('xh-sel');
    td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  document.addEventListener('click', e => {
    const td = e.target.closest('table.xh td'); if (!td) return;
    if (e.target.closest('input,select,textarea,a')) return;
    marcar(td);
  });
  document.addEventListener('keydown', e => {
    if (!foco || !document.contains(foco)) { foco = null; return; }
    if (e.target.closest && e.target.closest('input,select,textarea')) return;
    const tr = foco.parentElement, i = foco.cellIndex;
    const filas = [...tr.parentElement.rows].filter(r => r.cells.length > 1);
    const fi = filas.indexOf(tr);
    let dest = null;
    if (e.key === 'ArrowDown') dest = filas[fi + 1] && filas[fi + 1].cells[Math.min(i, filas[fi + 1].cells.length - 1)];
    else if (e.key === 'ArrowUp') dest = filas[fi - 1] && filas[fi - 1].cells[Math.min(i, filas[fi - 1].cells.length - 1)];
    else if (e.key === 'ArrowRight' || (e.key === 'Tab' && !e.shiftKey)) dest = tr.cells[i + 1];
    else if (e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey)) dest = tr.cells[i - 1];
    else if (e.key === 'Home') dest = tr.cells[0];
    else if (e.key === 'End') dest = tr.cells[tr.cells.length - 1];
    else if (e.key === 'Escape') { marcar(null); return; }
    if (dest) { e.preventDefault(); marcar(dest); }
  });
})();
