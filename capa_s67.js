// =========================================================================
// 5.16 · PERMISOS POR CUENTA (capa s67; no borra ni cambia lo anterior)
//  En Ajustes › Permisos (Desarrollo) hay un submenú «👤 Por cuenta»: a una persona en especial le puedes dar
//  o quitar una sección, aunque su puesto diga otra cosa. Lo que no cambies se queda «como su puesto».
//  Se guarda en config/permCuenta/{uid} = { seccion: "V" | "VE" | "-" }.
// =========================================================================
const S67_OPC = [["", "Como su puesto"], ["-", "No la ve"], ["V", "Solo ve"], ["VE", "Ve y edita"]];
function s67Mio() { try { const uid = stuAuth.user && stuAuth.user.uid; return uid ? ((store.config || {}).permCuenta || {})[uid] || null : null; } catch (e) { return null; } }
(function () {
    if (typeof s52Tiene !== "function") return;
    const orig = s52Tiene;
    s52Tiene = function (seccion, letra, area) {
        try {
            const propia = !area || area === stuAreaVerificada();
            const m = propia ? s67Mio() : null;
            if (m && m[seccion] !== undefined && m[seccion] !== "") return m[seccion] !== "-" && String(m[seccion]).includes(letra);
        } catch (e) {}
        return orig.apply(this, arguments);
    };
})();
let s67Uid = "";
function s67Abrir(uid) {
    if (stuAreaVerificada() !== "Desarrollo") return showAggressiveToast("Los permisos los cambia Desarrollo.");
    s67Uid = uid || s67Uid;
    const L = Object.keys(stuAuth.lista || {}).map(u => Object.assign({ uid: u }, stuAuth.lista[u])).filter(x => x && x.activo && !x.reemplazadoPor && x.area !== "Desarrollo")
        .sort((a, b) => String(a.area).localeCompare(String(b.area)) || String(a.nombre || "").localeCompare(String(b.nombre || "")));
    const P = ((store.config || {}).permCuenta || {});
    if (!s67Uid) {
        openSheet(`<h2>👤 Permisos por cuenta</h2><p style="font-size:13px;color:var(--ink-soft)">Elige a la persona. Lo que no cambies se queda como dice su puesto.</p>
          ${L.map(u => `<button type="button" class="s67-p" onclick="s67Abrir('${tabAttr(u.uid)}')"><b>${escHtml(u.nombre || u.correo || "Sin nombre")}</b><small>${escHtml(u.area || "")}${P[u.uid] && Object.values(P[u.uid]).some(Boolean) ? " · ✏️ tiene cambios" : ""}</small></button>`).join("") || "<p>No hay cuentas.</p>"}
          <button type="button" class="btn-outline" onclick="s52AbrirPermisos()">← Permisos por puesto</button>`);
        return;
    }
    try { s67Uid = decodeURIComponent(s67Uid); } catch (e) {}
    const u = stuAuth.lista[s67Uid] || {}, m = P[s67Uid] || {};
    openSheet(`<h2>👤 ${escHtml(u.nombre || u.correo || "")}</h2><p style="font-size:13px;color:var(--ink-soft)">Puesto: <b>${escHtml(u.area || "")}</b>. Cambia solo lo que esta persona necesite distinto.</p>
      <div class="s67-t">${S52_SECCIONES.map(([k, t, d]) => { let base = ""; try { base = (s52Permisos()[u.area] || {})[k] || ""; } catch (e) {} const bt = base.includes("E") ? "ve y edita" : base.includes("V") ? "solo ve" : "no la ve";
        return `<div class="s67-f"><span><b>${escHtml(t)}</b><small>${escHtml(d)} · su puesto: ${bt}</small></span><select data-s67="${k}">${S67_OPC.map(([v, n]) => `<option value="${v}" ${(m[k] || "") === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>`; }).join("")}</div>
      <button type="button" class="btn-primary" onclick="s67Guardar()">Guardar</button>
      <button type="button" class="btn-outline" onclick="s67Uid='';s67Abrir('')">← Otra persona</button>`);
}
function s67Guardar() {
    const o = {}; document.querySelectorAll("[data-s67]").forEach(s => { if (s.value) o[s.dataset.s67] = s.value; });
    store.config = store.config || {}; store.config.permCuenta = store.config.permCuenta || {};
    store.config.permCuenta[s67Uid] = Object.keys(o).length ? o : null;
    savePatch({ ["config/permCuenta/" + s67Uid]: Object.keys(o).length ? o : null });
    showAggressiveToast("Guardado. Le aplica la próxima vez que abra la app."); s67Uid = ""; s67Abrir("");
}
(function () {
    if (typeof s52PintarPermisos !== "function") return;
    const orig = s52PintarPermisos;
    s52PintarPermisos = function () {
        const r = orig.apply(this, arguments);
        try { const c = document.getElementById("sheetContent"); if (c && !c.querySelector(".s67-ir")) c.insertAdjacentHTML("afterbegin", `<button type="button" class="s60-cal s67-ir" style="margin-bottom:10px" onclick="s67Uid='';s67Abrir('')">👤 Permisos por cuenta (una persona en especial)</button>`); } catch (e) {}
        return r;
    };
})();
(function () {
    const st = document.createElement("style");
    st.textContent = `.s67-p{display:block;width:100%;text-align:left;border:1px solid #DCE3ED;background:#fff;border-radius:12px;padding:9px 12px;margin:6px 0;font:inherit;cursor:pointer}.s67-p small{display:block;color:#66758C;font-size:12px}
    .s67-f{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #EEF1F6}.s67-f small{display:block;color:#66758C;font-size:12px}.s67-f select{font:inherit;padding:6px;border-radius:8px;border:1px solid #DCE3ED;max-width:46%}`;
    document.head.appendChild(st);
})();
