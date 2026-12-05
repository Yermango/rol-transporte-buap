// =========================================================================
// 5.11 · PENDIENTES PARA TODOS (capa s63; no borra ni cambia lo anterior)
//  - Cada pendiente nuevo lleva al inicio el emoji de quien lo anota (así se ve en todas las listas y en el calendario).
//  - Pendientes y agenda abre en «Todos» (todos ven lo de todos).
//  - Cuando alguien anota un pendiente, a los demás les llega un aviso discreto (sin sonido);
//    al responsable le sigue sonando como siempre.
//  - En Flota hay un botón «📝 Pendientes y agenda».
// =========================================================================
(function () {
    if (typeof pdGuardar !== "function") return;
    const orig = pdGuardar;
    pdGuardar = function (p) {
        try { if (p && !pdDatos[p.id] && !p.emo && p.origen !== "auto") { const e = s62Emoji(); if (e) { p.emo = e; if (!String(p.texto || "").startsWith(e)) p.texto = e + " " + (p.texto || ""); } } } catch (e) {}
        return orig.apply(this, arguments);
    };
})();
(function () {
    if (typeof pdTarjeta === "function") {
        const orig = pdTarjeta;
        pdTarjeta = function (p) {
            const h = orig.apply(this, arguments);
            try { if (p && p.emo) return h.replace('<div class="pd-por">Anotó ', '<div class="pd-por">Anotó ' + escHtml(p.emo) + " "); } catch (x) {}
            return h;
        };
    }
    if (typeof pdAbrir === "function") {
        const orig = pdAbrir;
        pdAbrir = function (vista) { return orig.call(this, vista === "mios" ? "todos" : vista); };
    }
})();
// aviso discreto a todos cuando alguien anota un pendiente
(function () {
    let conocidos = null;
    const iniciar = () => {
        try {
            if (!stuNubeLista() || !firebase.apps.length) return setTimeout(iniciar, 4000);
            firebase.database().ref(PD_RAIZ).on("value", snap => {
                const v = snap.val() || {};
                if (conocidos === null) { conocidos = new Set(Object.keys(v)); return; }
                Object.keys(v).forEach(id => {
                    if (conocidos.has(id)) return; conocidos.add(id);
                    const p = v[id];
                    if (!p || p.estado !== "abierto" || p.porEquipo === stuDeviceId() || p.origen === "auto") return;
                    try { if (pdEsMio(p)) return; } catch (e) {} // al responsable ya le llega el aviso de siempre
                    try { showAggressiveToast("📝 Nuevo pendiente de " + (p.emo ? p.emo + " " : "") + (p.por || "alguien") + ": " + String(p.texto || "").slice(0, 80)); } catch (x) {}
                    try { mostrarGloboSistema("📝 Nuevo pendiente · " + (p.emo ? p.emo + " " : "") + (p.por || ""), String(p.texto || "").slice(0, 120), "pendT_" + id, { tipo: "pend", dato: "" }); } catch (e) { try { showAggressiveToast("📝 " + (p.emo || "") + " " + (p.por || "") + ": " + String(p.texto || "").slice(0, 80)); } catch (x) {} }
                });
            });
        } catch (e) { setTimeout(iniciar, 8000); }
    };
    setTimeout(iniciar, 3000);
})();
// botón en Flota
(function () {
    const orig = window.flotaTabsHtml;
    if (typeof orig !== "function") return;
    window.flotaTabsHtml = function () {
        let h = orig.apply(this, arguments);
        if (s60Yo() !== "CO") h = h.replace('<div class="s60-flota-bar">', '<div class="s60-flota-bar"><button type="button" class="s60-cal" style="background:#C8343C" onclick="pdAbrir(\'todos\')">📝 Pendientes y agenda</button>');
        return h;
    };
})();
(function () { const st = document.createElement("style"); st.textContent = ".s63-emo{font-size:15px}"; document.head.appendChild(st); })();
