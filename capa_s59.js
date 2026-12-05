// =========================================================================
// 5.7.2 · BLINDAJE DE LA NUBE (capa s59; no borra ni cambia nada de lo anterior)
//  1) Punto medio: todo se lee de la nube. En el equipo solo queda lo que falta subir (stu54_cola).
//     La copia completa del rol (stu_buap_cache_v7) ya no se carga ni se guarda; se borra cuando la nube ya respondió.
//  2) Nadie arranca hojas: «subir todo» (saveStore) no corre hasta que llegó la nube en esta sesión,
//     y se bloquea si este equipo tiene menos historial, permisos, estados o días con cambios que la nube.
//  3) Foto previa: antes de «subir todo» se guarda cómo estaba la nube (operaciones_v6_previos, 90 días).
//  4) Respaldos: diario 30 días (expediente/{día}/respaldo) y mensual 12 meses (operaciones_v6_respaldo_mes/{AAAA-MM}).
//  5) Revisar mi información (todos) y Restaurar desde respaldo (Desarrollo): regresa solo lo que falta.
// =========================================================================
const S59 = { lista: false, nube: null, foto: null, fotoTs: 0, ultimaFoto: 0, ts: 0 };
const S59_PREVIOS = "operaciones_v6_previos";
const S59_MES = "operaciones_v6_respaldo_mes";
function s59Cuenta(o) {
    o = o || {};
    const n = x => !x ? 0 : Array.isArray(x) ? x.filter(Boolean).length : Object.keys(x).length;
    const n2 = x => !x ? 0 : Object.values(x).reduce((t, v) => t + (v && typeof v === "object" ? n(v) : 0), 0);
    return { dias: n(o.days), estados: n(o.state), hist: n(o.globalHistory), permisos: n2(o.estadosRango), estDia: n2(o.estadosDia), ops: n(o.operadoresDB) };
}
function s59MiArea() { try { return stuAreaVerificada() || "Consulta"; } catch (e) { return "Consulta"; } }
function s59Hoy() { return s52HoyIso(); }
function s59Mes(iso) { return String(iso || s59Hoy()).slice(0, 7); }

// ---------- 1) y 2) la nube manda ----------
(function () {
    const orig = procesarDatosDeNube;
    procesarDatosDeNube = function (snap) {
        let v = null; try { v = snap && snap.val(); } catch (e) {}
        const r = orig.apply(this, arguments);
        // se cuenta DESPUÉS de acomodar los datos, para comparar parejo contra este equipo
        if (v) { try { S59.nube = s59Cuenta(store); S59.foto = v; S59.ts = Date.now(); } catch (e) {} }
        if (!S59.lista && S59.nube) {
            S59.lista = true;
            // la copia vieja del rol ya no sirve: se borra para liberar el cajón chico (la nube ya respondió)
            try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
            // días de puntualidad guardados de más (antes 20; ahora 3)
            try { const lista = JSON.parse(localStorage.getItem("stu_pun_dias") || "[]"); while (lista.length > PUN_CACHE_DIAS) localStorage.removeItem("stu_pun_" + lista.shift()); localStorage.setItem("stu_pun_dias", JSON.stringify(lista)); } catch (e) {}
        }
        return r;
    };
})();
(function () {
    const orig = saveStore;
    saveStore = function (onComplete) {
        const avisa = (t, err) => { try { showAggressiveToast(t); } catch (e) {} try { setSyncStatus(false, "No se subió", true); } catch (e) {} if (typeof onComplete === "function") onComplete(new Error(err || t)); };
        if (!S59.lista || !S59.nube) return avisa("Todavía no llega la información de la nube. Espera a que diga «En línea» y vuelve a intentar.", "La nube todavía no responde");
        const loc = s59Cuenta(store), nb = S59.nube, menos = [];
        if (loc.hist < nb.hist) menos.push("historial de cambios (" + loc.hist + " aquí, " + nb.hist + " en la nube)");
        if (loc.permisos < nb.permisos) menos.push("permisos con fechas (" + loc.permisos + " aquí, " + nb.permisos + " en la nube)");
        const borraEstDia = !!window._s59BorraEstDia; window._s59BorraEstDia = false;
        if (loc.estDia < nb.estDia && !borraEstDia) menos.push("estados por día (" + loc.estDia + " aquí, " + nb.estDia + " en la nube)");
        if (loc.estados < nb.estados && loc.dias >= nb.dias) menos.push("días con cambios (" + loc.estados + " aquí, " + nb.estados + " en la nube)");
        if (menos.length) {
            try { s59Bitacora("bloqueado", "Este equipo quiso subir todo con menos información que la nube: " + menos.join("; ")); } catch (e) {}
            return avisa("🛡️ No se subió: este equipo tiene MENOS información que la nube (" + menos[0] + "). Así se evita borrar lo de todos. Abre Menú › Ajustes › Revisar mi información.", "Bloqueado por el blindaje");
        }
        s59FotoPrevia("Antes de subir todo");
        return orig.apply(this, arguments);
    };
})();
function s59Bitacora(tipo, txt) {
    try { if (stuNubeLista()) firebase.database().ref(S59_PREVIOS + "_bitacora").push({ tipo, txt: String(txt).slice(0, 500), por: stuQuienSoy(), ts: Date.now() }).catch(() => {}); } catch (e) {}
}

