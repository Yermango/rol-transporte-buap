// ===================== 5.19 · Capa s68 =====================
// 1) «Lo registró» nunca muestra números largos (contraseñas o PIN que alguien escribió como nombre).
// 2) La hora de arriba ya no parpadea (había dos relojes peleándose: uno con segundos y otro sin).
function stuSinClave(t) {
    // cualquier número de 5 o más cifras se tapa: «german · 3136884» → «german · •••»
    return String(t == null ? "" : t).replace(/\d{5,}/g, "•••").replace(/(\s·\s•••)+$/, " · •••");
}
(function () {
    if (typeof stuQuienSoy === "function") {
        const orig = stuQuienSoy;
        stuQuienSoy = function () { return stuSinClave(orig.apply(this, arguments)); };
    }
    try { if (window.R58) R58.quien = () => { try { return stuQuienSoy(); } catch (e) { return ""; } }; } catch (e) {}
    try {
        if (window.R58 && typeof R58.cambios === "function") {
            const oc = R58.cambios;
            R58.cambios = function () { return (oc.apply(this, arguments) || []).map(x => Object.assign(x, { por: stuSinClave(x.por) })); };
        }
    } catch (e) {}
})();
// los registros viejos que ya traen el número escrito: se tapan al leerlos (en todas las pantallas)
function s68Limpiar(raiz) {
    const pila = [raiz]; let n = 0, vistos = 0;
    while (pila.length && vistos < 400000) {
        const o = pila.pop(); vistos++;
        if (!o || typeof o !== "object") continue;
        for (const k in o) {
            const v = o[k];
            if (k === "por" && typeof v === "string" && /\d{5,}/.test(v)) { o[k] = stuSinClave(v); n++; }
            else if (v && typeof v === "object") pila.push(v);
        }
    }
    return n;
}
let s68Ult = 0;
(function () {
    if (typeof procesarDatosDeNube !== "function") return;
    const orig = procesarDatosDeNube;
    procesarDatosDeNube = function () {
        const r = orig.apply(this, arguments);
        try { const ahora = Date.now(); if (ahora - s68Ult > 60000 && typeof store === "object") { s68Ult = ahora; s68Limpiar(store); } } catch (e) {}
        return r;
    };
})();
// reloj: un solo reloj, siempre HH:MM:SS, con ancho fijo
updateClock = function () {
    const d = new Date(), el = document.getElementById("liveClock");
    if (!el) return;
    const t = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");
    if (el.firstChild && el.firstChild.nodeType === 3 && el.childNodes.length === 1) { if (el.firstChild.nodeValue !== t) el.firstChild.nodeValue = t; }
    else el.textContent = t;
};
(function () {
    const st = document.createElement("style");
    st.textContent = `#liveClock{display:inline-block;min-width:8.2ch;text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap;contain:layout}`;
    document.head.appendChild(st);
})();
