
// =========================================================================
// 5.7 · REPORTES (capa s58, encima de la 5.6; no borra ni cambia nada de lo anterior)
// - Un solo periodo para todos los reportes (Reportes › calendario por rango).
// - Archivos por día con versiones: lo que se sube nunca se borra (operaciones_v7_rep_idx / operaciones_v7_rep_dat).
// - Puntualidad: un archivo de varios días (mes completo) se parte día por día (punGuardarDia de siempre, con versión anterior).
// - Motivo y comentario de impuntuales: Torre de Control, Supervisión, Despacho y Desarrollo.
// - Cambios programados e incidencias de Activas por periodo (ya no solo el día abierto).
// - «Reportes por periodo» deja de estar en el menú de Operadores: vive dentro de Reportes.
// =========================================================================
(function () {
    const R58 = {};
    const area = () => { try { return stuAreaVerificada() || "Consulta"; } catch (e) { return "Consulta"; } };
    R58.area = area;
    R58.quien = () => { try { return stuQuienSoy(); } catch (e) { return ""; } };
    R58.nube = () => { try { return !!stuNubeLista(); } catch (e) { return false; } };
    R58.puedeVer = () => { try { return stuPuede("reportes") || area() === "Despacho"; } catch (e) { return false; } };
    R58.puedeSubir = () => { try { return stuPuede("subirReportes"); } catch (e) { return false; } };
    R58.puedeJustificar = () => ["Torre de Control", "Supervisión", "Despacho", "Desarrollo"].includes(area());
    const isoDe = k => { try { return stuIsoDia(k) || ""; } catch (e) { return ""; } };
    const enRango = (d, a, b) => !!d && d >= a && d <= b;
    const bonito = n => { try { return nombreBonito(nombreOperadorAviso(n)); } catch (e) { return String(n || ""); } };

    // ---------- Cambios programados del periodo (bitácora de cambios de cada día) ----------
    R58.cambios = function (a, b) {
        let lista = [];
        try { lista = getGlobalHistory(); } catch (e) { lista = []; }
        return lista.filter(h => h && h.day && h.type !== "Estado" && h.type !== "Extra" && !h.borrador && !h.silencioso && !(typeof esCambioDeEstado === "function" && esCambioDeEstado(h)))
            .map(h => {
                const d = isoDe(h.day);
                const ts = (() => { try { return cmbTs(h); } catch (e) { return h.ts || 0; } })();
                const viajes = Array.isArray(h.viajes) && h.viajes.length ? h.viajes : [(h.tripTime || "") + "|" + (h.route || "")];
                const cambiaU = String(h.oldUnit || "") !== String(h.newUnit || "");
                const limpia = u => String(u || "").replace(/^U-/, "").replace(/^S\/U$/, "");
                return {
                    id: String(h.id || ""), d, h: String(h.tripTime || (viajes[0] || "").split("|")[0] || "").slice(0, 5),
                    hc: ts ? new Date(ts).toTimeString().slice(0, 5) : "",
                    ruta: String(h.route || (viajes[0] || "").split("|")[1] || "").replace(/\s*(➜|→)\s*/g, " - "),
                    tipo: cambiaU ? "Unidad" : "Operador",
                    u: limpia(h.oldUnit), u2: cambiaU ? limpia(h.newUnit) : "",
                    opSal: bonito(h.oldOp), opEnt: bonito(h.newOp),
                    mot: h.reason || "", est: h.deshecho ? "Deshecho" : h.corregido ? "Corregido" : "Realizado",
                    por: h.por || "", vueltas: viajes.length
                };
            }).filter(x => enRango(x.d, a, b)).sort((x, y) => (x.d + x.h).localeCompare(y.d + y.h));
    };

    // ---------- Incidencias y notas que se anotaron en Activas (Torre) ----------
    R58.incidencias = function (a, b) {
        const out = [];
        try {
            const base = {}; (store.globalFleet || []).forEach(g => { if (g && g.u && g.n) base[String(g.u)] = g.n; });
            Object.keys(store.days || {}).forEach(dia => {
                const d = isoDe(dia); if (!enRango(d, a, b)) return;
                const ds = (store.state || {})[fbKey(dia)] || {}, trips = (store.days[dia] || {}).trips || [];
                trips.forEach(t => {
                    const st = (ds.trips || {})[t.id] || {}, tr = st.torre;
                    if (!tr || !(tr.inc || tr.nota)) return;
                    let asg = { unit: t.u || "", op: t.n || "" };
                    try { asg = resolveTripAssignment(t, ds, base); } catch (e) {}
                    out.push({ d, h: String(t.h || "").slice(0, 5), u: String(asg.unit || t.u || "").replace(/^U-/, ""), op: bonito(asg.op || t.n), ruta: (() => { try { return formatRouteName(t.o, t.d); } catch (e) { return ""; } })(),
                        inc: !!tr.inc, txt: String(tr.nota || (tr.inc ? "Incidencia" : "")).trim(), por: tr.por || tr.analista || "" });
                });
            });
        } catch (e) { console.error("5.7 incidencias:", e); }
        return out.sort((x, y) => (x.d + x.h).localeCompare(y.d + y.h));
    };

    // ---------- Puntualidad ----------
    const P58 = {};
    P58.PI = PI; P58.META = PUN_META; P58.motivos = PUN_MOTIVOS;
    P58.clave = f => punClave(f);
    P58.notaEf = (f, notas, sp) => punNotaEf(f, notas, sp);
    P58.ok = (f, sp) => punOkF(f, sp);
    P58.indice = async function (a, b) {
        try { await punCargarIndice(); } catch (e) {}
        const o = {}; Object.keys(punIndice || {}).forEach(f => { if (enRango(f, a, b)) o[f] = punIndice[f]; });
        return o;
    };
    // Día completo (corridas, notas, sin posicionamiento). Usa lo guardado en el teléfono si no cambió.
    P58.dia = async function (fecha) {
        const g = punCacheLeer(fecha), idx = (punIndice || {})[fecha];
        let filas = g && g.filas, notas = (g && g.notas) || {}, lleg = g && g.lleg, sp = punSP(fecha), ts = g && g.ts;
        if (R58.nube()) {
            const db = firebase.database();
            try {
                if (!g || !idx || idx.ts !== g.ts) {
                    const v = (await db.ref(PUN_RAIZ + "/" + fecha + "/puntualidad").once("value")).val();
                    if (v && v.json) { filas = JSON.parse(v.json); ts = v.ts; try { lleg = JSON.parse(v.lleg || "null"); } catch (e) {} }
                }
                notas = (await db.ref(PUN_RAIZ + "/" + fecha + "/puntualidadNotas").once("value")).val() || notas || {};
                const s = (await db.ref(PUN_RAIZ + "/" + fecha + "/sinPos").once("value")).val(); if (s && s.u) sp = s.u;
            } catch (e) {}
        }
        if (filas && filas.length) { try { punCacheGuardar(fecha, { fecha, nombre: (g && g.nombre) || "", por: (g && g.por) || "", ts, filas, lleg, notas, sp }); } catch (e) {} }
        return filas ? { fecha, filas, notas, sp, lleg, ts } : null;
    };
    // Motivo o comentario de una corrida impuntual (con quién y cuándo)
    P58.nota = async function (fecha, clave, campo, valor) {
        if (!R58.puedeJustificar()) throw new Error("Solo Torre de Control, Supervisión, Despacho y Desarrollo justifican");
        const g = punCacheLeer(fecha) || {}, notas = Object.assign({}, g.notas || {});
        // lo último de la nube (otro equipo pudo haber justificado mientras tanto)
        if (R58.nube()) { try { const v = (await firebase.database().ref(PUN_RAIZ + "/" + fecha + "/puntualidadNotas/" + clave).once("value")).val(); if (v) notas[clave] = v; else delete notas[clave]; } catch (e) {} }
        const n = Object.assign({}, notas[clave] || {}, { [campo]: valor, por: R58.quien(), ts: Date.now() });
        if (!n.m && !n.t) delete notas[clave]; else notas[clave] = n;
        if (g.filas) { g.notas = notas; punCacheGuardar(fecha, g); }
        if (punDiaDatos && punDiaDatos.fecha === fecha) { punNotas = notas; punDiaDatos.notas = notas; }
        if (R58.nube()) await firebase.database().ref(PUN_RAIZ + "/" + fecha + "/puntualidadNotas/" + clave).set(notas[clave] || null);
        const X = g.filas ? g : await P58.dia(fecha);
        if (X && X.filas) {
            const res = Object.assign(punResumen(X.filas, notas, X.lleg, punSP(fecha)), { ts: X.ts });
            punIndice[fecha] = res; punIdxCacheGuardar();
            if (R58.nube()) firebase.database().ref(PUN_IDX + "/" + fecha + "/puntualidad").set(res).catch(() => {});
        }
        return notas[clave] || null;
    };
    // Un archivo de uno o varios días: se parte por «Fecha inicial» y cada día se guarda como siempre (con versión anterior)
    P58.guardarHoja = async function (hoja, nombre, aviso) {
        let encI = -1;
        for (let i = 0; i < Math.min(hoja.length, 15); i++) if (punColumnas(hoja[i])) { encI = i; break; }
        if (encI < 0) throw new Error("no parece el Indicador de puntualidad (Fecha inicial, Tipo de indicador, Puntualidad)");
        const c = punColumnas(hoja[encI]), cab = hoja.slice(0, encI + 1), porDia = {};
        for (let i = encI + 1; i < hoja.length; i++) {
            const r = hoja[i] || []; const f = punFechaCelda(r[c.ini]); if (!f) continue;
            (porDia[f.iso] = porDia[f.iso] || []).push(r);
        }
        const dias = Object.keys(porDia).sort(), hechos = [];
        for (let k = 0; k < dias.length; k++) {
            const d = dias[k];
            try { if (aviso) aviso("día " + (k + 1) + " de " + dias.length, k / dias.length); } catch (e) {}
            const r = punLeerFilas(cab.concat(porDia[d]));
            if (!r || !r.filas.length) continue;
            const previo = R58.nube() ? await Promise.race([firebase.database().ref(PUN_RAIZ + "/" + d + "/puntualidad").once("value").then(s => s.val()), new Promise(ok => setTimeout(() => ok(null), 8000))]).catch(() => null) : null;
            await Promise.race([punGuardarDia(d, r.filas, nombre, previo, r.lleg), new Promise(ok => setTimeout(ok, 15000))]);
            const tarde = r.filas.filter(f => f[PI.p] === 0).length;
            hechos.push({ fecha: d, n: r.filas.length, tarde, reemplazo: !!(previo && previo.json) });
            await new Promise(ok => setTimeout(ok, 0)); // la pantalla no se congela
        }
        if (hechos.length) stuRepDia = hechos[hechos.length - 1].fecha;
        return hechos;
    };
    R58.pun = P58;

    // ---------- Monitor del día (para Kilometraje y Excesos de días pasados) ----------
    R58.guardarMonitor = (grid, nombre, fecha) => { try { stuGuardarMonitor(grid, nombre, fecha); } catch (e) {} };

    window.R58 = R58;
    try { window.STU_PUENTE.r58 = R58; } catch (e) {}
})();

// Reportes: además de Supervisión, Torre, Jefatura y Desarrollo, entra Despacho (para justificar impuntuales)
(function () {
    const antes = stuPuede;
    stuPuede = function (accion) {
        if (accion === "r58ver") return antes("reportes") || (function () { try { return stuAreaVerificada() === "Despacho"; } catch (e) { return false; } })();
        return antes.apply(this, arguments);
    };
    try { STU_MODULOS.reportes.permiso = "r58ver"; STU_MODULOS.reportes.nota = "es para Supervisión, Torre de Control, Despacho, Jefatura y Desarrollo"; } catch (e) {}
})();
