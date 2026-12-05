// =========================================================================
// 5.8 · MENÚ NUEVO (capa s60, encima de todo; no borra funciones, solo acomoda el menú)
//  Orden, quién ve cada botón y quién lo puede usar para cambiar, según lo que Germán armó en el Organizador.
//  Colores por puesto. Botones destacados para Despacho. «Pantalla completa» sale del menú.
//  «Estados del personal» se pasa a Flota. «Descargas» también se abre desde Reportes.
// =========================================================================
const S60_AREA = { "Desarrollo": "DE", "Jefatura": "JE", "Supervisión": "SU", "Torre de Control": "TO", "Despacho": "DP", "Consulta": "CO" };
const S60_COL = { DE: "#7C3AED", JE: "#ffdd00", SU: "#00ff5e", TO: "#001eff", DP: "#0084ff", CO: "#adadad" };
const S60_TODOS = "DE JE SU TO DP CO", S60_STAFF = "DE JE SU TO DP";
// [título, ve, edita (si falta = ve), destacado, tipo de botón]
const S60_MENU = [
    { t: "Acciones rápidas", tipo: "rap", it: [
        ["Hacer un cambio", "DE SU DP", "", "DE SU DP"], ["Agenda", S60_STAFF], ["Vuelta extra", "DE SU DP TO", "DE SU DP", "DP"],
        ["Anotar", S60_STAFF, "", "DP"], ["Nuevo folio", "DE TO DP", "", "DP"]] },
    { t: "Operar el día", it: [["Pendientes", S60_STAFF], ["Entrega de turno", S60_STAFF]] },
    { t: "Reportes", it: [["Reportes", S60_STAFF], ["Historial de cambios", S60_STAFF], ["Descargas", "DE JE SU"], ["Reporte de cambios", "DE"], ["Para el grupo de operadores", "DE"]] },
    { t: "Reportes › Operadores", it: [["Asistencia de hoy", S60_STAFF], ["Emergencias", S60_STAFF], ["Avisos de tráfico", S60_STAFF], ["Audio para todos", S60_STAFF],
        ["Permisos", "DE JE SU", "", "", "fila"], ["Vueltas extra de operadores", S60_STAFF], ["Checklist, taller y entregas", "DE JE SU"], ["Diésel de operadores", "DE JE SU"],
        ["Seguimiento", "DE"], ["Cuentas y PIN", "DE"], ["Puntos de llegada", "DE"], ["Directorio de operadores", "DE"], ["Ajustes de la app de operadores", "DE"]] },
    { t: "Configurar", it: [["Crear día", "DE"], ["Días y candados", "DE"], ["Programación y datos base", "DE"]] },
    { t: "Ajustes", tipo: "aj", it: [["Mi emoji", S60_STAFF], ["Revisar mi información", S60_TODOS], ["Este equipo", S60_TODOS], ["Seguridad", S60_TODOS], ["Avisos", S60_TODOS], ["Frase del día", S60_TODOS],
        ["Sincronizar", S60_TODOS], ["Consumo de datos", S60_TODOS], ["Reportar falla", S60_TODOS], ["Días del rol", "DE"], ["Respaldos", "DE"], ["Permisos", "DE", "", "", "aj"],
        ["Fallas reportadas", "DE"], ["Colores de rutas", "DE"], ["Usuarios", "DE"], ["Salir", S60_TODOS]] }
];
const S60_FUERA = ["Pantalla completa", "Estados del personal"]; // ya no van en el menú
// Permisos de fondo alineados con el menú nuevo (lo que decidió Germán en el Organizador)
(function () {
    const N = { DE: "Desarrollo", JE: "Jefatura", SU: "Supervisión", TO: "Torre de Control", DP: "Despacho" };
    const de = l => l.split(" ").map(x => N[x]);
    if (typeof S57_PUEDE === "object") Object.assign(S57_PUEDE, {
        asistencia: de(S60_STAFF), emergencias: de(S60_STAFF), avisos: de(S60_STAFF), voz: de(S60_STAFF), vextra: de(S60_STAFF),
        permisos: de("DE JE SU"), checklist: de("DE JE SU"), diesel: de("DE JE SU"),
        seguimiento: de("DE"), cuentas: de("DE"), llegadas: de("DE"), directorio: de("DE"), ajustes: de("DE") });
    const orig = stuPuede;
    stuPuede = function (accion) { if (accion === "folios" && stuAreaVerificada() === "Despacho") return true; return orig.apply(this, arguments); };
})();
const S60_FALTAN = { "Vuelta extra": ["vxAbrirNueva()", "extra"], "Nuevo folio": ["stuAbrirNuevoFolio()", "folio"], "Agenda": ["agAbrir()", "agenda"] };
function s60Yo() { try { return S60_AREA[stuAreaVerificada()] || "CO"; } catch (e) { return "CO"; } }
function s60Color(p) { return S60_COL[p || s60Yo()] || "#1D3F94"; }
function s60TextoSobre(hex) { const n = parseInt(String(hex).slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#0B1A30" : "#fff"; }
function s60PuedeUsar(t) { const yo = s60Yo(); for (const s of S60_MENU) for (const i of s.it) if (i[0] === t) return (i[2] || i[1]).split(" ").includes(yo); return true; }
function s60PintarPuesto() {
    const c = s60Color(), tx = s60TextoSobre(c);
    document.documentElement.style.setProperty("--s60-puesto", c);
    document.documentElement.style.setProperty("--s60-puesto-tx", tx);
}
(function () {
    const orig = window.renderMenu;
    if (typeof orig !== "function") return;
    window.renderMenu = function () {
        const r = orig.apply(this, arguments);
        try { s60Menu(); } catch (e) { console.error("5.8 menú:", e); }
        return r;
    };
})();
function s60Menu() {
    const m = document.querySelector("#list .mn"); if (!m || m.dataset.s60) return;
    m.dataset.s60 = "1"; s60PintarPuesto();
    const yo = s60Yo();
    const todos = [...m.querySelectorAll(".mn-fila:not(.mn-vertodo), .mn-rap, .mn-aj")];
    const titulo = b => ((b.querySelector("b") || b).textContent || "").trim();
    const usados = new Set();
    const buscar = (t, tipo) => todos.find(b => !usados.has(b) && titulo(b).startsWith(t) && (!tipo || (tipo === "aj" ? b.classList.contains("mn-aj") : tipo === "fila" ? b.classList.contains("mn-fila") : true)));
    const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(typeof MN_ICO !== "undefined" && MN_ICO[k]) || ""}</svg>`;
    const segmento = m.querySelector(".menu-segmento");
    const ref = m.querySelector(".mn-nada") || m.querySelector("#uploadMsg");
    const nuevas = [];
    S60_MENU.forEach(sec => {
        const caja = document.createElement("div");
        caja.className = sec.tipo === "rap" ? "mn-rapidas s60-rap" : sec.tipo === "aj" ? "mn-ajustes" : "mn-caja";
        sec.it.forEach(([t, ve, ed, dest, tipo]) => {
            if (!ve.split(" ").includes(yo)) return;
            let b = buscar(t, tipo);
            if (!b && S60_FALTAN[t]) { b = document.createElement("button"); b.type = "button"; b.className = sec.tipo === "rap" ? "mn-rap" : sec.tipo === "aj" ? "mn-aj" : "mn-fila"; b.style.setProperty("--c", "#E31B23"); b.setAttribute("onclick", S60_FALTAN[t][0]); b.innerHTML = `<span>${typeof S60_FALTAN[t][2] === "function" ? S60_FALTAN[t][2]() : ico(S60_FALTAN[t][1])}</span><b>${t}</b>`; }
            if (!b) return;
            usados.add(b);
            // un botón de lista que pasa a «Acciones rápidas» se vuelve botón redondo
            if (sec.tipo === "rap" && !b.classList.contains("mn-rap")) {
                const n = document.createElement("button"); n.type = "button"; n.className = "mn-rap"; n.style.setProperty("--c", "#E31B23");
                n.setAttribute("onclick", b.getAttribute("onclick") || ""); n.innerHTML = `<span>${ico(t === "Agenda" ? "agenda" : "pendientes")}</span><b>${t}</b>`; b = n;
            }
            if (sec.tipo !== "rap" && b.classList.contains("mn-fila")) b.classList.remove("mn-extra", "mn-oculto");
            // solo lo ve: Torre ve las vueltas extra pero no las registra → abre la lista de extras
            if (!(ed || ve).split(" ").includes(yo)) {
                if (t === "Vuelta extra") b.setAttribute("onclick", "cambiarVista('avisos', document.querySelector('[data-view=avisos]')); setTimeout(() => campanaElegirTab(3), 150)");
                b.classList.add("s60-solo-ve"); b.title = "Solo para ver";
            }
            if (dest && dest.split(" ").includes(yo)) b.classList.add("s60-dest");
            caja.appendChild(b);
        });
        if (!caja.children.length) return;
        if (sec.tipo === "rap") { nuevas.push(caja); return; }
        const s = document.createElement("section");
        s.className = "mn-sec s60-sec" + (sec.t.includes("›") ? " s60-sub" : ""); s.style.setProperty("--c", "#1D3F94");
        s.innerHTML = `<h3>${sec.t}</h3>`; s.appendChild(caja);
        if (sec.tipo === "aj" && segmento) s.appendChild(segmento);
        nuevas.push(s);
    });
    // fuera lo viejo (las secciones de antes) y lo que ya no va en el menú
    [...m.querySelectorAll(".mn-rapidas, section.mn-sec")].forEach(s => { if (!nuevas.includes(s)) s.remove(); });
    nuevas.forEach(s => m.insertBefore(s, ref || null));
    // puesto con su color en el encabezado
    const quien = m.querySelector(".mn-quien small"); if (quien) quien.classList.add("s60-pill");
}
// ---------- Flota: «Estados del personal» y calendario más visible ----------
(function () {
    const orig = window.flotaTabsHtml;
    if (typeof orig !== "function") return;
    window.flotaTabsHtml = function () {
        let h = orig.apply(this, arguments);
        if (s60Yo() !== "CO") h += `<div class="s60-flota-bar"><button type="button" class="s60-cal" onclick="stuVerEstadosPersonal('')">👥 Estados del personal</button></div>`;
        return h;
    };
})();
// ---------- Reportes: Descargas como pestaña ----------
window.s60AbrirDescargas = function () { try { stuCerrarModulo(); } catch (e) {} setTimeout(() => { try { stuAbrirReportes(); } catch (e) {} }, 200); };
// ---------- Límites por tramo para el velocímetro (se alimentan con cada excesos que se sube) ----------
(function () {
    if (typeof s57GuardarExcesosOps !== "function") return;
    const orig = s57GuardarExcesosOps;
    const nuevo = function (dia, exc, cond) {
        const r = orig.apply(this, arguments);
        try {
            if (s57Nube() && s57Area() !== "Consulta") {
                const G = {};
                (exc || []).forEach(e => { const la = +e.lat, lo = +e.lon, v = +e.lim; if (!la || !lo || !v) return; const k = Math.round(la * 1000) + "_" + Math.round(lo * 1000); if (!G[k]) G[k] = { v, c: String(e.loc || "").slice(0, 60), r: String(e.ruta || "").slice(0, 40), d: dia }; });
                if (Object.keys(G).length) s57Ref("rutasLimG").update(G).catch(() => {});
            }
        } catch (e) {}
        return r;
    };
    s57GuardarExcesosOps = nuevo;
    try { if (window.STU_PUENTE) window.STU_PUENTE.guardarExcesosOps = nuevo; } catch (e) {}
})();
// ---------- Reloj con segundos ----------
updateClock = function () {
    const d = new Date(), el = document.getElementById("liveClock");
    if (el) el.innerText = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");
};
setInterval(updateClock, 1000);
// ---------- Estilos 5.8 ----------
(function () {
    const st = document.createElement("style");
    st.textContent = `
    .mn-cab { border-top: 6px solid var(--s60-puesto, #1D3F94) !important; }
    .s60-pill { display: inline-block; background: var(--s60-puesto, #1D3F94); color: var(--s60-puesto-tx, #fff) !important; border-radius: 99px; padding: 2px 10px; font-weight: 800; }
    .s60-rap { margin-bottom: 4px; }
    .mn-rap.s60-dest span { box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--s60-puesto, #E31B23) !important; animation: s60late 2.4s ease-in-out infinite; }
    .mn-rap.s60-dest b { color: #E31B23; font-weight: 900; }
    @keyframes s60late { 0%,100% { filter: none; } 50% { filter: brightness(1.18); } }
    .s60-solo-ve { opacity: .85; } .s60-solo-ve b::after { content: " 👁"; font-size: 11px; }
    .s60-sub h3 { font-size: 11px !important; opacity: .92; }
    .s52-cal { background: linear-gradient(90deg, #E31B23, #ff5a36) !important; color: #fff !important; font-weight: 800 !important; font-size: 15px !important; padding: 12px 16px !important; border-radius: 14px !important; border: 0 !important; box-shadow: 0 6px 16px rgba(227,27,35,.3) !important; }
    .s52-cal::before { content: "📅 "; font-size: 18px; }
    .s52-cal svg { display: none; }
    .s56-cal { background: #E31B23 !important; color: #fff !important; box-shadow: 0 6px 16px rgba(227,27,35,.4) !important; }
    .s60-flota-bar { display: flex; gap: 8px; margin: 8px 0; flex-wrap: wrap; }
    .s60-cal { border: 0; border-radius: 14px; padding: 11px 16px; font: inherit; font-weight: 800; font-size: 14.5px; background: #1D3F94; color: #fff; cursor: pointer; box-shadow: 0 6px 16px rgba(29,63,148,.25); }
    #liveClock { font-variant-numeric: tabular-nums; }`;
    document.head.appendChild(st);
})();