// ---------- 3) foto previa (máximo una cada 30 min) ----------
function s59FotoPrevia(motivo, forzar) {
    try {
        if (!stuNubeLista() || !S59.foto) return Promise.resolve(false);
        if (!forzar && Date.now() - S59.ultimaFoto < 30 * 60000) return Promise.resolve(false);
        S59.ultimaFoto = Date.now();
        const json = JSON.stringify(S59.foto), ts = Date.now();
        return firebase.database().ref(S59_PREVIOS + "/" + ts).set({ json, motivo: String(motivo || ""), por: stuQuienSoy(), ts, kb: Math.round(json.length / 1024), version: STU_VERSION.split(" ")[0] })
            .then(() => { s59LimpiarViejos(); return true; }).catch(() => false);
    } catch (e) { return Promise.resolve(false); }
}
// Lo de más de 90 días (fotos) y 12 meses (respaldos mensuales) lo limpia el equipo de Desarrollo
function s59LimpiarViejos() {
    if (s59MiArea() !== "Desarrollo") return;
    const db = firebase.database();
    db.ref(S59_PREVIOS).orderByKey().endAt(String(Date.now() - 90 * 86400000)).limitToFirst(20).once("value").then(s => { Object.keys(s.val() || {}).forEach(k => db.ref(S59_PREVIOS + "/" + k).remove().catch(() => {})); }).catch(() => {});
    const d = new Date(); d.setMonth(d.getMonth() - 12);
    const limite = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    db.ref(S59_MES).orderByKey().endAt(limite).limitToFirst(6).once("value").then(s => { Object.keys(s.val() || {}).filter(k => k < limite).forEach(k => db.ref(S59_MES + "/" + k).remove().catch(() => {})); }).catch(() => {});
}

// ---------- 4) respaldo mensual (12 meses) ----------
function s59RespaldoMensual() {
    try {
        if (!S59.lista || !s54PuedeRespaldar() || !navigator.onLine || !S59.foto) return;
        const ref = firebase.database().ref(S59_MES + "/" + s59Mes());
        ref.child("ts").once("value").then(s => {
            if (s.val()) return;
            const json = JSON.stringify(sanitizeObjectForFirebase(vxSinExtras(() => JSON.parse(JSON.stringify(S59.foto)))));
            return ref.set({ json, ts: Date.now(), por: stuQuienSoy(), kb: Math.round(json.length / 1024), dia: s59Hoy() });
        }).catch(() => {});
    } catch (e) {}
}
setTimeout(function cada() { s59RespaldoMensual(); setTimeout(cada, 60 * 60000); }, 3 * 60000);

