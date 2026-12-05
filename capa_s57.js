
// =========================================================================
// 5.5/5.6 · OPERADORES (capa s57, encima de la 5.4; no borra ni cambia nada de lo anterior)
// 5.6: reportes por unidad (le llegan a quien traía la unidad), detalle de excesos global en la nube (repdia),
//      diésel de la bomba a cada operador, mapas/km de la hoja RUTAS, límites de los excesos y «Reportes por periodo».
// - Menú › sección «Operadores» (después de Revisar/Configurar). Cada renglón abre modulos/operadores.html.
// - Puente con la app de operadores (carpeta operadores/). Todo vive en Firebase › operadores_app
//   (nodo aparte; operaciones_v6 no cambia). Reglas nuevas en firebase/reglas-firebase.json.
// - Manda a cada operador su rol de hoy y mañana (solo lo que cambió, como máximo cada minuto).
// - YA LLEGUÉ del operador → positivo en Activas (marca «App operador» en m52/p), si está dentro del radio del punto.
// - Emergencia del operador → alarma y franja roja en Rol Operativo.
// - Reportes del día (excesos, eventos, puntualidad) → a cada operador solo lo suyo.
// =========================================================================
const S57_RAIZ = "operadores_app";
const S57_PUEDE = {
    asistencia: ["Torre de Control", "Despacho", "Supervisión", "Jefatura", "Desarrollo"],
    emergencias: ["Torre de Control", "Despacho", "Supervisión", "Jefatura", "Desarrollo"],
    avisos: ["Torre de Control", "Despacho", "Supervisión", "Jefatura", "Desarrollo"],
    voz: ["Torre de Control", "Supervisión", "Jefatura", "Desarrollo"],
    permisos: ["Supervisión", "Jefatura", "Desarrollo"],
    vextra: ["Despacho", "Supervisión", "Jefatura", "Desarrollo"],
    checklist: ["Torre de Control", "Supervisión", "Jefatura", "Desarrollo"],
    diesel: ["Torre de Control", "Supervisión", "Jefatura", "Desarrollo"],
    seguimiento: ["Supervisión", "Jefatura", "Desarrollo"],
    cuentas: ["Supervisión", "Jefatura", "Desarrollo"],
    llegadas: ["Supervisión", "Jefatura", "Desarrollo"],
    directorio: ["Torre de Control", "Despacho", "Supervisión", "Jefatura", "Desarrollo"],
    ajustes: ["Supervisión", "Jefatura", "Desarrollo"]
};
Object.assign(MN_ICO, {
    s57Asis: '<path d="M20 6 9 17l-5-5"/>',
    s57Emerg: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17v.01"/>',
    s57Avisos: '<path d="M3 11l18-8-8 18-2-8z"/>',
    s57Voz: '<path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    s57Perm: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M8 12h8M8 16h5"/>',
    s57Extra: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    s57Chk: '<path d="M9 3h6v4H9zM6 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1"/><path d="m8 13 2 2 5-5"/>',
    s57Diesel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M4 21h11M15 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
    s57Seg: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    s57Cuentas: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 4a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 6"/>',
    s57Lleg: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    s57Dir: '<path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11M9 8h5M9 11h5"/>',
    s57Aj: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'
});
STU_MODULOS.operadores = { titulo: "Operadores", archivo: "modulos/operadores.html" };
// 5.7: «Reportes por periodo» ahora vive dentro de Reportes (el registro queda para no romper enlaces viejos)
STU_MODULOS.reportesPeriodo = { titulo: "Reportes", archivo: "modulos/reportes.html" };
function opAbrir(tab) { try { sessionStorage.setItem("stu_op_tab", tab || ""); } catch (e) {} stuAbrirModulo("operadores"); }
function s57Area() { try { return stuAreaVerificada() || "Consulta"; } catch (e) { return "Consulta"; } }
function s57Puede(tab) { return (S57_PUEDE[tab] || []).includes(s57Area()); }
function s57Nube() { try { return typeof stuNubeLista === "function" && stuNubeLista() && firebase.apps.length; } catch (e) { return false; } }
function s57Ref(p) { return firebase.database().ref(S57_RAIZ + "/" + p); }
function s57Iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function s57Hoy(n) { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return s57Iso(d); }
function s57Norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); }
function s57PtoKey(s) { return s57Norm(s).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60) || "sin_lugar"; }
function s57Dist(a, b, c, d) { const R = 6371000, r = x => x * Math.PI / 180; const x = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(x))); }

