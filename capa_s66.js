// =========================================================================
// 5.15 · FLOTA › UNIDADES MÁS CLARA (capa s66; solo cambia cómo se ve)
//  Cada unidad en tarjeta: número grande, placas, cuántas corridas tiene hoy y con quién,
//  y su estado con color (🟢 Operando · 🔧 Taller/fuera con el motivo).
// =========================================================================
(function () {
    if (typeof s56UnidadesHtml !== "function") return;
    const orig = s56UnidadesHtml;
    s56UnidadesHtml = function () {
        let h = orig.apply(this, arguments);
        try {
            const porU = {};
            ((store.days[store.currentDay] || {}).trips || []).forEach(t => { const u = String(t.u || ""); if (!u) return; (porU[u] = porU[u] || { n: 0, ops: new Set() }).n++; if (t.n) porU[u].ops.add(String(t.n).split(" ").slice(0, 2).join(" ")); });
            h = h.replace(/<button type="button" class="s56-uc( tl)?" onclick="stuAbrirFichaUnidad\('([^']*)'\)"><b>([^<]*)<\/b><span class="s56-pl">([^<]*)<\/span><\/button>/g, (m, tl, cod, u, pl) => {
                let mot = ""; try { mot = tl ? (getMotivoUnidad(u) || "Fuera de servicio") : ""; } catch (e) {}
                const x = porU[u];
                return `<button type="button" class="s56-uc s66-uc${tl ? " tl" : ""}" onclick="stuAbrirFichaUnidad('${cod}')"><span class="s66-top"><b>${u}</b><span class="s56-pl">${pl}</span></span>
                  <span class="s66-est">${tl ? "🔧 " + escHtml(String(mot).slice(0, 40)) : "🟢 Operando"}</span>
                  <span class="s66-hoy">${x ? `🚌 ${x.n} corrida${x.n > 1 ? "s" : ""} hoy${x.ops.size ? " · " + escHtml([...x.ops].slice(0, 2).join(", ")) : ""}` : "Sin corridas hoy"}</span></button>`;
            });
        } catch (e) {}
        return h;
    };
})();
(function () {
    const st = document.createElement("style");
    st.textContent = `.s56-ug:has(.s66-uc){display:grid!important;grid-template-columns:repeat(auto-fill,minmax(170px,1fr))!important;gap:10px!important}
    .s66-uc{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;text-align:left!important;padding:12px!important;border-radius:16px!important;border:1px solid #DCE3ED!important;background:#fff!important;border-left:6px solid #15803D!important;min-height:96px}
    .s66-uc.tl{border-left-color:#E31B23!important;background:#FFF5F5!important}
    .s66-top{display:flex;justify-content:space-between;align-items:center;width:100%;gap:6px}.s66-top b{font-size:22px}
    .s66-est{font-size:12.5px;font-weight:800;color:#15803D}.s66-uc.tl .s66-est{color:#B91C1C}
    .s66-hoy{font-size:12px;color:#5B6B80}`;
    document.head.appendChild(st);
})();
