// =========================================================================
// 5.9 · MÁS RÁPIDA, MENOS BATERÍA Y SIN INTERNET (capa s61; no borra ni cambia lo anterior)
//  1) Cuando la app está en segundo plano (pantalla apagada u otra pestaña) NO recalcula ni repinta con cada
//     cambio de los demás: lo hace una sola vez al volver. Ahorra batería. (Firebase ya solo manda lo que cambió.)
//  2) Copia «de hoy y mañana» para abrir rápido y ver el rol sin internet. Nunca se sube: solo se lee.
//     Lo que marques sin señal se guarda en la fila de pendientes (stu54_cola) y se sube solo al volver.
//  3) Medidor de velocidad en «Revisar mi información»: cuánto pesa cada parte de la nube y cuánto tarda.
// =========================================================================
const S61 = { ms: 0, veces: 0, lectura: false, pendiente: null, cargaIni: Date.now(), primeraMs: 0 };
const S61_LLAVE = "stu61_lectura";
// ---------- 1) en segundo plano no se trabaja de más ----------
(function () {
    const orig = procesarDatosDeNube;
    procesarDatosDeNube = function (snap, primera) {
        if (!primera && document.hidden && S59.lista) { S61.pendiente = [snap, primera]; return; }
        const t0 = performance.now(); let r;
        try { r = orig.apply(this, arguments); }
        finally {
            S61.ms = Math.round(performance.now() - t0); S61.veces++;
            if (!S61.primeraMs) S61.primeraMs = Date.now() - S61.cargaIni;
            if (S61.lectura) { S61.lectura = false; s61Franja(""); }
            clearTimeout(S61._g); S61._g = setTimeout(s61GuardarLectura, 5000);
        }
        return r;
    };
    document.addEventListener("visibilitychange", () => {
        if (document.hidden || !S61.pendiente) return;
        const p = S61.pendiente; S61.pendiente = null;
        try { procesarDatosDeNube(p[0], p[1]); } catch (e) { console.error("5.9 al volver:", e); }
    });
})();
// ---------- 2) copia de hoy y mañana (solo para leer) ----------
function s61Iso(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function s61GuardarLectura() {
    try {
        if (!S59.lista) return;
        const quiero = [s61Iso(0), s61Iso(1)], days = {}, state = {};
        Object.keys(store.days || {}).forEach(k => { let iso = ""; try { iso = stuIsoDia(k); } catch (e) {} if (quiero.includes(iso)) { days[k] = store.days[k]; if ((store.state || {})[k]) state[k] = store.state[k]; } });
        if (!Object.keys(days).length) return;
        const json = vxSinExtras(() => JSON.stringify({ ts: Date.now(), currentDay: days[store.currentDay] ? store.currentDay : Object.keys(days)[0], diasOrden: (store.diasOrden || []).filter(k => days[k]), days, state, operadoresDB: store.operadoresDB || {}, operadoresMeta: store.operadoresMeta || {} }));
        if (json.length > 1500000) return; // más de 1.5 MB no se guarda (no se llena la memoria)
        localStorage.setItem(S61_LLAVE, json);
    } catch (e) {}
}
function s61Franja(t) {
    let f = document.getElementById("s61Franja");
    if (!t) { if (f) f.remove(); return; }
    if (!f) { f = document.createElement("div"); f.id = "s61Franja"; document.body.appendChild(f); }
    f.textContent = t;
}
(function s61AbrirSinRed() {
    setTimeout(() => {
        if (S59.lista) return;
        let c = null; try { c = JSON.parse(localStorage.getItem(S61_LLAVE) || "null"); } catch (e) {}
        if (!c || !c.days || Date.now() - c.ts > 3 * 86400000) return;
        if (Object.keys(store.days || {}).length) return; // ya hay algo en pantalla
        store.days = c.days; store.state = Object.assign(store.state || {}, c.state || {}); store.diasOrden = c.diasOrden || Object.keys(c.days);
        store.operadoresDB = Object.keys(store.operadoresDB || {}).length ? store.operadoresDB : (c.operadoresDB || {});
        store.operadoresMeta = Object.keys(store.operadoresMeta || {}).length ? store.operadoresMeta : (c.operadoresMeta || {});
        store.currentDay = c.currentDay;
        S61.lectura = true;
        try { render(); } catch (e) {}
        const h = new Date(c.ts);
        s61Franja("📴 Sin internet · ves la copia de las " + String(h.getHours()).padStart(2, "0") + ":" + String(h.getMinutes()).padStart(2, "0") + " · lo que marques se sube solo al volver la señal");
    }, 2500);
})();
// ---------- 3) medidor de velocidad ----------
function s61Pesos() {
    const out = [];
    try { const f = S59.foto || {}; Object.keys(f).forEach(k => out.push([k, Math.round(JSON.stringify(f[k]).length / 1024)])); } catch (e) {}
    return out.sort((a, b) => b[1] - a[1]);
}
(function () {
    const orig = s59Revisar;
    s59Revisar = async function () {
        const r = await orig.apply(this, arguments);
        try {
            const caja = document.getElementById("s59Rev"); if (!caja) return r;
            const P = s61Pesos(), tot = P.reduce((s, x) => s + x[1], 0);
            const nombre = { days: "Días del rol", state: "Marcas y cambios por día", globalHistory: "Historial de cambios", estadosRango: "Permisos con fechas", estadosDia: "Estados por día", operadoresDB: "Operadores", operadoresMeta: "Datos de operadores", tallerDB: "Taller" };
            caja.insertAdjacentHTML("beforeend", `<details style="margin-top:10px"><summary style="font-weight:700;cursor:pointer">⚡ Velocidad de este equipo</summary>
              <p style="font-size:13px">Abrir y bajar todo: <b>${(S61.primeraMs / 1000).toFixed(1)} s</b> · cada actualización tarda <b>${S61.ms} ms</b> en este equipo · actualizaciones recibidas: ${S61.veces}</p>
              <p style="font-size:13px;margin:4px 0">La nube pesa <b>${tot >= 1024 ? (tot / 1024).toFixed(1) + " MB" : tot + " KB"}</b> al abrir. Después solo llega lo que cambia.</p>
              <table style="width:100%;font-size:12.5px">${P.slice(0, 8).map(([k, kb]) => `<tr><td>${escHtml(nombre[k] || k)}</td><td style="text-align:right">${kb >= 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"}</td></tr>`).join("")}</table></details>`);
        } catch (e) {}
        return r;
    };
})();
(function () {
    const st = document.createElement("style");
    st.textContent = "#s61Franja{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:60;background:#0B1A30;color:#fff;font-weight:700;font-size:12.5px;padding:8px 14px;border-radius:99px;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:94vw;text-align:center}";
    document.head.appendChild(st);
})();