// ----- Menú › Operadores -----
const _s57Menu = renderMenu;
renderMenu = function () {
    _s57Menu.apply(this, arguments);
    try { s57MenuOperadores(); } catch (e) { console.error("5.5 menú:", e); }
};
function s57MenuOperadores() {
    const m = document.querySelector("#list .mn"); if (!m || m.querySelector(".s57-sec")) return;
    const C = "#1D3F94", n = window._s57Cuenta || {};
    const fila = (tab, ico, t, d) => s57Puede(tab) ? `<button type="button" class="mn-fila" onclick="opAbrir('${tab}')" style="--c:${C}">
        <span class="mn-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${MN_ICO[ico] || ""}</svg></span>
        <span class="mn-txt"><b>${t}</b><small>${d}</small></span>${n[tab] ? `<span class="mn-badge">${n[tab]}</span>` : ""}<svg class="mn-fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>` : "";
    const filas = [
        fila("asistencia", "s57Asis", "Asistencia de hoy", "Ya llegué / Ya salí y positivos"),
        fila("emergencias", "s57Emerg", "Emergencias", "Botón de emergencia de los operadores"),
        fila("avisos", "s57Avisos", "Avisos de tráfico", "Plantilla fija, por ruta y sus paradas"),
        fila("voz", "s57Voz", "Audio para todos", "Solo personal autorizado"),
        fila("permisos", "s57Perm", "Permisos", "Supervisores y Jefatura firman"),
        fila("vextra", "s57Extra", "Vueltas extra de operadores", "Las que registran en su app"),
        fila("checklist", "s57Chk", "Checklist, taller y entregas", "Golpes, fallas y firmas con PIN"),
        fila("diesel", "s57Diesel", "Diésel de operadores", "Lleno a lleno, histórico y km/l"),
        fila("seguimiento", "s57Seg", "Seguimiento", "Disciplina progresiva por tolerancia"),
        fila("cuentas", "s57Cuentas", "Cuentas y PIN", "Altas de operadores y ver su app"),
        fila("llegadas", "s57Lleg", "Puntos de llegada", "Dónde cuenta el YA LLEGUÉ"),
        fila("directorio", "s57Dir", "Directorio de operadores", "Teléfonos que ven en su app (edita Desarrollo)"),
        fila("ajustes", "s57Aj", "Ajustes de la app de operadores", "GPS, límites, teléfonos, km por ruta")
    ].filter(Boolean);
    if (!filas.length) return;
    const s = document.createElement("section");
    s.className = "mn-sec s52-sec s57-sec"; s.style.setProperty("--c", C);
    s.innerHTML = `<h3>Operadores</h3><div class="mn-caja">${filas.join("")}</div>`;
    const ajustes = [...m.querySelectorAll("section.mn-sec")].find(x => x.querySelector(".mn-ajustes"));
    m.insertBefore(s, ajustes || m.querySelector(".mn-nada") || null);
}

