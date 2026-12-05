// =========================================================================
// 5.14 · ENTREGA DE TURNO MÁS COMPLETA (capa s65; no borra ni cambia lo anterior)
//  En Flota › Entrega de turno se ven también los pendientes abiertos (de todos, con emoji) y quién
//  tiene permiso, préstamo o vacaciones hoy. Así quien recibe el turno ve todo en un solo lugar.
// =========================================================================
function s65Bloque() {
    const hoy = (typeof pdHoy === "function" ? pdHoy() : s52HoyIso());
    const P = Object.values(typeof pdDatos === "object" && pdDatos ? pdDatos : {}).filter(p => p && p.estado === "abierto" && (!p.fecha || p.fecha <= hoy))
        .sort((a, b) => (a.prioridad === "urgente" ? 0 : 1) - (b.prioridad === "urgente" ? 0 : 1) || String(a.fecha || "").localeCompare(String(b.fecha || ""))).slice(0, 12);
    const R = [];
    Object.entries(store.estadosRango || {}).forEach(([k, v]) => Object.values(v || {}).forEach(x => { if (x && !x.anulado && x.desde && x.desde <= hoy && (!x.hasta || x.hasta >= hoy)) R.push({ n: x.nombre || (store.operadoresDB || {})[k] || k, e: x.estado || "", h: x.hasta || "" }); }));
    const li = (t, s) => `<div class="s65-li"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</div>`;
    return `<div class="s65"><div class="s65-c"><h4>📝 Pendientes abiertos <span>${P.length}</span></h4>${P.length ? P.map(p => li(escHtml(p.texto || ""), [p.prioridad === "urgente" ? "⚑ Urgente" : "", p.resp ? "Para: " + escHtml(p.resp) : "", p.por ? "Anotó: " + escHtml(p.por) : "", p.fecha && p.fecha < hoy ? "desde " + escHtml(p.fecha.slice(8) + "/" + p.fecha.slice(5, 7)) : ""].filter(Boolean).join(" · "))).join("") : '<p class="s65-v">Nada pendiente 👍</p>'}
        <button type="button" class="s60-cal" style="margin-top:6px" onclick="pdAbrir('todos')">Ver todos los pendientes</button></div>
      <div class="s65-c"><h4>📅 Hoy no están <span>${R.length}</span></h4>${R.length ? R.slice(0, 20).map(r => li(escHtml(String(r.n)), escHtml(r.e) + (r.h ? " · hasta " + escHtml(r.h.slice(8) + "/" + r.h.slice(5, 7)) : ""))).join("") : '<p class="s65-v">Todos disponibles</p>'}
        <button type="button" class="s60-cal" style="margin-top:6px;background:#E31B23" onclick="try{s52AbrirCalendario()}catch(e){}">📅 Abrir calendario</button></div></div>`;
}
(function () {
    if (typeof renderFlota !== "function") return;
    const orig = renderFlota;
    renderFlota = function () {
        const r = orig.apply(this, arguments);
        try { if (flotaTab === "turno" && s60Yo() !== "CO") { const pag = document.querySelector("#list .flota-pagina"); if (pag && !pag.querySelector(".s65")) { const t = pag.querySelector(".fl-turno-nota"); (t || pag.firstElementChild).insertAdjacentHTML("afterend", s65Bloque()); } } } catch (e) { console.error("5.14 turno:", e); }
        return r;
    };
})();
(function () {
    const st = document.createElement("style");
    st.textContent = `.s65{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;margin:10px 0}
    .s65-c{background:#fff;border:1px solid #E3E8F0;border-radius:16px;padding:12px}
    .s65-c h4{margin:0 0 8px;font-size:14.5px;display:flex;justify-content:space-between}.s65-c h4 span{background:#EEF3FF;color:#1D3F94;border-radius:99px;padding:0 9px;font-size:12px}
    .s65-li{padding:6px 0;border-top:1px solid #F1F4F8;font-size:13.5px}.s65-li:first-of-type{border-top:0}.s65-li small{display:block;color:#66758C;font-size:12px}
    .s65-v{color:#66758C;font-size:13px;margin:4px 0}`;
    document.head.appendChild(st);
})();
