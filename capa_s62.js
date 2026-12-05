// =========================================================================
// 5.10 · TANDA B1 (capa s62; no borra ni cambia lo anterior)
//  - Permisos y préstamos: solo Desarrollo, Jefatura y Supervisión los agregan o cambian (los demás los ven).
//  - Botón «+»: también Avisos de tráfico y Audio para todos (a quien le toca).
//  - Agenda en pantalla completa, como los demás submenús.
//  - «Anotar»: arriba dice quién lo anota, con su emoji (cada quien elige el suyo).
//  - Reportes › Operadores con su color propio (verde azulado) para distinguir que son datos de operadores.
// =========================================================================
const S62_EMOJIS = ["🚌", "🧭", "🛠️", "📋", "⭐", "🔥", "🌵", "🦅", "🐺", "🦁", "🐯", "🌮", "⚽", "🎯", "🚦", "💡"];
function s62Emoji() { try { return localStorage.getItem("stu62_emoji") || ""; } catch (e) { return ""; } }
function s62PonerEmoji(e) { try { localStorage.setItem("stu62_emoji", e); } catch (x) {} const b = document.getElementById("s62Yo"); if (b) b.innerHTML = s62QuienHtml(); }
function s62QuienHtml() { let n = ""; try { n = stuAuthAprobado() && stuAuth.perfil.nombre ? stuAuth.perfil.nombre : stuQuienSoy(); } catch (e) {} return `<b>${escHtml(s62Emoji() || "🙂")}</b> Lo anota: <b>${escHtml(String(n || "este equipo"))}</b> <span>· toca para elegir tu emoji</span>`; }
// ---------- permisos: solo quien decide Germán ----------
pdPuedeEditarPermiso = function () { try { return ["Desarrollo", "Jefatura", "Supervisión"].includes(stuAreaVerificada()); } catch (e) { return false; } };
// ---------- «+»: avisos de tráfico y audio ----------
(function () {
    const pon = () => {
        const menu = document.getElementById("s55FabMenu"); if (!menu || menu.dataset.s62) return;
        menu.dataset.s62 = "1";
        new MutationObserver(() => {
            if (!menu.classList.contains("abierto") || menu.querySelector("[data-s62]")) return;
            const ico = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
            let h = "";
            try { if (s57Puede("avisos")) h += `<button type="button" data-s62="avisos">${ico('<path d="M3 11l18-7-7 18-2-8z"/>')}<span>Aviso de tráfico</span></button>`; } catch (e) {}
            try { if (s57Puede("voz")) h += `<button type="button" data-s62="voz">${ico('<path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>')}<span>Audio para todos</span></button>`; } catch (e) {}
            if (h) menu.insertAdjacentHTML("beforeend", h);
        }).observe(menu, { attributes: true, attributeFilter: ["class"] });
        menu.addEventListener("click", ev => {
            const b = ev.target.closest("[data-s62]"); if (!b) return;
            ev.stopImmediatePropagation();
            ["s55Fab", "s55FabMenu", "s55FabFondo"].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove("abierto"); });
            try { opAbrir(b.dataset.s62); } catch (e) {}
        }, true);
    };
    setInterval(pon, 1500); pon();
})();
// ---------- Agenda en pantalla completa ----------
(function () {
    if (typeof agAbrir !== "function") return;
    const orig = agAbrir;
    agAbrir = function () { const r = orig.apply(this, arguments); try { document.getElementById("sheet").classList.add("s62-full"); } catch (e) {} return r; };
    const oc = closeSheet;
    closeSheet = function () { try { document.getElementById("sheet").classList.remove("s62-full"); } catch (e) {} return oc.apply(this, arguments); };
})();
// ---------- Anotar: quién lo anota y su emoji ----------
(function () {
    if (typeof pdAnotar !== "function") return;
    const orig = pdAnotar;
    pdAnotar = function (idEditar) {
        const r = orig.apply(this, arguments);
        try {
            const hoja = document.querySelector("#sheetContent .pdi"); if (!hoja || idEditar) return r;
            hoja.insertAdjacentHTML("afterbegin", `<button type="button" class="s62-yo" id="s62Yo" onclick="document.getElementById('s62Emojis').hidden=!document.getElementById('s62Emojis').hidden">${s62QuienHtml()}</button>
              <div class="s62-emojis" id="s62Emojis" hidden>${S62_EMOJIS.map(e => `<button type="button" onclick="s62PonerEmoji('${e}');this.parentNode.hidden=true">${e}</button>`).join("")}</div>`);
        } catch (e) {}
        return r;
    };
})();
// ---------- estilos ----------
(function () {
    const st = document.createElement("style");
    st.textContent = `
    #sheet.s62-full { max-height: 100vh !important; height: 100vh !important; width: 100% !important; max-width: none !important; border-radius: 0 !important; top: 0 !important; bottom: 0 !important; }
    .s62-yo { display: block; width: 100%; text-align: left; border: 0; background: #EEF3FF; color: #15264A; border-radius: 12px; padding: 9px 12px; margin-bottom: 8px; font: inherit; font-size: 14px; cursor: pointer; }
    .s62-yo span { color: #66758C; font-size: 12px; } .s62-yo b:first-child { font-size: 18px; }
    .s62-emojis { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; margin-bottom: 10px; }
    .s62-emojis button { font-size: 22px; border: 1px solid #DCE3ED; background: #fff; border-radius: 10px; padding: 6px 0; cursor: pointer; }
    .s60-sub h3 { background: linear-gradient(90deg, #0E7490, #14A3C7) !important; }
    .s60-sub .mn-caja { border-left: 4px solid #0E9BB5; }
    .s60-sub .mn-ico { background: #E0F5F9 !important; color: #0E7490 !important; }`;
    document.head.appendChild(st);
})();