// ----- Rol del día de cada operador -----
let s57ClavePorNombre = null, s57ClaveFirma = "";
function s57MapaClaves() {
    const db = store.operadoresDB || {}, firma = Object.keys(db).length + "|" + Object.keys(db).slice(0, 3).join(",");
    if (s57ClavePorNombre && firma === s57ClaveFirma) return s57ClavePorNombre;
    s57ClavePorNombre = {}; s57ClaveFirma = firma;
    Object.keys(db).forEach(k => { if (db[k]) s57ClavePorNombre[s57Norm(db[k])] = k; });
    return s57ClavePorNombre;
}
function s57ClaveDe(nombre, claveHint) {
    if (!nombre) return "";
    const db = store.operadoresDB || {};
    if (claveHint && db[claveHint] && s57Norm(db[claveHint]) === s57Norm(nombre)) return String(claveHint);
    if (db[nombre]) return String(nombre);
    return String(s57MapaClaves()[s57Norm(nombre)] || "");
}
function s57DiaDe(iso) { return Object.keys(store.days || {}).find(k => { try { return stuIsoDia(k) === iso; } catch (e) { return false; } }) || ""; }
function s57EstadoDia(dKey) {
    const ds = (store.state || {})[fbKey(dKey)] || {};
    return { trips: ds.trips || {}, unitOverride: ds.unitOverride || {}, tripUnitOverride: ds.tripUnitOverride || {}, opOverride: ds.opOverride || {}, tripOpOverride: ds.tripOpOverride || {} };
}
function s57VueltasDia(iso) {
    iso = iso || s57Hoy();
    const dKey = s57DiaDe(iso); if (!dKey) return [];
    const ds = s57EstadoDia(dKey), base = {};
    (store.globalFleet || []).forEach(g => { if (g && g.u && g.n) base[String(g.u)] = g.n; });
    const out = [];
    (store.days[dKey].trips || []).forEach(t => {
        try {
            const a = resolveTripAssignment(t, ds, base);
            const op = a.op && !/^(PENDIENTE|VACIO)$/i.test(a.op) ? a.op : "";
            const clave = s57ClaveDe(op, t.n === op ? t.k : "");
            if (!clave) return;
            const o = tituloBonito(normLoc(t.o)).replace(/\bTp\b/g, "TP");
            out.push({ id: fbKey(t.id), idReal: t.id, h: t.h || "", o, d: t.d ? tituloBonito(normLoc(t.d)) : "", r: formatRouteName(t.o, t.d), pk: s57PtoKey(o), clave, nombre: nombreBonito(op), u: a.unit ? String(a.unit) : "", dKey });
        } catch (e) {}
    });
    return out.sort((a, b) => String(a.h).localeCompare(String(b.h)));
}
function s57Hash(o) { const t = JSON.stringify(o); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); }
let s57RolOcupado = false;
async function s57MandarRol(forzar) {
    if (!s57Nube() || s57Area() === "Consulta" || s57RolOcupado) return 0;
    s57RolOcupado = true;
    let n = 0;
    try {
        const hashes = JSON.parse(localStorage.getItem("stu57_rolHash") || "{}");
        const parche = {};
        [s57Hoy(), s57Hoy(1)].forEach(iso => {
            if (!s57DiaDe(iso)) return;
            const por = {};
            s57VueltasDia(iso).forEach(v => {
                const p = por[v.clave] = por[v.clave] || { nombre: v.nombre, u: "", v: {}, taller: {} };
                if (!p.u && v.u) p.u = v.u;
                p.v[v.id] = { h: v.h, o: v.o, d: v.d, r: v.r, pk: v.pk, u: v.u };
                if (v.u && typeof isUnidadEnTallerOInhabil === "function" && isUnidadEnTallerOInhabil(String(v.u))) p.taller[v.u] = true;
            });
            const prev = hashes[iso] || {};
            const ahora = {};
            Object.keys(por).forEach(c => { const h = s57Hash(por[c]); ahora[c] = h; if (forzar || prev[c] !== h) { parche[fbKey(c) + "/" + iso] = Object.assign({}, por[c], { ts: firebase.database.ServerValue.TIMESTAMP }); n++; } });
            // quien ya no está en el rol: se le manda «sin vueltas»
            Object.keys(prev).forEach(c => { if (!ahora[c]) { parche[fbKey(c) + "/" + iso] = { v: null, u: "", ts: firebase.database.ServerValue.TIMESTAMP }; n++; } });
            hashes[iso] = ahora;
        });
        Object.keys(hashes).forEach(k => { if (k < s57Hoy(-2)) delete hashes[k]; });
        if (Object.keys(parche).length) await s57Ref("rol").update(parche);
        localStorage.setItem("stu57_rolHash", JSON.stringify(hashes));
        // mapas, km y tiempos de la hoja RUTAS del archivo «STU Germán» (los que ya guarda la app en Tiempos de ruta)
        const R = {};
        Object.values(typeof stuTablaTiempos === "function" ? stuTablaTiempos() : (store.tiemposRutas || {})).forEach(r => {
            if (!r || !r.ruta) return;
            const n2 = String(r.ruta).replace(/\s+/g, " ").trim();
            const kl = r.km != null ? +r.km : null, kv = r.kmVac != null ? +r.kmVac : null;
            R[fbKey(s57PtoKey(n2))] = { n: n2, t: r.m || "", link: r.link || "", kl, kv, kt: kl != null && kv != null ? Math.round((kl + kv) * 10) / 10 : kl, tr: r.real || null, ts: r.smart || null };
        });
        const hr = s57Hash(R);
        if (Object.keys(R).length && (forzar || localStorage.getItem("stu57_rutasHash") !== hr)) { await s57Ref("rutas").set(R); localStorage.setItem("stu57_rutasHash", hr); }
    } catch (e) { console.error("5.5 rol a operadores:", e); }
    finally { s57RolOcupado = false; }
    return n;
}

