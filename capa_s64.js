// =========================================================================
// 5.13 · TANDA B2 (capa s64; no borra ni cambia lo anterior)
//  - Hacer un cambio › «🚫 Cancelar ruta»: 3 segundos para arrepentirse. La ruta dice «CANCELADA» en el nombre;
//    la unidad y el operador no se tocan. Se puede quitar la cancelación igual.
//  - Flota › Rutas: editar y agregar rutas (Desarrollo), descargar todas en CSV (Excel). Copiar link ya existía.
//  - Flota › Taller: la hoja «Taller» del archivo Germán es solo información; ya NO pone la unidad «en taller» sola.
//    El estado de la unidad solo cambia si alguien lo pide en la app. Desarrollo, Jefatura y Supervisión pueden editar
//    ubicación, falla, estatus y comentario de cada unidad (queda guardado aparte: tallerEdit).
// =========================================================================
function s64Area() { try { return stuAreaVerificada(); } catch (e) { return ""; } }
function s64DKey() { return fbKey(store.currentDay); }
function s64Cancelada(id) { const s = (store.state || {})[s64DKey()]; return !!(s && s.trips && s.trips[id] && s.trips[id].cancelada); }
// ---------- Cancelar ruta ----------
(function () {
    if (typeof stuAbrirAsignador !== "function") return;
    const orig = stuAbrirAsignador;
    stuAbrirAsignador = function () {
        const r = orig.apply(this, arguments);
        try {
            if (!["Desarrollo", "Supervisión", "Despacho"].includes(s64Area())) return r;
            const c = document.getElementById("sheetContent"); if (!c || c.querySelector("#s64Canc")) return r;
            c.insertAdjacentHTML("beforeend", `<div class="s64-canc"><div class="asg-paso"><span class="num">🚫</span> ¿Se cancela la ruta?</div>
              <p style="font-size:13px;color:var(--ink-soft);margin:0 0 6px">Marca los viajes en el paso 2. Solo cambia el nombre a «CANCELADA»; la unidad y el operador no se tocan.</p>
              <button type="button" class="btn-outline" id="s64Canc" style="border-color:#A3122A;color:#A3122A" onclick="s64Cancelar(this)">🚫 Cancelar ruta de los viajes marcados</button></div>`);
        } catch (e) {}
        return r;
    };
})();
let s64T = null;
function s64Cancelar(b) {
    const ids = [...(typeof ASG !== "undefined" && ASG.sel ? ASG.sel : [])].map(String);
    if (!ids.length) return showAggressiveToast("Primero marca los viajes en el paso 2.");
    if (s64T) { clearInterval(s64T); s64T = null; b.textContent = "🚫 Cancelar ruta de los viajes marcados"; return showAggressiveToast("No se canceló nada."); }
    const quitar = ids.every(s64Cancelada);
    let n = 3; const txt = () => (quitar ? "↩ Se quita la cancelación en " : "🚫 Se cancela en ") + n + "… toca para arrepentirte";
    b.textContent = txt();
    s64T = setInterval(() => {
        n--; if (n > 0) { b.textContent = txt(); return; }
        clearInterval(s64T); s64T = null;
        const dk = s64DKey(), patch = {}, val = quitar ? null : { por: stuQuienSoy(), ts: Date.now() };
        store.state = store.state || {}; store.state[dk] = store.state[dk] || { trips: {} }; store.state[dk].trips = store.state[dk].trips || {};
        ids.forEach(id => { store.state[dk].trips[id] = store.state[dk].trips[id] || {}; if (val) store.state[dk].trips[id].cancelada = val; else delete store.state[dk].trips[id].cancelada; patch["state/" + dk + "/trips/" + id + "/cancelada"] = val; });
        savePatch(patch);
        try { closeSheet(); } catch (e) {}
        try { render(); } catch (e) {}
        showAggressiveToast(quitar ? "Listo: ya no dice cancelada." : "Listo: " + ids.length + " viaje" + (ids.length > 1 ? "s dicen" : " dice") + " CANCELADA.");
    }, 1000);
}
(function () {
    const orig = window.render;
    if (typeof orig !== "function") return;
    window.render = function () {
        const r = orig.apply(this, arguments);
        try {
            document.querySelectorAll("#list .trip[data-id]").forEach(el => {
                const c = s64Cancelada(el.dataset.id); el.classList.toggle("s64-cancelada", c);
                const ru = el.querySelector(".trip-route") || el.querySelector("[class*=route]") || el.querySelector("[class*=ruta]");
                if (ru && c && !ru.querySelector(".s64-tag")) ru.insertAdjacentHTML("beforeend", ' <span class="s64-tag">CANCELADA</span>');
                if (ru && !c) { const t = ru.querySelector(".s64-tag"); if (t) t.remove(); }
            });
        } catch (e) {}
        return r;
    };
})();
// ---------- Rutas: editar, agregar y descargar ----------
function s64PuedeRutas() { return s64Area() === "Desarrollo"; }
function s64RutaEditar(clave) {
    try { clave = decodeURIComponent(clave || ""); } catch (e) {}
    if (!s64PuedeRutas()) return showAggressiveToast("Las rutas las edita Desarrollo.");
    const T = stuTablaTiempos(), r = clave ? (T[clave] || {}) : { m: "ENTRADA" };
    openSheet(`<h2>${clave ? "Editar ruta" : "Agregar ruta"}</h2>
      <label class="s64-l">Tipo</label><select id="s64m" class="input-field"><option ${/entrada/i.test(r.m || "") ? "selected" : ""}>ENTRADA</option><option ${/salida/i.test(r.m || "") ? "selected" : ""}>SALIDA</option></select>
      <label class="s64-l">Ruta (origen - destino)</label><input id="s64r" class="input-field" placeholder="AMALUCAN - CU" value="${escHtml(r.ruta || "")}" ${clave ? "disabled" : ""}>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="s64-l">Km con pasaje</label><input id="s64km" class="input-field" inputmode="decimal" value="${escHtml(r.km ?? "")}"></div>
      <div><label class="s64-l">Km vacío</label><input id="s64kv" class="input-field" inputmode="decimal" value="${escHtml(r.kmVac ?? "")}"></div>
      <div><label class="s64-l">Minutos (real)</label><input id="s64t" class="input-field" inputmode="numeric" value="${escHtml(r.real ?? "")}"></div>
      <div><label class="s64-l">Minutos (Smart)</label><input id="s64ts" class="input-field" inputmode="numeric" value="${escHtml(r.smart ?? "")}"></div></div>
      <label class="s64-l">Link del mapa</label><input id="s64l" class="input-field" placeholder="https://www.google.com/maps/…" value="${escHtml(r.link || "")}">
      <button type="button" class="btn-primary" onclick="s64RutaGuardar('${clave ? tabAttr(clave) : ""}')">Guardar</button>
      <button type="button" class="btn-outline" onclick="closeSheet()">Cancelar</button>`);
}
function s64RutaGuardar(clave) {
    try { clave = decodeURIComponent(clave || ""); } catch (e) {}
    const v = id => (document.getElementById(id) || {}).value || "", num = id => { const x = parseFloat(String(v(id)).replace(",", ".")); return isNaN(x) ? null : x; };
    let rec = clave ? Object.assign({}, stuTablaTiempos()[clave] || {}) : {};
    if (!clave) {
        const partes = v("s64r").split(/\s+-\s+|-/).map(x => x.trim()).filter(Boolean);
        if (partes.length < 2) return showAggressiveToast("Escribe la ruta como «ORIGEN - DESTINO».");
        rec.o = stuLugarNorm(partes[0]); rec.d = stuLugarNorm(partes.slice(1).join(" ")); rec.ruta = v("s64r").trim().toUpperCase(); clave = rec.o + "|" + rec.d;
        if (stuTablaTiempos()[clave]) return showAggressiveToast("Esa ruta ya existe: búscala y edítala.");
    }
    Object.assign(rec, { m: v("s64m"), km: num("s64km"), kmVac: num("s64kv"), real: num("s64t"), smart: num("s64ts"), link: v("s64l").trim(), editado: { por: stuQuienSoy(), ts: Date.now() } });
    store.tiemposRutas = store.tiemposRutas || {}; store.tiemposRutas[clave] = rec;
    savePatch({ ["tiemposRutas/" + clave]: rec });
    closeSheet(); try { renderFlota(); } catch (e) {} showAggressiveToast("Ruta guardada.");
}
function s64RutasCsv() {
    const T = stuTablaTiempos(), c = x => { x = x == null ? "" : String(x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const filas = [["Tipo", "Ruta", "Km con pasaje", "Km vacío", "Minutos real", "Minutos Smart", "Link del mapa"]].concat(Object.values(T).filter(r => r && r.ruta).sort((a, b) => a.ruta.localeCompare(b.ruta, "es")).map(r => [r.m, r.ruta, r.km, r.kmVac, r.real, r.smart, r.link]));
    stuDescargarBlob(new Blob(["﻿" + filas.map(f => f.map(c).join(",")).join("\r\n")], { type: "text/csv" }), "Rutas_STU_" + s52HoyIso() + ".csv");
}
// ---------- Taller: la hoja es información; el estado solo cambia en la app ----------
(function () {
    if (typeof stuAplicarTallerYFaltantes !== "function") return;
    const orig = stuAplicarTallerYFaltantes;
    stuAplicarTallerYFaltantes = function (p) {
        const antes = Object.assign({}, store.unassignedReasons || {});
        const r = orig.apply(this, arguments);
        try {
            const R = store.unassignedReasons || {};
            Object.keys(R).forEach(k => { if (FLOTA_SET.has(k) && R[k] === "Taller" && antes[k] !== "Taller") delete R[k]; });
            Object.keys(antes).forEach(k => { if (antes[k] === "Taller" && !R[k]) R[k] = "Taller"; });
            window.render();
        } catch (e) {}
        return r;
    };
})();
(function () {
    // la lista de la hoja ya no cuenta como «en taller»; cuenta solo el estado que se pone en la app
    const orig = isUnidadEnTallerOInhabil;
    isUnidadEnTallerOInhabil = function (u) {
        const guard = store.tallerDB; store.tallerDB = {};
        try { return orig.apply(this, arguments); } finally { store.tallerDB = guard; }
    };
})();
function s64PuedeTaller() { return ["Desarrollo", "Jefatura", "Supervisión"].includes(s64Area()); }
(function () {
    if (typeof s56TallerFilas !== "function") return;
    const orig = s56TallerFilas;
    s56TallerFilas = function () {
        const L = orig.apply(this, arguments), E = store.tallerEdit || {};
        return L.map(r => { const e = E[String(r.u)]; if (!e) return r; const x = Object.assign({}, r); if (e.ub) x.ub = e.ub; if (e.falla) x.falla = e.falla; if (e.com) x.com = e.com; if (e.est) { x.est = e.est; const n = s56Norm(e.est); x.paso = /listo|lista/.test(n) ? 3 : /reparacion|proceso/.test(n) ? 2 : /diagnost/.test(n) ? 1 : 0; } x.editado = true; return x; });
    };
})();
let s64TallerEd = false;
function s64TallerEditar(u) {
    const r = (s56TallerFilas().find(x => String(x.u) === String(u)) || { u });
    openSheet(`<h2>Unidad ${escHtml(u)} · taller</h2><p style="font-size:13px;color:var(--ink-soft)">Lo que cambies aquí se queda en la app aunque vuelvas a subir el archivo. No pone ni quita la unidad de Flota.</p>
      <label class="s64-l">Ubicación</label><input id="s64ub" class="input-field" value="${escHtml(r.ub || "")}">
      <label class="s64-l">Falla</label><textarea id="s64fa" class="input-field" rows="2">${escHtml(r.falla || "")}</textarea>
      <label class="s64-l">Estatus</label><select id="s64es" class="input-field">${["", "Sin ingresar", "Diagnóstico", "En reparación", "En proceso", "Lista"].map(o => `<option ${String(r.est || "") === o ? "selected" : ""}>${o}</option>`).join("")}</select>
      <label class="s64-l">Comentario</label><textarea id="s64co" class="input-field" rows="2">${escHtml(r.com || "")}</textarea>
      <button type="button" class="btn-primary" onclick="s64TallerGuardar('${tabAttr(String(u))}')">Guardar</button>
      <button type="button" class="btn-outline" onclick="closeSheet()">Cancelar</button>`);
}
function s64TallerGuardar(u) {
    const v = id => ((document.getElementById(id) || {}).value || "").trim();
    const e = { ub: v("s64ub"), falla: v("s64fa"), est: v("s64es"), com: v("s64co"), por: stuQuienSoy(), ts: Date.now() };
    store.tallerEdit = store.tallerEdit || {}; store.tallerEdit[u] = e;
    savePatch({ ["tallerEdit/" + u]: e });
    closeSheet(); try { renderFlota(); } catch (x) {} showAggressiveToast("Guardado.");
}
function s64TallerFila(u) { if (s64TallerEd) return s64TallerEditar(u); try { stuAbrirFichaUnidad(u); } catch (e) {} }
(function () {
    if (typeof s56TallerHtml === "function") {
        const orig = s56TallerHtml;
        s56TallerHtml = function () {
            let h = orig.apply(this, arguments).replace(/onclick="stuAbrirFichaUnidad\(/g, 'onclick="s64TallerFila(');
            h = h.replace("(solo para ver; no cambia Flota)", "(la hoja es solo información: no pone ni quita unidades de Flota)");
            if (s64PuedeTaller()) h = h.replace('<div class="s56-tw">', `<div class="s64-bar"><button type="button" class="s60-cal" style="background:${s64TallerEd ? "#15803D" : "#1D3F94"}" onclick="s64TallerEd=!s64TallerEd;renderFlota()">${s64TallerEd ? "✅ Toca una unidad para editarla (toca aquí para terminar)" : "✏️ Editar taller"}</button></div><div class="s56-tw">`);
            return h;
        };
    }
    if (typeof s56RutasHtml === "function") {
        const orig = s56RutasHtml;
        s56RutasHtml = function () {
            let h = orig.apply(this, arguments);
            const barra = `<div class="s64-bar"><button type="button" class="s60-cal" onclick="s64RutasCsv()">⬇ Descargar rutas (Excel)</button>${s64PuedeRutas() ? `<button type="button" class="s60-cal" style="background:#15803D" onclick="s64RutaEditar('')">＋ Agregar ruta</button>` : ""}</div>`;
            h = h.replace('<div class="s56-barra">', barra + '<div class="s56-barra">');
            if (s64PuedeRutas()) {
                const T = stuTablaTiempos(), porNombre = {}; Object.keys(T).forEach(k => { if (T[k] && T[k].ruta) porNombre[T[k].ruta] = k; });
                h = h.replace(/<span class="s56-det"><b>([^<]*)<\/b>/g, (m, nom) => { const k = porNombre[nom.replace(/&amp;/g, "&")]; return k ? m.replace("<b>", `<button type="button" class="s64-ed" title="Editar" onclick="event.stopPropagation();s64RutaEditar('${tabAttr(k)}')">✏️</button><b>`) : m; });
            }
            return h;
        };
    }
})();
(function () {
    const st = document.createElement("style");
    st.textContent = `.s64-canc{margin-top:14px;border-top:1px dashed #E2B4BA;padding-top:6px}
    .s64-tag{display:inline-block;background:#A3122A;color:#fff;font-size:10.5px;font-weight:900;border-radius:6px;padding:1px 6px;letter-spacing:.4px;vertical-align:middle}
    .s64-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
    .s64-ed{border:0;background:#EEF3FF;border-radius:8px;margin-right:6px;cursor:pointer;font-size:13px;padding:2px 6px}
    .s64-l{display:block;font-size:13px;font-weight:700;margin:8px 0 3px}`;
    document.head.appendChild(st);
})();