// ---------- 5) Revisar mi información ----------
function s59TamCajon() { let t = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); t += (k.length + (localStorage.getItem(k) || "").length) * 2; } } catch (e) {} return Math.round(t / 1024); }
async function s59Revisar() {
    const nb = S59.nube, loc = s59Cuenta(store), pend = s54Pendientes();
    let pds = "…";
    openSheet(`<h2>🛡️ Revisar mi información</h2><div id="s59Rev"><p>Revisando la nube…</p></div><button type="button" class="btn-primary" onclick="closeSheet()">Listo</button>`);
    try { const v = (await Promise.race([firebase.database().ref(PD_RAIZ).once("value"), new Promise((_, m) => setTimeout(() => m(new Error("tardó")), 12000))])).val() || {}; pds = String(Object.keys(v).length); } catch (e) { pds = "no se pudo leer"; }
    const fila = (t, a, b) => `<tr><td>${t}</td><td style="text-align:right"><b>${a}</b></td>${b === undefined ? "" : `<td style="text-align:right">${b}</td>`}</tr>`;
    const ok = nb && loc.hist >= nb.hist && loc.permisos >= nb.permisos;
    const caja = document.getElementById("s59Rev"); if (!caja) return;
    caja.innerHTML = `
      <p style="font-size:14px">${!S59.lista ? "⏳ Todavía no llega la información de la nube. Revisa tu internet." : ok ? "✅ Este equipo está al día con la nube." : "⚠️ Este equipo tiene menos que la nube. Toca «Volver a bajar todo»."}</p>
      <table style="width:100%;font-size:13.5px;border-collapse:collapse"><tr><th style="text-align:left">Qué</th><th style="text-align:right">En la nube</th><th style="text-align:right">En este equipo</th></tr>
        ${fila("Días del rol en la app", nb ? nb.dias : "—", loc.dias)}
        ${fila("Cambios en el historial", nb ? nb.hist : "—", loc.hist)}
        ${fila("Permisos con fechas", nb ? nb.permisos : "—", loc.permisos)}
        ${fila("Estados por día", nb ? nb.estDia : "—", loc.estDia)}
        ${fila("Operadores", nb ? nb.ops : "—", loc.ops)}
        ${fila("Pendientes (Agenda)", pds, "—")}
      </table>
      <p style="font-size:13px;margin-top:10px">Cambios de este equipo que faltan subir: <b>${pend}</b>${pend ? " · no cierres sesión ni borres datos hasta que se suban" : ""}<br>Memoria usada en este equipo: <b>${s59TamCajon()} KB</b> (la copia del rol ya no se guarda aquí; todo se lee de la nube)</p>
      ${pend ? `<button type="button" class="btn-outline" onclick="s54Cola().forEach(x=>s54Enviar(x,0));showAggressiveToast('Subiendo cambios pendientes…')">Subir mis cambios pendientes ahora</button>` : ""}
      <button type="button" class="btn-outline" onclick="s59VolverABajar()">Volver a bajar todo de la nube</button>
      ${["Jefatura", "Desarrollo"].includes(s59MiArea()) ? `<button type="button" class="btn-outline" onclick="s54VerRespaldos()">Respaldos (30 días y 12 meses)</button>` : ""}`;
}
function s59VolverABajar() {
    const pend = s54Pendientes();
    if (pend) return showAggressiveToast("Primero se suben tus " + pend + " cambios pendientes. Toca «Subir mis cambios pendientes ahora» y espera a que diga En línea.");
    try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
    showAggressiveToast("Bajando todo de la nube…");
    setTimeout(() => location.reload(), 600);
}