// ----- YA LLEGUÉ → positivo en Activas -----
let s57Puntos = {}, s57LlegHoy = {}, s57LlegRef = null, s57LlegIso = "";
const s57Hechos = new Set();
function s57AplicarLlegadas() {
    if (s57Area() === "Consulta") return;
    const iso = s57Hoy(), vs = s57VueltasDia(iso); if (!vs.length) return;
    const porId = {}; vs.forEach(v => porId[v.clave + "|" + v.id] = v);
    const parche = {};
    Object.keys(s57LlegHoy || {}).forEach(c => Object.keys(s57LlegHoy[c] || {}).forEach(tid => {
        const l = s57LlegHoy[c][tid], v = porId[c + "|" + tid]; if (!l || !v) return;
        let ok = false;
        if (l.rev) ok = l.rev.ok === true;
        else { const p = s57Puntos[v.pk]; if (p && l.lat != null) ok = s57Dist(l.lat, l.lng, p.lat, p.lng) <= (p.radio || 200); }
        if (!ok) return;
        const yo = "app_" + fbKey(c), base = `state/${fbKey(v.dKey)}/trips/${v.idReal}`;
        const st = (s57EstadoDia(v.dKey).trips || {})[v.idReal] || {};
        const m52 = st.m52 || {};
        const quien = "App operador · " + c;
        if (!(m52.p && m52.p[yo]) && !s57Hechos.has(base + "p")) {
            s57Hechos.add(base + "p");
            parche[`${base}/m52/p/${yo}`] = l.ts || Date.now();
            if (!st.posTs) { parche[`${base}/posTs`] = l.ts || Date.now(); parche[`${base}/posPor`] = quien; }
            if (!st.status || st.status === "pendiente") parche[`${base}/status`] = "en_terminal";
            parche[`${base}/log`] = (st.log || []).slice(-9).concat([{ a: "positivo (app operador)", ts: Date.now(), por: quien }]);
        }
        if (l.sal && l.sal.ts && !(m52.f && m52.f[yo]) && !s57Hechos.has(base + "f")) {
            s57Hechos.add(base + "f");
            parche[`${base}/m52/f/${yo}`] = l.sal.ts;
            if (!st.formTs) { parche[`${base}/formTs`] = l.sal.ts; parche[`${base}/formadoAt`] = l.sal.ts; parche[`${base}/formPor`] = quien; }
            parche[`${base}/status`] = "formado";
        }
    }));
    if (Object.keys(parche).length) { try { savePatch(parche); } catch (e) { console.error("5.5 positivo:", e); } }
}
function s57EscucharLlegadas() {
    const iso = s57Hoy();
    if (s57LlegIso === iso && s57LlegRef) return;
    if (s57LlegRef) { try { s57LlegRef.off(); } catch (e) {} }
    s57LlegIso = iso; s57LlegRef = s57Ref("lleg/" + iso);
    s57LlegRef.on("value", s => { s57LlegHoy = s.val() || {}; s57AplicarLlegadas(); }, () => {});
}

