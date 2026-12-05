// ===================== 5.20 · Capa s69 =====================
// Avisos: los cambios ya «enterados» se pueden volver a abrir para Corregir o Deshacer,
// y cada vuelta extra trae su botón «✎ Cambiar» directo en la tarjeta.
(function () {
    if (typeof campanaHtmlLista !== "function") return;
    const orig = campanaHtmlLista;
    campanaHtmlLista = function (i) {
        let html = orig.apply(this, arguments);
        if (i !== 0) return html;
        try {
            const vistas = cargarAlertasVistas();
            const hist = Array.isArray(store.globalHistory) ? store.globalHistory : [];
            const L = hist.filter(h => h && h.id && h.type === "Viaje" && !h.borrador && !h.silencioso && vistas.has(String(h.id)) && esDelDiaElegido(h))
                .map(h => ({ h, ts: Number(h.changeAt) || Date.parse(h.time) || 0 })).sort((a, b) => b.ts - a.ts);
            if (!L.length) return html;
            const abierto = window.s69Abierto ? " open" : "";
            html += `<details class="s69-ya"${abierto} ontoggle="window.s69Abierto=this.open"><summary>✎ Cambios de este día ya enterados · ${L.length}<small>Ábrelo para corregir o deshacer</small></summary>${L.slice(0, 60).map(p => campanaTarjetaCambio(p)).join("")}</details>`;
        } catch (e) {}
        return html;
    };
})();
(function () {
    if (typeof vxTarjeta !== "function") return;
    const orig = vxTarjeta;
    vxTarjeta = function (x) {
        let h = orig.apply(this, arguments);
        try {
            if (x && !x.cancelada && stuPuedeExtras()) h = h.replace('<div class="vx-card-btns">', `<div class="vx-card-btns"><button type="button" class="vx-b2" onclick="vxAbrirNueva(decodeURIComponent('${tabAttr(x.id)}'))">✎ Cambiar</button>`);
        } catch (e) {}
        return h;
    };
})();
(function () {
    const st = document.createElement("style");
    st.textContent = `.s69-ya{margin-top:12px;border:1px dashed #B8C4D6;border-radius:14px;padding:6px 10px;background:#fff}
    .s69-ya summary{cursor:pointer;font-weight:800;color:#1D3F94;padding:6px 2px;list-style:none}.s69-ya summary small{display:block;font-weight:600;color:#66758C;font-size:12px}
    .s69-ya .camp-enterado{display:none!important}.s69-ya .camp-cambio{opacity:.95}`;
    document.head.appendChild(st);
})();
// ---------- Mi emoji (se elige en Menú › Ajustes y se guarda en la cuenta) ----------
const S69_EMOJIS = ["🚌", "🧭", "🛠️", "📋", "⭐", "🔥", "🌵", "🦅", "🐺", "🦁", "🐯", "🌮", "⚽", "🎯", "🚦", "💡", "🦊", "🐻", "🐝", "🌻", "🌙", "☀️", "⚡", "🎸", "🏆", "🚀", "🧉", "☕", "🍀", "💎", "🐉", "🦉"];
function s69Uid() { try { return (stuAuth && stuAuth.user && stuAuth.user.uid) || (stuAuth && stuAuth.perfil && stuAuth.perfil.uid) || ""; } catch (e) { return ""; } }
(function () {
    if (typeof s62Emoji === "function") {
        const orig = s62Emoji;
        s62Emoji = function () { try { const u = s69Uid(), c = u && store.config && store.config.emojis && store.config.emojis[u]; if (c) return c; } catch (e) {} return orig.apply(this, arguments); };
    }
    if (typeof s62PonerEmoji === "function") {
        const orig = s62PonerEmoji;
        s62PonerEmoji = function (e) {
            const r = orig.apply(this, arguments);
            try { const u = s69Uid(); if (u) { store.config = store.config || {}; store.config.emojis = store.config.emojis || {}; store.config.emojis[u] = e; savePatch({ ["config/emojis/" + u]: e }); } } catch (x) {}
            return r;
        };
    }
    try { S60_FALTAN["Mi emoji"] = ["s69EmojiAbrir()", "", () => `<em class="s69-emo">${escHtml((typeof s62Emoji === "function" && s62Emoji()) || "🙂")}</em>`]; } catch (e) {}
})();
function s69EmojiAbrir() {
    const yo = (typeof s62Emoji === "function" && s62Emoji()) || "";
    openSheet(`<div class="s69-emo-hoja"><h2>${escHtml(yo || "🙂")} Mi emoji</h2>
      <p class="eq-nota">Sale junto a tu nombre en Anotar, Pendientes y Agenda, para que todos sepan quién lo escribió. Se guarda en tu cuenta (lo ves igual en la compu y en el teléfono).</p>
      <div class="s69-emo-grid">${S69_EMOJIS.map(e => `<button type="button" class="${e === yo ? "on" : ""}" onclick="s62PonerEmoji('${e}');s69EmojiAbrir();try{renderMenu&&renderMenu()}catch(x){}">${e}</button>`).join("")}</div>
      <button type="button" class="vx-btn2" onclick="closeSheet()">Listo</button></div>`);
}
(function () {
    const st = document.createElement("style");
    st.textContent = `.s69-emo{font-style:normal;font-size:20px;line-height:1}.s69-emo-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin:12px 0}
    .s69-emo-grid button{font-size:26px;padding:8px 0;border:2px solid #E3E8F0;border-radius:12px;background:#fff;cursor:pointer}.s69-emo-grid button.on{border-color:#1D3F94;background:#EEF3FF}`;
    document.head.appendChild(st);
})();
// ---------- Calendario: quién puede agregar permisos (se elige en Ajustes › Permisos, por puesto o por cuenta) ----------
(function () {
    try {
        if (typeof S52_SECCIONES !== "undefined" && !S52_SECCIONES.some(s => s[0] === "calpermisos")) S52_SECCIONES.push(["calpermisos", "Permisos en el calendario", "Agregar o cambiar permisos, préstamos y vacaciones"]);
        if (typeof S52_PERM_BASE !== "undefined") Object.assign(S52_PERM_BASE["Supervisión"], { calpermisos: "VE" }), Object.assign(S52_PERM_BASE["Jefatura"], { calpermisos: "VE" }),
            Object.assign(S52_PERM_BASE["Despacho"], { calpermisos: "V" }), Object.assign(S52_PERM_BASE["Torre de Control"], { calpermisos: "V" }), Object.assign(S52_PERM_BASE["Consulta"], { calpermisos: "" });
    } catch (e) {}
    pdPuedeEditarPermiso = function () { try { return typeof s52Tiene === "function" ? s52Tiene("calpermisos", "E") : ["Desarrollo", "Jefatura", "Supervisión"].includes(stuAreaVerificada()); } catch (e) { return false; } };
})();