// ---------- Respaldos: 30 días y 12 meses, con Restaurar (Desarrollo) ----------
s54VerRespaldos = function () {
    if (!["Jefatura", "Desarrollo"].includes(s59MiArea())) return showAggressiveToast("Los respaldos los ven Jefatura y Desarrollo.");
    const dias = Array.from({ length: 30 }, (_, i) => s54IsoMenos(i));
    const meses = Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
    const dev = s59MiArea() === "Desarrollo";
    const btn = (tipo, k) => `<button type="button" class="btn-outline" onclick="s59BajarResp('${tipo}','${k}')">Descargar</button>${dev ? `<button type="button" class="btn-outline" onclick="s59Restaurar('${tipo}','${k}')">Restaurar lo que falta</button>` : ""}`;
    openSheet(`<h2>Respaldos</h2>
      <p style="font-size:13px;color:var(--ink-soft)">Uno al día (últimos 30) y uno al mes (últimos 12). Descargar no cambia nada. «Restaurar lo que falta» regresa días, cambios, permisos y estados que ya no estén, sin borrar lo nuevo.</p>
      <h3 style="margin:10px 0 4px">Por día</h3><div class="s54-resp">${dias.map(d => `<div><b>${typeof cdFechaTxt === "function" ? cdFechaTxt(d) : d}</b>${btn("dia", d)}</div>`).join("")}</div>
      <h3 style="margin:10px 0 4px">Por mes</h3><div class="s54-resp">${meses.map(m => `<div><b>${m}</b>${btn("mes", m)}</div>`).join("")}</div>
      <p style="font-size:12px;color:var(--ink-soft)">Cambios de este equipo sin subir: <b>${s54Pendientes()}</b></p>
      <button type="button" class="btn-primary" onclick="closeSheet()">Listo</button>`);
};
function s59RefResp(tipo, k) { return firebase.database().ref(tipo === "mes" ? S59_MES + "/" + k : "operaciones_v6_expediente/" + k + "/respaldo"); }
function s59BajarResp(tipo, k) {
    showAggressiveToast("Buscando el respaldo…");
    s59RefResp(tipo, k).once("value").then(s => {
        const r = s.val(); if (!r || !r.json) return showAggressiveToast(tipo === "mes" ? "Ese mes no tiene respaldo." : "Ese día no hay respaldo.");
        stuDescargarBlob(new Blob([r.json], { type: "application/json" }), `Respaldo_base_${k}.json`);
    }).catch(e => showAggressiveToast("No se pudo bajar: " + e.message));
}
// Qué tiene el respaldo que hoy ya no está (nunca toca lo que sí está)
function s59Faltantes(b) {
    const out = { rutas: {}, n: { dias: 0, estados: 0, hist: 0, permisos: 0, estDia: 0, ops: 0 }, nuevosHist: [] };
    const hoyMenos = s54IsoMenos(typeof CD_DIAS_EN_APP === "number" ? CD_DIAS_EN_APP : 10);
    const isoDe = (k, d) => { if (d && d.fecha) return String(d.fecha).slice(0, 10); const prev = store.days[k]; try { store.days[k] = d; return stuIsoDia(k); } catch (e) { return ""; } finally { if (prev === undefined) delete store.days[k]; else store.days[k] = prev; } };
    Object.entries(b.days || {}).forEach(([k, d]) => {
        if (!d || (store.days || {})[k]) return;
        const iso = isoDe(k, d); if (iso && iso < hoyMenos) return; // los viejos ya viven en el archivo de días
        out.rutas["days/" + k] = d; out.n.dias++;
        if ((b.state || {})[k] && !(store.state || {})[k]) { out.rutas["state/" + k] = b.state[k]; out.n.estados++; }
    });
    Object.entries(b.state || {}).forEach(([k, v]) => { if (v && Object.keys(v.trips || {}).length && !(store.state || {})[k] && (store.days || {})[k] && !out.rutas["state/" + k]) { out.rutas["state/" + k] = v; out.n.estados++; } });
    Object.entries(b.estadosRango || {}).forEach(([k, v]) => {
        const hoy = (store.estadosRango || {})[k] || {};
        Object.entries(v || {}).forEach(([id, x]) => { if (!hoy[id]) { out.rutas["estadosRango/" + k + "/" + id] = x; out.n.permisos++; } });
    });
    Object.entries(b.estadosDia || {}).forEach(([dia, v]) => {
        const hoy = (store.estadosDia || {})[dia] || {};
        Object.entries(v || {}).forEach(([op, x]) => { if (hoy[op] === undefined) { out.rutas["estadosDia/" + dia + "/" + op] = x; out.n.estDia++; } });
    });
    Object.entries(b.operadoresDB || {}).forEach(([k, v]) => { if (!(store.operadoresDB || {})[k]) { out.rutas["operadoresDB/" + k] = v; out.n.ops++; } });
    const ids = new Set((store.globalHistory || []).map(h => h && String(h.id)));
    const hb = Array.isArray(b.globalHistory) ? b.globalHistory : Object.values(b.globalHistory || {});
    hb.forEach(h => { if (h && h.id && !ids.has(String(h.id))) { out.nuevosHist.push(h); out.n.hist++; } });
    return out;
}
async function s59Restaurar(tipo, k) {
    if (s59MiArea() !== "Desarrollo") return showAggressiveToast("Restaurar es solo para Desarrollo.");
    if (!S59.lista) return showAggressiveToast("Espera a que diga «En línea».");
    showAggressiveToast("Revisando qué falta…");
    let b = null;
    try { const r = (await s59RefResp(tipo, k).once("value")).val(); b = r && r.json ? JSON.parse(r.json) : null; } catch (e) {}
    if (!b) return showAggressiveToast("No se encontró ese respaldo.");
    const f = s59Faltantes(b), n = f.n, total = n.dias + n.estados + n.hist + n.permisos + n.estDia + n.ops;
    window._s59Pend = { f, tipo, k };
    openSheet(`<h2>Restaurar desde el respaldo ${escHtml(k)}</h2>
      ${total ? `<p>Esto está en el respaldo y hoy <b>no</b> está en la nube:</p>
      <ul style="font-size:14px;line-height:1.6"><li>Días del rol: <b>${n.dias}</b></li><li>Días con cambios y marcas: <b>${n.estados}</b></li><li>Cambios del historial: <b>${n.hist}</b></li><li>Permisos con fechas: <b>${n.permisos}</b></li><li>Estados por día: <b>${n.estDia}</b></li><li>Operadores: <b>${n.ops}</b></li></ul>
      <p style="font-size:13px;color:var(--ink-soft)">Solo se agrega lo que falta. Lo que se hizo después del respaldo no se toca. Antes se guarda una foto de cómo está todo, por si hay que regresar.</p>
      <button type="button" class="btn-primary" onclick="s59RestaurarYa()">Regresar lo que falta</button>` : `<p>✅ No falta nada: todo lo de ese respaldo sigue en la nube.</p>`}
      <button type="button" class="btn-outline" onclick="closeSheet()">Cancelar</button>`);
}
async function s59RestaurarYa() {
    const p = window._s59Pend; if (!p) return;
    window._s59Pend = null;
    await s59FotoPrevia("Antes de restaurar " + p.k, true);
    const up = Object.assign({}, p.f.rutas), base = Array.isArray(store.globalHistory) ? store.globalHistory.length : Object.keys(store.globalHistory || {}).length;
    p.f.nuevosHist.forEach((h, i) => { up["globalHistory/" + (base + i)] = h; });
    if (!Object.keys(up).length) { closeSheet(); return; }
    try {
        const limpio = {}; Object.keys(up).forEach(k => { limpio[k] = sanitizeObjectForFirebase(JSON.parse(JSON.stringify(up[k]))); }); // las rutas «a/b» no se tocan
        await db.update(limpio);
        s59Bitacora("restaurar", "Se restauró desde " + p.tipo + " " + p.k + ": " + JSON.stringify(p.f.n));
        closeSheet(); showAggressiveToast("✅ Se regresó lo que faltaba. Se está actualizando la pantalla.");
    } catch (e) { showAggressiveToast("No se pudo restaurar: " + e.message); }
}

// ---------- Menú › Ajustes: «Revisar mi información» para todos ----------
(function () {
    const orig = window.renderMenu;
    if (typeof orig !== "function") return;
    window.renderMenu = function () {
        const r = orig.apply(this, arguments);
        try {
            const caja = document.querySelector(".mn-ajustes");
            if (caja && !caja.querySelector("[data-s59]")) {
                const ico = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
                caja.insertAdjacentHTML("afterbegin", `<button type="button" class="mn-aj" data-s59="1" onclick="s59Revisar()">${ico}<b>Revisar mi información</b><small>Nube contra este equipo</small></button>`);
            }
            caja && caja.querySelectorAll(".mn-aj small").forEach(s => { if (s.textContent === "Uno al día, últimos 7") s.textContent = "30 días y 12 meses"; });
        } catch (e) {}
        return r;
    };
})();