// ----- Emergencias -----
function s57EscucharEmergencias() {
    s57Ref("emerg").limitToLast(5).on("value", s => {
        const v = s.val() || {}, vistas = JSON.parse(localStorage.getItem("stu57_emergVistas") || "{}");
        const activas = Object.keys(v).map(k => Object.assign({ id: k }, v[k])).filter(e => !e.at && e.ts && Date.now() - e.ts < 60 * 60000);
        window._s57Cuenta = Object.assign(window._s57Cuenta || {}, { emergencias: activas.length || 0 });
        s57FranjaEmergencia(activas);
        activas.filter(e => !vistas[e.id]).forEach(e => {
            vistas[e.id] = Date.now();
            try { playAlertSound(true); setTimeout(() => playAlertSound(true), 700); setTimeout(() => playAlertSound(true), 1400); } catch (x) {}
            try { if ("Notification" in window && Notification.permission === "granted") new Notification("🚨 EMERGENCIA · operador " + e.clave, { body: (e.nombre || "") + (e.u ? " · U " + e.u : ""), requireInteraction: true }); } catch (x) {}
        });
        localStorage.setItem("stu57_emergVistas", JSON.stringify(vistas));
    }, () => {});
}
function s57FranjaEmergencia(lista) {
    let f = document.getElementById("s57Emerg");
    if (!lista.length) { if (f) f.remove(); return; }
    if (!f) { f = document.createElement("div"); f.id = "s57Emerg"; f.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:99998;background:#E31B23;color:#fff;font:800 14px system-ui;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 4px 18px #0006"; document.body.appendChild(f); }
    const e = lista[0];
    f.innerHTML = `<span style="flex:1">🚨 EMERGENCIA · ${escHtml(e.clave)} ${escHtml(e.nombre || "")}${e.u ? " · U " + escHtml(e.u) : ""} · ${new Date(e.ts).toTimeString().slice(0, 5)}${lista.length > 1 ? ` (+${lista.length - 1})` : ""}</span>` +
        (e.ub ? `<a href="https://www.google.com/maps?q=${e.ub.lat},${e.ub.lng}" target="_blank" rel="noopener" style="color:#fff;background:#0006;border-radius:8px;padding:6px 10px">Ver mapa</a>` : "") +
        `<button type="button" onclick="opAbrir('emergencias')" style="border:0;border-radius:8px;padding:6px 12px;font-weight:800;background:#fff;color:#E31B23">Atender</button>`;
}

// ----- Reportes del día → a cada operador (5.6: por unidad, global en la nube) -----
// Excesos y eventos: el módulo Excesos manda el detalle → operadores_app/repdia/{día} (una copia para todos;
// si se vuelve a subir el archivo de ese día, se reemplaza). Puntualidad y diésel ya están en la nube del expediente.
// A cada operador le toca lo de la UNIDAD QUE TRAÍA a esa hora según el rol (si no hay rol de ese día, la clave del reporte).
const s57VD = {};
function s57VueltasCache(dia) { const c = s57VD[dia]; if (c && Date.now() - c.t < 30000) return c.v; const v = s57VueltasDia(dia); s57VD[dia] = { t: Date.now(), v }; return v; }
function s57QuienTraia(dia, u, hm) {
    if (!u) return "";
    const vs = s57VueltasCache(dia).filter(v => String(v.u) === String(u));
    if (!vs.length) return "";
    let mejor = vs[0];
    if (hm) vs.forEach(v => { if (String(v.h) <= String(hm)) mejor = v; });
    return mejor.clave;
}
function s57GuardarExcesosOps(dia, exc, cond) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dia || ""))) return;
    const L = { exc: (exc || []).slice(0, 8000), cond: (cond || []).slice(0, 8000), ts: Date.now() }; // 5.8: sin el tope de 1,500
    try { localStorage.setItem("stu57_exc_" + dia, JSON.stringify(L)); } catch (e) {}
    const dias = JSON.parse(localStorage.getItem("stu57_exc_dias") || "[]").filter(d => d !== dia); dias.push(dia);
    while (dias.length > 15) localStorage.removeItem("stu57_exc_" + dias.shift());
    localStorage.setItem("stu57_exc_dias", JSON.stringify(dias));
    if (s57Nube() && s57Area() !== "Consulta") {
        const limpio = x => { const o = {}; Object.keys(x).forEach(k => { if (x[k] !== undefined && x[k] !== null && x[k] !== "") o[k] = typeof x[k] === "string" ? x[k].slice(0, 90) : x[k]; }); return o; };
        s57Ref("repdia/" + dia).set({ exc: L.exc.map(limpio), cond: L.cond.map(limpio), ts: firebase.database.ServerValue.TIMESTAMP, por: (typeof stuQuienSoy === "function" ? stuQuienSoy() : "") }).catch(e => console.error("5.6 repdia:", e));
        // límites de velocidad que vienen en los excesos → tabla de Límites de la app de operadores
        const lim = {};
        L.exc.forEach(e => { if (e.loc && e.lim) lim[fbKey(s57PtoKey(e.loc))] = { c: String(e.loc).slice(0, 90), v: +e.lim, r: e.ruta || "", d: dia }; });
        if (Object.keys(lim).length) s57Ref("rutasLim").update(lim).catch(() => {});
    }
    s57MandarReportesLuego(dia);
}
const s57Pend = {};
function s57MandarReportesLuego(dia) { clearTimeout(s57Pend[dia]); s57Pend[dia] = setTimeout(() => s57MandarReportes(dia).catch(e => console.error("5.6 reportes:", e)), 4000); }
async function s57DatosReporte(dia) {
    let ex = JSON.parse(localStorage.getItem("stu57_exc_" + dia) || "null");
    if (!ex && s57Nube()) { try { ex = (await s57Ref("repdia/" + dia).once("value")).val(); } catch (e) {} }
    ex = ex || {};
    let pun = [];
    try { const p = punCacheLeer(dia); if (p && p.filas) pun = p.filas; } catch (e) {}
    if (!pun.length && s57Nube()) { try { const v = (await firebase.database().ref(PUN_RAIZ + "/" + dia + "/puntualidad/json").once("value")).val(); if (v) pun = JSON.parse(v); } catch (e) {} }
    let dsl = [];
    try { dsl = ((stuDieRes || {})[dia] || {}).cg || []; } catch (e) {}
    if (!dsl.length && s57Nube()) { try { dsl = ((await firebase.database().ref(PUN_IDX + "/" + dia + "/diesel/cg").once("value")).val()) || []; } catch (e) {} }
    const arr = x => Array.isArray(x) ? x : Object.values(x || {});
    let km = {};
    try { km = (stuKmRes[dia] && stuKmRes[dia].pu) || {}; } catch (e) {}
    if (!Object.keys(km).length && s57Nube()) { try { km = ((await firebase.database().ref(PUN_IDX + "/" + dia + "/km/pu").once("value")).val()) || {}; } catch (e) {} }
    return { exc: arr(ex.exc), cond: arr(ex.cond), pun: arr(pun), dsl: arr(dsl), km };
}
async function s57MandarReportes(dia) {
    if (!s57Nube()) throw new Error("Sin conexión con la nube");
    if (s57Area() === "Consulta") throw new Error("Consulta no puede mandar reportes");
    const R = await s57DatosReporte(dia), por = {};
    const db = store.operadoresDB || {};
    const clave = (c, nombre, u, hm) => s57QuienTraia(dia, u, hm) || (c && db[String(c)] ? String(c) : s57ClaveDe(nombre || "", ""));
    const de = c => por[c] = por[c] || { exc: {}, cond: {}, pun: {}, dsl: {}, n: { exc: 0, crit: 0, cond: 0, tarde: 0, pun: 0 } };
    R.exc.forEach((e, i) => { const c = clave(e.c, e.op, e.u, e.h); if (!c) return; const o = de(c); o.exc["e" + i] = { h: e.h || "", loc: String(e.loc || "").slice(0, 90), v: e.v, lim: e.lim, u: e.u || "", lat: e.lat || null, lon: e.lon || null, dur: e.dur || null, cat: e.cat || "", r: e.ruta || "" }; o.n.exc++; if (e.cat === "Crítico") o.n.crit++; });
    R.cond.forEach((e, i) => { const c = clave(e.c, e.op, e.u, e.h); if (!c) return; const o = de(c); o.cond["c" + i] = { h: e.h || "", t: e.t || "", loc: String(e.loc || "").slice(0, 90), lat: e.lat || null, lon: e.lon || null, u: e.u || "" }; o.n.cond++; });
    R.pun.forEach((f, i) => { try { const c = clave("", f[PI.op], f[PI.u], f[PI.hp]); if (!c) return; const o = de(c); const ok = punOkF(f, punSP(dia)); o.pun["p" + i] = { r: String(f[PI.ru] || ""), hp: String(f[PI.hp] || ""), hr: String(f[PI.hr] || ""), ok: ok ? 1 : 0, u: String(f[PI.u] || "") }; o.n.pun++; if (!ok) o.n.tarde++; } catch (e) {} });
    R.dsl.forEach((g, i) => { if (!g) return; const c = clave("", "", g[0], g[3]); if (!c) return; de(c).dsl["d" + i] = { u: String(g[0]), l: g[1], km: g[2], h: g[3] }; });
    // 5.8: kilometraje de cada unidad, repartido entre quienes la trajeron ese día (por número de vueltas)
    try { const vs = s57VueltasCache(dia); Object.entries(R.km || {}).forEach(([u, kr]) => { const mias = vs.filter(v => String(v.u) === String(u)); const tot = mias.length; const porC = {}; mias.forEach(v => { if (v.clave) porC[v.clave] = (porC[v.clave] || 0) + 1; }); Object.entries(porC).forEach(([c, n]) => { const o = de(c); o.km = o.km || {}; o.km[fbKey(u)] = { kr: +kr, parte: Math.round(n / tot * 100) / 100 }; }); }); } catch (e) {}
    const parche = {}, seg = {};
    Object.keys(por).forEach(c => { const o = por[c]; parche[fbKey(c) + "/" + dia] = { exc: o.exc, cond: o.cond, pun: o.pun, dsl: o.dsl, km: o.km || null, ts: firebase.database.ServerValue.TIMESTAMP }; seg[fbKey(c)] = o.n; });
    if (Object.keys(parche).length) { await s57Ref("rep").update(parche); await s57Ref("segdia/" + dia).set(seg); }
    else await s57Ref("segdia/" + dia).set({ _sinOps: true }); // 5.8: se intentó, pero no se encontró a qué operador le toca
    return { ops: Object.keys(por).length };
}
function s57DiasConReportes() {
    const dias = new Set(JSON.parse(localStorage.getItem("stu57_exc_dias") || "[]"));
    try { JSON.parse(localStorage.getItem("stu_pun_dias") || "[]").forEach(d => dias.add(d)); } catch (e) {}
    try { Object.keys(stuDieRes || {}).forEach(d => dias.add(d)); } catch (e) {}
    return [...dias].filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse().slice(0, 14).map(d => {
        let exc = 0, cond = 0, pun = 0, dsl = 0;
        try { const x = JSON.parse(localStorage.getItem("stu57_exc_" + d) || "null") || {}; exc = (x.exc || []).length; cond = (x.cond || []).length; } catch (e) {}
        try { pun = ((punCacheLeer(d) || {}).filas || []).length; } catch (e) {}
        try { dsl = ((stuDieRes[d] || {}).cg || []).length; } catch (e) {}
        return { dia: d, exc, cond, pun, dsl };
    });
}
if (typeof punGuardarDia === "function") {
    const _s57Pun = punGuardarDia;
    punGuardarDia = function (fecha) { const r = _s57Pun.apply(this, arguments); try { s57MandarReportesLuego(fecha); } catch (e) {} return r; };
}
if (typeof dieLeerArchivo === "function") {
    const _s57Die = dieLeerArchivo;
    dieLeerArchivo = async function () {
        const antes = {}; try { Object.keys(stuDieRes).forEach(d => antes[d] = stuDieRes[d] && stuDieRes[d].ts); } catch (e) {}
        const r = await _s57Die.apply(this, arguments);
        try { Object.keys(stuDieRes).forEach(d => { if (stuDieRes[d] && stuDieRes[d].ts !== antes[d]) s57MandarReportesLuego(d); }); } catch (e) {}
        return r;
    };
}

