/* ---------- Calendario por rango (Hoy, Ayer, Últimos 7 días, Semana, Mes…) · igual en Rol Operativo y en la app de operadores ---------- */
const calP2 = n => String(n).padStart(2, "0");
const calIso = d => d.getFullYear() + "-" + calP2(d.getMonth() + 1) + "-" + calP2(d.getDate());
const calDe = s => { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
const calHoy = () => calIso(new Date());
const calMas = (iso, n) => { const d = calDe(iso); d.setDate(d.getDate() + n); return calIso(d); };
const calDmy = iso => { const p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; };
const CAL_MS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const IC = {
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2"/>',
  fl: '<path d="M6 9l6 6 6-6"/>'
};
function campoRango(k) { const [a, b] = S.rangos[k]; return '<button class="rf" data-rango="' + k + '"><svg viewBox="0 0 24 24">' + IC.cal + "</svg>" + calDmy(a) + (b && b !== a ? " – " + calDmy(b) : "") + '<svg class="fl" viewBox="0 0 24 24">' + IC.fl + "</svg></button>"; }
const PRE = [["Hoy", () => [calHoy(), calHoy()]], ["Ayer", () => [calMas(calHoy(), -1), calMas(calHoy(), -1)]], ["Últimos 7 días", () => [calMas(calHoy(), -6), calHoy()]], ["Últimos 30 días", () => [calMas(calHoy(), -29), calHoy()]],
  ["Semana actual", () => { const w = (calDe(calHoy()).getDay() + 6) % 7; return [calMas(calHoy(), -w), calHoy()]; }], ["Semana pasada", () => { const w = (calDe(calHoy()).getDay() + 6) % 7; return [calMas(calHoy(), -w - 7), calMas(calHoy(), -w - 1)]; }],
  ["Mes en curso", () => [calHoy().slice(0, 8) + "01", calHoy()]], ["Mes pasado", () => { const d = calDe(calHoy()); const a = new Date(d.getFullYear(), d.getMonth() - 1, 1), b = new Date(d.getFullYear(), d.getMonth(), 0); return [calIso(a), calIso(b)]; }]];
let CP = null;
function abrirRango(k) {
  const [a, b] = S.rangos[k]; const d = calDe(b || a);
  CP = { k, a, b, y: d.getFullYear(), m: d.getMonth(), chico: window.CAL_CHICO ? CAL_CHICO() : innerWidth < 760 };
  if (!CP.chico) { CP.m--; if (CP.m < 0) { CP.m = 11; CP.y--; } }
  pintarRango();
}
function mesHtml(y, m, nav) {
  const ini = new Date(y, m, 1), pre = (ini.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  const hoyD = calDe(calHoy()), maxNext = new Date(y, m + 1, 1) > hoyD;
  let h = '<div class="mes"><div class="cab">' + (nav === "izq" || nav === "ambos" ? '<button class="nv" data-cm="-1" aria-label="Mes anterior">‹</button>' : '<span style="width:34px"></span>') +
    '<select data-msel="' + (nav === "der" ? 1 : 0) + '">' + CAL_MS.map((t, i) => "<option value=\"" + i + "\"" + (i === m ? " selected" : "") + ">" + t + "</option>").join("") + '</select><input class="an" value="' + y + '" data-ysel="' + (nav === "der" ? 1 : 0) + '" inputmode="numeric">' +
    (nav === "der" || nav === "ambos" ? '<button class="nv" data-cm="1" aria-label="Mes siguiente"' + (maxNext ? " disabled" : "") + ">›</button>" : "") + '</div><div class="dias">' + ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map(x => "<b>" + x + "</b>").join("");
  for (let i = 0; i < pre; i++) h += '<span class="d fuera"></span>';
  for (let i = 1; i <= n; i++) {
    const iso = y + "-" + calP2(m + 1) + "-" + calP2(i), fut = iso > calHoy();
    const b = CP.b || CP.a;
    let cl = "d";
    if (fut) cl += " fut";
    else if (CP.a && iso >= CP.a && iso <= b) cl += iso === CP.a ? " ini" : "", cl += iso === b ? " fin" : "", cl += iso !== CP.a && iso !== b ? " en" : "";
    if (iso === calHoy()) cl += " hoy";
    h += '<button class="' + cl + '" ' + (fut ? "disabled" : 'data-dia="' + iso + '"') + ">" + i + "</button>";
  }
  return h + "</div></div>";
}
function pintarRango() {
  let el = document.getElementById("velo"); if (!CP) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "velo"; el.className = "velo"; document.body.appendChild(el); }
  const y2 = CP.m === 11 ? CP.y + 1 : CP.y, m2 = (CP.m + 1) % 12;
  const preOn = PRE.find(([, f]) => { const r = f(); return r[0] === CP.a && r[1] === (CP.b || CP.a); });
  el.innerHTML = '<div class="cal' + (CP.chico ? " chico" : "") + '" role="dialog" aria-label="Elegir periodo"><div class="top">' + (CP.chico ? mesHtml(CP.y, CP.m, "ambos") : mesHtml(CP.y, CP.m, "izq") + mesHtml(y2, m2, "der")) +
    '<div class="pre">' + PRE.map(([t]) => '<button data-pre="' + t + '" class="' + (preOn && preOn[0] === t ? "on" : "") + '">' + t + "</button>").join("") + "</div></div>" +
    '<div class="pie"><span class="txt">' + (CP.a ? calDmy(CP.a) + (CP.b && CP.b !== CP.a ? " – " + calDmy(CP.b) : CP.b ? "" : " – elige el último día") : "Elige el primer día") + '</span><button class="cancel" data-rc="0">Cancelar</button><button class="ok" data-rc="1"' + (CP.a ? "" : " disabled") + ">Aplicar</button></div></div>";
}
function clicRango(e) {
  const b = e.target.closest("button"); const dentro = e.target.closest(".cal");
  if (!dentro) { if (e.target.id === "velo") { CP = null; pintarRango(); } return true; }
  if (!b) return true;
  const d = b.dataset;
  if (d.dia) { if (!CP.a || CP.b) { CP.a = d.dia; CP.b = null; } else if (d.dia < CP.a) { CP.b = CP.a; CP.a = d.dia; } else CP.b = d.dia; pintarRango(); return true; }
  if (d.cm) { CP.m += +d.cm; if (CP.m < 0) { CP.m = 11; CP.y--; } if (CP.m > 11) { CP.m = 0; CP.y++; } pintarRango(); return true; }
  if (d.pre) { const r = PRE.find(x => x[0] === d.pre)[1](); CP.a = r[0]; CP.b = r[1]; const dd = calDe(r[1]); CP.y = dd.getFullYear(); CP.m = dd.getMonth(); if (!CP.chico) { CP.m--; if (CP.m < 0) { CP.m = 11; CP.y--; } } pintarRango(); return true; }
  if (d.rc !== undefined) { if (d.rc === "1" && CP.a) { S.rangos[CP.k] = [CP.a, CP.b || CP.a]; } const k = CP.k; CP = null; pintarRango(); if (window.alAplicarRango) alAplicarRango(k); else pintar(); return true; }
  return true;
}
document.addEventListener("change", e => {
  if (!CP) return;
  if (e.target.dataset.msel !== undefined) { let m = +e.target.value; if (e.target.dataset.msel === "1") { m--; if (m < 0) { m = 11; CP.y--; } } CP.m = m; pintarRango(); }
  if (e.target.dataset.ysel !== undefined) { const y = +e.target.value; if (y > 2000 && y < 2100) { CP.y = y - (e.target.dataset.ysel === "1" && CP.m === 11 ? 1 : 0); pintarRango(); } }
});