// ----- Puente para el módulo -----
window.STU_PUENTE.guardarExcesosOps = s57GuardarExcesosOps;
window.STU_PUENTE.op = {
    operadores: () => Object.keys(store.operadoresDB || {}).map(k => { const n = store.operadoresDB[k]; let baja = false; try { baja = !!getOpMetaCompleto(n, k).esBaja; } catch (e) {} return { clave: String(k), nombre: nombreBonito(n || ""), baja }; }).filter(o => o.nombre && !/^U-|^\d{4}$/.test(o.nombre)).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    vueltasDia: iso => s57VueltasDia(iso),
    rutasHoy: () => [...new Set(s57VueltasDia().map(v => v.r))].sort(),
    origenes: () => { const o = {}; s57VueltasDia().forEach(v => { o[v.pk] = o[v.pk] || { pk: v.pk, n: v.o, n_v: 0 }; o[v.pk].n_v++; }); return Object.values(o); },
    mandarRol: forzar => s57MandarRol(forzar),
    mandarReportes: dia => s57MandarReportes(dia),
    diasConReportes: () => s57DiasConReportes(),
    quienTraia: (dia, u, hm) => s57QuienTraia(dia, u, hm),
    raices: () => ({ idx: PUN_IDX, pun: PUN_RAIZ, PI }),
    xlsx: async () => { await ensureXLSXLoaded(); return window.XLSX; },
    descargar: (blob, nombre) => stuDescargarBlob(blob, nombre),
    puede: a => { try { return stuPuede(a); } catch (e) { return false; } }
};

// ----- Arranque: espera a que la nube esté lista -----
(function s57Iniciar() {
    let listo = false;
    const paso = () => {
        if (!s57Nube() || s57Area() === "Consulta") return;
        if (!listo) {
            listo = true;
            s57Ref("config/puntos").on("value", s => { s57Puntos = s.val() || {}; s57AplicarLlegadas(); }, () => {});
            s57EscucharEmergencias();
        }
        s57EscucharLlegadas();
        s57MandarRol(false);
        s57AplicarLlegadas();
    };
    setTimeout(paso, 6000);
    setInterval(paso, 60000);
})();
