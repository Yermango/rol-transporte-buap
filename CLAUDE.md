# Rol Operativo STU BUAP — reglas del proyecto

App de Germán (Supervisor de operaciones, Estrella Roja) para la operación STU/BUAP.
Germán es Ingeniero Industrial, no programa: explicar en español sencillo, sin tecnicismos.

## Qué es
- PWA de un solo `index.html` + `sw.js` + carpeta `modulos/` (entrega-turno, kilometraje, excesos).
- APK con Capacitor; se arma sola en GitHub Actions (`.github/workflows/generar-apk.yml`).
- Base: Firebase Realtime Database, proyecto `rutas-operaciones`, nodo principal `operaciones_v6`.
- Reglas de la base en `reglas-firebase.json` (se pegan a mano en la consola de Firebase).

## Reglas de trabajo (siempre)
1. Español y horario de 24 horas en todo (textos, horas, archivos).
2. 100 % gratis: plan Spark de Firebase, GitHub Pages, nada de pago.
3. No borrar ni romper funciones ni datos que ya existen.
4. Preguntar antes de cambios grandes (reglas de Firebase, forma de guardar, quitar secciones).
5. Primero la vista previa (artefacto con datos de ejemplo); los archivos para subir solo cuando Germán apruebe.
6. Nunca escribir PINs, contraseñas ni llaves en el código: el repositorio es público.
7. Datos personales: sin domicilios ni columnas sensibles en la nube; los teléfonos personales sí se quedan.
   El área Consulta no ve nombres completos ni teléfonos; las demás áreas sí ven nombres completos.
8. En cada versión nueva: subir `CACHE_NAME` en `sw.js` (v21 = 5.0, v22 = 5.1, v24 = 5.1.2, v25 = 5.2, v26 = 5.3), `STU_VERSION` en `index.html`,
   `version` en `package.json`, `versionName` en el workflow y el `?v=` de los módulos.

## Áreas y permisos
Supervisión, Despacho, Torre de Control, Jefatura, Desarrollo, Consulta.
- Crear, duplicar, borrar días y poner candado: Supervisión, Jefatura, Desarrollo.
- Quitar candado y administrar usuarios: Jefatura y Desarrollo.
- Subir el Excel "datos" (plantilla y flota): solo Desarrollo.
- Consulta: solo lectura.

## Cómo guarda la app
- `savePatch` = `db.update` por rutas; `saveStore` = `db.update` de cada sección (nunca `set` de toda la base:
  las reglas no dan permiso de escritura en la raíz de `operaciones_v6`).
- Caché local: `localStorage` `stu_buap_cache_v7`; funciona sin internet.
- Días: `store.days[clave] = {label, key, fecha, trips[], origen, candado?}`; cambios en `store.state[clave]`.
- Flota (5.0): manda la última Entrega de turno (`store.flotaTurno`). Lo marcado en Flota después de esa entrega
  también cuenta; lo viejo sin confirmar (marcas anteriores, Excel "datos", estados generales) queda "Por confirmar"
  y NO cuenta como taller. Todo pasa por `isUnidadEnTallerOInhabil` / `ftEstado`.
- Roles archivados: `operaciones_v6_roles/{aaaa-mm}/{iso}` y resumen en `operaciones_v6_roles_idx/{iso}`.

## Novedades 5.0 (para no romperlas)
- Usuarios (`stuAbrirUsuarios`): tres formas de entrar. Google con pre-registro en `operaciones_v6_usuarios/invitados/{correo con , en vez de .}`;
  correo y contraseña; usuario y contraseña (correo interno `usuario@<authDomain>`, mapa público `login/{usuario}`).
  Las cuentas se crean con una segunda conexión de Firebase ("alta") para no cerrar la sesión de quien da de alta.
  La contraseña temporal NUNCA se guarda; `debeCambiar` obliga a crear la propia. Requiere el proveedor Correo/contraseña en Firebase.
- Pendientes y agenda (`pdAbrir`): pantalla completa, base de registros `pdRegistros()` (pendientes, permisos de `estadosRango`,
  folios, turnos, vueltas extra, roles, cierres). En computadora: `pdVistaCronoPC` (tabla + línea de tiempo) y `pdVistaCalPC`
  (barras de varios días). Los permisos se editan ahí mismo y se guardan en `estadosRango/{op}/{id}` (campos estado, desde, hasta, nota, papel).
- Estilo GER: capa CSS "5.0 · ESTILO GER" al final del `<style>`; colores azul rey #1D3F94 y rojo #E31B23. Tablero en celular compacto.
- 6.0 · Kroma Ops (dic 2026): el nombre de la app es Kroma Ops; paleta olivo + pizarra (piel en tiempo real, capa s87, que recolorea CSS, SVG y canvas: los colores que NO se deben tocar se registran con `window.__kromaFijar(color)`). Las capas 6.0 viven en `build/capas/capa_s84…s93.js` y se pegan juntas con `python3 build/armar_60.py` (reemplaza el bloque, no lo duplica). Cada reporte tiene su escena y su color (`KROMA_ESCENAS` en s91). Sin logos de Estrella Roja hasta tener permiso.
- Aviso "Sin internet" (`stuMarcarRed`). Kilometraje: números como 17.973,40 (`fNum`).

## Cómo probar antes de entregar
- Revisar sintaxis de los `<script>` con `node --check`.
- Playwright con capturas a 400 px (teléfono) y 1440 px (computadora); cero errores en consola.
- La copia de vista previa (`art/`) lleva datos de ejemplo; la versión real no.

## Entrega
ZIP con `subir-a-github/` (index.html, sw.js, modulos/, package.json, capacitor.config.json,
.github/workflows/generar-apk.yml, CLAUDE.md), `firebase/reglas-firebase.json` y `GUIA.txt` paso a paso.

## Novedades 5.1 (para no romperlas)
- Reportes: un solo apartado (`modulos/reportes.html`, menú Reportes). Acceso Supervisión, Torre de Control, Jefatura y Desarrollo;
  subir archivos solo Desarrollo (`stuPuede("subirReportes")`). Kilometraje, Excesos, Eventos, Puntualidad, Diésel y Cambios programados
  funcionan; Archivos, Reportes del día, Periodo, Cómo se cruzan y Programado vs real aún con datos de ejemplo (marcados «Ejemplo»).
- Indicadores oculto (nav y menú); el código sigue (lo usa «Para el grupo de operadores»).
- Flota: pestañas Flota · Headcount · Entrega de turno (`flotaTab`); sub-pestañas Asignados / Operadores sin asignar / Unidades sin asignar /
  Unidades en taller (`flotaSub`). Asignación del día desde el rol (plantilla) → Monitor → Excel "datos" (`flAsignacionDelDia`).
  Errores: operador en el rol con estado fuera (`FL_FUERA`) va en rojo hasta arriba. Bajas: `store.bajasFecha`, visibles hasta fin de mes.
  Consulta no ve Flota. Edita solo Supervisión y Desarrollo (`estadoOp`, `estadoUnidad`, `headcount`, `turno`).
- Headcount: ligado al rol planeado (sin rol = sin novedad y sin corridas en `t.n`); estado nuevo «Suspensión».
- Entrega de turno dentro de Flota (`?en=flota`): solo Cambios y Seguimiento, sin días (usa `STU_PUENTE.diaIso`), copia del día pasado;
  ya no cambia estados de operadores (`marcarEstado` desactivado) ni muestra préstamos (viven en Headcount).
- Activas: colores de ruta (`stuColorRuta`, `RC_REGLAS`, config en `config/rutaColores`, Menú › Ajustes › Colores de rutas).
  Celular: tarjeta de siempre con color hasta la hora, sin estrella de puntualidad. Computadora: hoja tipo Excel (`htmlFilaXl`):
  Origen, Destino, Unidad, Clave, Nombre, Hora, Positivo, Salida real, Incidencias (ícono), Analista; flechas/Tab/Enter, "." o "+" + Enter marca;
  anchos de columna arrastrables (`stu_xl_anchos`). Filtros: Todas · Entradas · Salidas · Entrada CU2 · Salida CU2.
- Palomita oculta a los 5 min (`OCULTAR_FORMADO_MIN`). Sin botón rojo flotante de cambio.
- Cambios por confirmar: Avisar · Sin aviso · Deshacer por cambio; solo se avisa lo hecho hoy; `stuAvisoVigente` (2 h) filtra avisos viejos.
- Catálogo de rutas = Hoja2 oficial; clave desconocida sale «Ruta ####» con aviso (sin «Acajete»).

## Material de apoyo (noviembre 2026)
- Presentaciones (Slides): «Cómo funciona la app» y «Mejora y crecimiento»; fuente en `presentaciones/`.
- Videos: «Presentacion_STU_Android/Escritorio» (~5 min, tono gerencia + personal operativo, transiciones) y
  «Guia_STU_*_vertical» (~1,5 min, formato teléfono). Voz gratis con Piper `es_MX-claude-high` (huggingface.co;
  requiere acceso a internet en Capacidades). Scripts en `videos/`: `cap.js` captura pantallas reales de la vista previa,
  `guion2.py`/`guionv.py` texto y voz, `capas*.js` dibujan, `clips*.py` animan, `final*.py` unen con transiciones.
  Pronunciación: STU→«S T U», CU2→«C U dos», Headcount→«Jed caunt».
- Infografías (Design, 1080×1350): La app en una imagen, Un día de operación, Por qué mejora, Quién ve qué, Así se ve.
- Respaldo de necesidades y prompt para chat nuevo: documento «Respaldo · Rol Operativo STU» y `RESPALDO_LEEME.md`.

## Novedades 5.1.1 (para no romperlas)
- Reportes › Archivos ya es real (`modulos/reportes.html`, bloque «ARCHIVOS DEL DÍA»): se sueltan o eligen los archivos del día
  una vez; se reconocen por nombre o contenido (PL Plantilla, MO Monitor, VE Velocidad, EV Eventos, KM Kilometraje, PU Puntualidad,
  DI Diésel). VE/EV/MO → Excesos (iframe oculto, `handleFiles`, guarda en `stu_vel_raw`); KM/MO → Kilometraje al abrir su pestaña
  (`KM_PEND`, `kmPendientes`); MO → nube `operaciones_v6_base/monitor` (Flota); DI → `dieLeerArchivo`; PU y PL con un toque
  (abren Puntualidad o Crear día con el archivo). Los archivos se vuelven a crear dentro del módulo (`enModulo`) por el lector de Excel.
  Permiso: `subirReportes` (solo Desarrollo). Bitácora local `rep_archivos_log`.
- Flota y Headcount solo del rol del día (`stuConSoloRol`, `window._stuSoloRol`): no cuentan los estados de operador del Excel de flota
  (letras, bajas, turismo de la hoja). Sí cuentan estadosDia, estadosRango, bajas marcadas en la app (`bajasFecha`) y lo general
  marcado en la app (`estadosGenApp`). Asignación solo de Plantilla del día o Monitor (ya no del Excel «datos»).
- `bajasFecha`, `estadosGenApp` y `config` (colores de ruta) ahora se leen de la nube en `stuCamposExtra`.
- Versión: CACHE_NAME v23, módulos ?v=5.1.1.

## Novedades 5.1.2 (para no romperlas)
- Reportes solo con datos reales: se quitaron Periodo, Cómo se cruzan y Programado vs real (eran de ejemplo).
- `modulos/reportes.html` pone `window.STU_PUENTE = PAPP.STU_PUENTE`: así Excesos y Kilometraje, abiertos dentro de Reportes,
  le mandan sus resultados a la app (antes se perdían y «Reportes del día» no se llenaba).
- Al subir en Archivos: Excesos/Eventos y Kilometraje se calculan en módulos ocultos; Puntualidad se guarda sola
  (`punProcesarSilencio` en index.html); Diésel con `dieLeerArchivo`; la Plantilla sigue con un toque (Crear día).
- «Reportes del día» = `renderReportesInd(true)` de la app pintado dentro del módulo (estilos .rp-/.ind- copiados y
  acotados a `.rp-real`). Pestañas Puntualidad y Diésel muestran su parte de esa hoja.
- Tabla «Archivos subidos por día»: nube `operaciones_v6/reportesArchivos/{día}/{tipo}` (regla $otro) + `rep_archivos_log` local.
- Versión: CACHE_NAME v24, módulos ?v=5.1.2.

## Novedades 5.2 (para no romperlas)
Todo vive en una capa al final del `<script>` (bloque «5.2 · capa nueva encima…», funciones `s52*`) que envuelve
funciones viejas (`toggleStatus`, `getTripState`, `dibujarVista`, `renderMenu`, `renderFlota`, `flAsignacionDelDia`,
`stuPuede`, `avisarCambioRecibido`, `fraseMostrarAlIniciar`, `cdPonerCandado`, `guardarFlotaDedicadoNucleo`, `cmbPuedeCorregir`)
y CSS «===== 5.2 =====» al final del `<style>`. Ajustes de cada equipo en `localStorage` con prefijo `stu52_`.
- Palomita y positivo POR PERSONA: `state/{día}/trips/{id}/m52/{p|f}/{usuario} = hora`. Se siguen escribiendo `status`, `posTs`,
  `formTs`, `formadoAt` (compatibles con versiones viejas). Escritura por rutas (nunca el objeto completo). Contador `.s52-n`
  cuando hay 2 o más; el toque solo quita la marca propia (`s52EsMia`; marcas viejas cuentan como de `formPor`/`posPor`).
- Ocultas por usuario y equipo (`stu52_ocultas`, 1 = oculta, 0 = forzar visible): `stuOcultaLocal`. «Regresar» ya no quita la palomita.
  Ajuste «ojo arriba» (`ojoArriba`, por defecto en computadora): barra `.s52-ocu-barra` y oculta la pestaña Ocultas.
- Volver al mismo lugar (`stu52_lugar`, `volverMin` = 10 min); si pasó más, `irAhora()`. Frase 1 vez al día. Avisos que llegan juntos
  (2,5 s) suenan una vez: «N cambios nuevos». Guía de primer uso (`s52Guia`, `stu52_guiaVista`). Letra grande (`s52-letra`).
  Próximas salidas (`proximas`) APAGADO por defecto (Germán pidió quitarlas). X del buscador siempre visible. «Aplicar» fijo abajo.
- Computadora: cualquier tecla en Positivo/Salida real marca y baja; Ctrl+Shift+↓ / Ctrl+↓ última fila, Ctrl+↑ primera
  (listener en captura). Barra de horas con lupa `#s52Horas`.
- Menú en bloques Operar el día · Revisar · Configurar + Ajustes (reordena el DOM de `renderMenu`). Ajustes › Este equipo, Reportar falla
  (`operaciones_v6/reportesFalla/{id}`), y para Desarrollo: Permisos y Fallas reportadas.
- Permisos por puesto: `operaciones_v6/config/permisos52/{puesto}/{sección} = "VED"`. Mientras no se guarden, `stuPuede` sigue igual.
  Desarrollo siempre todo. Las reglas de Firebase NO se cambiaron (siguen por área): pendiente endurecer `config/permisos52` a solo Desarrollo.
- Flota manual: `operaciones_v6/config/flotaManual/{unidad} = operador` («VACIO» = sin operador). Se activa con «Fijar Flota con lo de hoy»;
  después el rol ya no cambia Flota y salen «Diferencias con el rol» (Dejar Flota / Usar la del rol). Editar en Flota también actualiza la manual.
- Copia del día (corte): `operaciones_v6_expediente/{aaaa-mm-dd}/corte = {json, ts, por, final}` cada 20 min y al poner candado
  (solo Supervisión, Torre, Jefatura, Desarrollo). Día pasado en Flota = se pinta con la copia, solo lectura.
- Faltas del Excel viejo ya no cuentan en ninguna pantalla (`window._stuSoloRol = true` global).
- Emparejar nombres del rol con la plantilla por clave o sin acentos (`s52NombreDB`): arregla «sin rol»/«sin asignar» por nombre distinto.
- Flota: pestaña General (`flotaSub = "todos"`), tres números grandes y botón al calendario (`s52AbrirCalendario`).
- Entrega de turno dentro de Flota: ya no jala los cambios de la app (`datos.cambios = []`), sin botón «Traer de la app»;
  botón fijo «Traer pendientes de ayer» (`s52BotonAyer`, marca `copiadoDe52`).
- Historial: Editar/Corregir en cualquier día sin candado (`s52BotonesHist`); pueden quien lo hizo, Supervisión y Desarrollo.
- Agenda: permisos arrastrables en Cronograma y Calendario (computadora), atributos `data-k52`/`data-rid52`.
- Versión de prueba: `prueba.html` + `modulos-prueba/` (misma base real, cinta amarilla «PRUEBA 5.2»).
- Pendiente: editar datos propios de un día; calendario de archivos de Reportes (OneDrive); App de operadores alimentada de esta base.

## Novedades 5.3 (para no romperlas) · capa `s53*` después de la 5.2
- Rapidez: `dibujarVista` ya no hace `list.innerHTML = html`; usa `s53PintarLista(html)`, que compara cada sección de hora y cada
  tarjeta (`_s53src` = HTML con que se creó) y solo reemplaza lo que cambió. Así no se pierden toques ni brinca la lista.
  `stuTapReciente` baja a 300 ms. `programarActualizacionFallas` (auditoría del rol) máximo cada 5 s.
- Encabezado de Activas fijo: el estilo GER (5.0) le había puesto `position: relative` a `header#appHead`; la capa 5.3 lo regresa a sticky.
  `--s53-hh` = alto del encabezado (las franjas quedan debajo).
- Seguimiento de operadores ya NO se mezcla: `stuSeguimientoDice` devuelve "" y `auditarRol` quita las fallas que comparan contra
  el Excel (clave_inexistente, rol_vs_datos, unidad_faltante_en_rol, op_fuera_datos, distinta_datos, datos_nombre_repetido,
  datos_unidad_repetida). Manda el rol y lo marcado en la app.
- Vueltas redondas: NO se tocaron (Germán: «CU → Camino Real» + «Tlaxcalancingo → CU» sí son redondas; lo demás igual).
- Días: `abrirMenuDias` nuevo (fecha, nombre, corridas, candado; ✎ cambiar nombre `s53RenombrarDia`, 🗑 borrar `s53BorrarDia`
  con doble toque; con candado solo Jefatura y Desarrollo). También en Menú › Ajustes › Días del rol.
- Revisión del rol en computadora: apartado en la página (`#s53Rev`, `s53MostrarRevision`), no ventana; se actualiza solo;
  botón «Poner» en cada sugerencia (`s53Poner` abre el cambio ya lleno; se elige motivo y se confirma). En celular sigue igual.
- Reportes › «Rol en imagen» (pestaña `img` en `modulos/reportes.html`): imagen por ruta (HR · BUS · CLAVE) o por operador
  (HR · RUTA · BUS), sin km, naranja = con cambio, rosa = vuelta extra. Funciones en la app: `s53Grupos`, `s53DibujarImagen`,
  `s53DescargarImagenes`.
- Datos que no se pierden (`s54*`): `savePatch` apunta cada cambio en `localStorage` `stu54_cola` ANTES de subirlo y lo borra
  cuando la nube confirma (`s54Apuntar`/`s54Enviar`). Si falla, reintenta SOLO ese cambio 3 veces (ya no llama a `saveStore`).
  Lo que quedó de una sesión anterior sale en un aviso «Subir ahora / Descartar» (`s54RevisarColaVieja`). «Actualizar» espera
  a que la cola esté vacía. Respaldo automático diario de `store` en `operaciones_v6_expediente/{día}/respaldo` (+ `respaldoHecho`),
  últimos 7 días; Menú › Ajustes › Respaldos (Jefatura y Desarrollo) para descargarlos.
- REGLA FIJA: nunca cambiar las llaves `stu_buap_cache_v7` ni `stu54_cola`, ni borrar datos de la nube al cambiar de versión.

## Logo nuevo y tarjeta de Activas (5.3, noviembre 2026)
- Logo B3: logo oficial `logo-er.png` grande + «STU» chico + olas azul #1D3F94 y verde #22A04B. `logo-app.svg` (entrada y menú),
  `favicon-stu.svg` (pestaña: solo «STU» con olas), `icon-192/512`, `icon-maskable-512`, `apple-touch-icon`, `favicon-48`,
  `manifest.json` (theme_color #1D3F94) y carpeta `android-res` (íconos y arranque de la APK). Generador: `gen_iconos.py`.
  No dibujar la estrella ni letras BUAP a mano: siempre el archivo oficial (pedir uno en alta resolución).
- Computadora: barra lateral azul con placa blanca del logo ER y olas al pie (capa `s55` en CSS).
- Activas en celular: hora más chica, avisos (empalme, falta, permiso) en su propio renglón, empalme con orilla roja,
  botón «Ahora» en el encabezado (`s55Ahora`), un solo botón «+» con Vuelta extra y Pendiente (`s55Fab`).
- Menú › Ajustes › Este equipo › Tamaño en Activas: horas, rutas y nombres de 80 % a 150 % (`stu52_tam_h/r/n`, `s55AplicarTam`).

## Novedades 5.4 (para no romperlas) · capa s56 (s56.js, s56.css, s56_rep.py, s56_mod.py)
- Motivos en dos pasos (grupo › motivo): Operador, Unidad, Rol, Tráfico y vía, Operación, No cuenta (`S56_GRUPOS`).
  «Cubrir» pregunta qué cubre y se guarda «Cubrir · causa». «Corrección de captura» no suma. Nota opcional = «Motivo: nota».
- Cambio sobre cambio: si el viaje ya tuvo un cambio hoy, pregunta Regresar (deshacer = preventivo) / Corregir / Nuevo.
- Menú › Reporte de cambios (`s56AbrirReporte`): causas reales, antes de operar / en operación (por la hora del cambio vs el día),
  junta renglones repetidos (mismos operadores y unidad < 20 min) y los «Cubrir» con su causa; preventivos aparte; copia para WhatsApp.
- Estrella Roja: viaje sin operador = Estrella Roja (antes «Pendiente»; en la nube se sigue guardando «Pendiente»).
  Al asignar sale hasta arriba; los operadores no activos se pueden elegir con doble toque.
- Buscador sin acentos y con avisos (taller, permiso, empalme, nota, «estrella roja»).
- Hoja de computadora: tocar = solo seleccionar; escribir = marcar; Borrar/Supr = quitar tu marca. Títulos fijos (`#s56Cab`). Analista = nombre.
- Headcount cuenta viajes dados por cambio (ya no salen «sin rol»). Flota sin avisos de taller (`S56_FLOTA_SIN_TALLER`).
- Flota: pestañas Rutas (colores de Activas, link del mapa de la hoja RUTAS: abrir/copiar/compartir), Unidades (unidad y placas)
  y Taller (tabla tipo Excel que se ordena por columna). La hoja RUTAS ahora guarda `link` y `m` (entrada/salida) en tiemposRutas.
- Rol por bloques: título repetido más abajo = salida (CU → lugar), p. ej. «CAMINO REAL/ CU» dos veces.
- Botón fijo «Calendario» (computadora) y dentro del «+» (celular).
- Entrega de turno (en Flota): barra ‹ día › con días pasados (solo lectura), turno con un toque, «Entregar turno» y «⋯».
  Se guarda en la nube al momento como borrador: `operaciones_v6_turnos/{id}` con `borradorTs` (no avisa a nadie).
- Versión: CACHE_NAME v27, módulos ?v=5.4, package 5.4.0.

## Novedades 5.5 (para no romperlas) · Operadores · capa s57 (al final de index.html)
- Todo lo de operadores vive en Firebase › `operadores_app` (nodo aparte; `operaciones_v6` no cambia). Reglas nuevas
  en `firebase/reglas-firebase.json` (bloque `operadores_app`; lo demás igual). El operador solo lee y escribe lo suyo.
- App de operadores: carpeta `operadores/` (index.html, sw.js propio con prefijo `erop-`, manifest.json). Fondo negro.
  Entra con clave + PIN de 4 números: correo interno `op{clave}@<authDomain>` (o `op{clave}v{n}` tras PIN nuevo),
  contraseña `Stu-{PIN}-{clave}` (Firebase pide 6+). Mapa público `operadores_app/login/{clave} = {e}`.
  Cuentas en `operadores_app/cuentas/{uid} = {clave, nombre, activo, debeCambiar, ultimo, version}`.
  Usa una app de Firebase con nombre «operadores» (no cierra la sesión de Rol Operativo en el mismo equipo).
  Sin señal: cola local `erop_cola`; datos guardados en `erop_d_{clave}`.
- Nodos: rol/{clave}/{día} (lo manda Rol Operativo), rep/{clave}/{día} (reportes), segdia/{día}/{clave} (conteos para
  seguimiento), lleg/{día}/{clave}/{viaje} (YA LLEGUÉ, `sal` = YA SALÍ, `rev` = revisión), emerg, avisos (tipo trafico|voz),
  config (puntos, limiteGeneral, pausaGpsMin, firmasSupervisores, metaKml, tolerancia, telefonos, limites, kmRutas,
  paradas, bono, checklist, lavado), rutas (mapas de la hoja RUTAS), diesel, vx, chk, taller, perm (firmas/{uid}),
  entregas (conf = firma con PIN de quien recibe), lavado/{día}/{hora} = clave, seg/{clave} (acciones de disciplina).
- Rol Operativo: Menú › sección «Operadores» (se agrega después del reacomodo de la 5.2, antes de Ajustes) → `opAbrir(tab)`
  abre `modulos/operadores.html` (pestaña en sessionStorage `stu_op_tab`). Puente `STU_PUENTE.op` y `STU_PUENTE.guardarExcesosOps`.
- Positivo desde la app: si el operador está dentro del radio del punto (config/puntos/{lugar}) o Supervisión lo acepta,
  la capa escribe `state/{día}/trips/{id}/m52/p/app_{clave}` (+ status/posTs/posPor si no había). YA SALÍ → `m52/f/app_{clave}`.
- Rol a operadores: hoy y mañana, solo lo que cambió (hash en `stu57_rolHash`), cada minuto, desde equipos que no son Consulta.
- Emergencia: franja roja fija `#s57Emerg` + alarma; se quita al marcarla atendida.
- Reportes: `modulos/excesos.html` llama `guardarExcesosOps(día, excesos, eventos)` (guarda `stu57_exc_{día}`) y se manda solo;
  la puntualidad se manda al guardar el día (`punGuardarDia` envuelta). Operadores › Mandar reportes para reenviar.
- APK de operadores: `.github/workflows/generar-apk-operadores.yml` (paquete mx.estrellaroja.operadores, misma llave de firma).
- Versión: CACHE_NAME v28, módulos ?v=5.5, package 5.5.0. sw.js principal ya no responde index.html para /operadores/.

## Novedades 5.6 (para no romperlas) · Reportes por periodo y por unidad · App de operadores 1.1
- Reportes a operadores POR UNIDAD: `s57QuienTraia(día, unidad, hora)` busca en el rol quién traía la unidad a esa hora;
  si ese día ya no está en el rol, se usa la clave/nombre del reporte. Aplica a excesos, eventos, puntualidad y diésel.
- Detalle de excesos/eventos GLOBAL: el módulo Excesos llama `guardarExcesosOps` → `operadores_app/repdia/{día}` (una copia
  para todos; subir otra vez el archivo del día la reemplaza) + `operadores_app/rutasLim` (calle → límite, para la app).
- Diésel de la bomba a cada operador: `dieLeerArchivo` envuelta; usa `operaciones_v6_expediente_idx/{día}/diesel/cg`
  ([unidad, litros, km, hora]). Puntualidad: `operaciones_v6_expediente/{día}/puntualidad/json`.
- `operadores_app/rep/{clave}/{día}` = { exc, cond, pun, dsl, ts } (lo que ve el operador).
- Rutas para la app: `operadores_app/rutas` sale de Tiempos de ruta (hoja RUTAS del «STU Germán»): n, t (Entrada/Salida),
  kl, kv, kt, tr, ts, link.
- Módulo nuevo `modulos/reportes-periodo.html` (STU_MODULOS.reportesPeriodo): calendario por rango, Día/Semana/Mes,
  Excesos, Eventos, Puntualidad, Diésel, «Archivos usados» (operaciones_v6/reportesArchivos) y Excel con `ensureXLSXLoaded`
  + `stuDescargarBlob` (por STU_PUENTE.op.xlsx / .descargar).
- Directorio: `operadores_app/config/directorio` = [{ n, g, t, nota, wa, op }]; solo Desarrollo lo edita (Operadores › Directorio).
- Bono: `config.bonoReglas` = { punt, exc }; el operador lo ve calculado con sus reportes del periodo.
- Calendario por rango compartido (código igual en reportes-periodo.html y operadores/index.html): `campoRango`, `abrirRango`,
  `clicRango`, `window.alAplicarRango`, `window.CAL_CHICO`.
- App de operadores 1.1: filtro de velocidad nuevo (`nuevoFiltro`, ver comentario en el código), fondo configurable
  (`erop_fondo`: negro/gris/marino/blanco; blanco gasta más batería), íconos blancos, Directorio (con el botón de emergencia;
  ya no está en Hoy), Mis reportes/Diésel/Bono con calendario; reportes por rango se bajan una vez (máx. 70 días guardados).
- Reglas nuevas: `operadores_app/repdia` (lee personal, escribe no-Consulta) y `operadores_app/rutasLim` (leen operadores y personal).
- Versión: CACHE_NAME v29, módulos ?v=5.6, package 5.6.0; service worker de operadores `erop-v2`.

## Novedades 5.7 (para no romperlas) · Reportes nuevos
- Todo en `capa_s58.js` (copiado dentro de index.html en su propio `<script>`, después de la capa s57) y en `modulos/reportes.html` (reescrito).
- Periodo GLOBAL: Reportes tiene un solo calendario por rango (`S.rangos.r`, guardado en `localStorage.stu58_rango`); cambiarlo
  cambia Cambios programados, Puntualidad, Kilometraje, Excesos, Eventos, Diésel y Operadores. Día/Semana/Mes agrupa las gráficas.
- Archivos (solo Desarrollo sube): se parte cada archivo por día (columna de fecha) y se guarda comprimido (gzip + base64) en
  `operaciones_v7_rep_dat/{tipo}/{día}/{ts}`; índice `operaciones_v7_rep_idx/{tipo}/{día}` = { uso: ts, vs: { ts: { n, por, ts, filas, kb } } }.
  Tipos: PU, VW/VS (excesos Webfleet/Samsara), EW/ES (eventos), KW/KS (km), DI, MO (Monitor). Reglas: versiones y datos
  NO se pueden cambiar ni borrar (`!data.exists()`); solo `uso` cambia (Volver a usar esta). Copia local en IndexedDB `stu58_rep`.
- Puntualidad de varios días: `R58.pun.guardarHoja` parte por «Fecha inicial» y usa `punGuardarDia` de siempre (versión anterior
  en operaciones_v6_expediente_vers). Motivo/comentario: `R58.pun.nota` → `puntualidadNotas` (Torre, Supervisión, Despacho,
  Jefatura y Desarrollo; regla nueva) y recalcula `expediente_idx/{día}/puntualidad`.
- Incidencias de Activas por periodo: `R58.incidencias(a, b)` (state/{día}/trips/{id}/torre); se cruzan con Puntualidad
  (unidad + hora ±15 min) y salen en Kilometraje (columna de comentarios y «Comentarios del día»).
- Cambios programados por periodo: `R58.cambios(a, b)` (getGlobalHistory, por `h.day`).
- Kilometraje por periodo: `kilometraje.html?integrado=1&rango=1` + `window.kmRango(cfg)`: calcula día por día (su GPS y su
  Monitor o el Horario) y suma; detalle por día al tocar una unidad; solo consulta (sin comentarios ni No pos editables).
  Al subir, `publicar: true` manda sinPosicion/resumen y guarda el histórico de cada día (`kmMandarDia`).
- Excesos/Eventos por periodo: `excesos.html?integrado=1&rango=1&vista=resumen|conduccion` + `window.excRango(cfg)`;
  sin encabezado, aviso, pestañas, filtros ni lista de archivos. `E58_NOPUB` evita volver a mandar al solo ver.
- Hojas tipo Excel: `modulos/hoja.js` (Kilometraje y Excesos) y `hoja()` en reportes.html (ordenar, ancho/alto arrastrable,
  celda marcada, flechas/Tab/Enter/F2/Esc). Operadores: corrige Supervisión/Jefatura/Desarrollo, queda `corr/{campo}` con el dato anterior.
- Respaldo del mes: ZIP armado en el navegador (deflate-raw) con carpeta por día y CSV por reporte + «00 Resumen del mes.csv».
- Menú: «Reportes por periodo» ya no está en Operadores (STU_MODULOS.reportesPeriodo abre reportes.html). Despacho entra a
  Reportes (`stuPuede("r58ver")`). Botón Aplicar del calendario azul (sin verde) en todas las copias.
- Versión: CACHE_NAME v30, módulos ?v=5.7, package 5.7.0; service worker de operadores `erop-v3`.

## 5.7.2 · Blindaje de la nube (capa_s59.js, inline al final de index.html)
- Punto medio: el rol ya no se carga ni se guarda en stu_buap_cache_v7 (saveLocalCacheDebounced vacío; la llave se borra al llegar la nube). Lo pendiente sigue en stu54_cola. PUN_CACHE_DIAS = 3.
- saveStore envuelto: no corre sin la primera foto de la nube (S59.lista) y se bloquea si este equipo tiene menos historial, permisos (estadosRango), estadosDia o state que la nube. Excepción: subir datos con «borrar cambios» (window._s59BorraEstDia).
- Foto previa antes de saveStore: operaciones_v6_previos/{ts} (1 cada 30 min, 90 días). Bitácora: operaciones_v6_previos_bitacora.
- Respaldos: diario 30 días (expediente/{día}/respaldo) + mensual operaciones_v6_respaldo_mes/{AAAA-MM} (12 meses). Restaurar (Desarrollo) agrega solo lo que falta con db.update por rutas.
- Subir rol ya no borra los otros días ni las marcas de un día que ya tenía.
- Menú › Ajustes › «Revisar mi información» (todos). Reportes: botón ✕ Cancelar en cada «Cargando».
- Reglas: /home/claude/gen_reglas59.py.

## 5.8 · Menú nuevo, Bloque B y Bloque D
- capa_s60.js (inline al final de index.html): menú armado por puesto según el Organizador (S60_MENU: ve / edita / destacado). Colores por puesto (S60_COL, --s60-puesto). Permisos de fondo alineados (S57_PUEDE, stuPuede('folios') + Despacho). «Estados del personal» pasa a Flota. Descargas como pestaña en Reportes. Reloj con segundos (updateClock).
- Rutas por tramo: s57GuardarExcesosOps también escribe operadores_app/rutasLimG/{lat*1000}_{lon*1000} = {v,c,r,d}.
- Reportes (build/app58.js): si un día ya tenía archivo se pregunta (preguntarChoque; guardarDia(..., usar)). Reanudar: días con el mismo archivo y filas se saltan. ✕ Cancelar (S.cancelar). Matriz: archivos anteriores (reportesArchivos + expediente_idx) y fila «¿Ya les llegó a los operadores?» (segdia) con botón Mandar (A.s57MandarReportes por día; _sinOps si nadie).
- s57MandarReportes manda km por unidad (expediente_idx/{día}/km/pu del módulo Kilometraje) repartido por vueltas. Tope de excesos 8000.
- App de operadores: texto blanco, velocímetro sin promedio (≈1 s), límite por tramo (rutasLimG), pantalla roja al pasar, pantalla completa (doble toque muestra menús), Mis excesos (operadores_app/velex/{clave}), buscador arriba en Mapas, Registrar con botones grandes, «Mis rutas: km y rendimiento», aviso para activar notificaciones, Enterado → operadores_app/leido/{aviso}/{clave}; Rol › Operadores › Avisos muestra cuántos leyeron. Mis reportes 45 días (+ km).
- Reglas: /home/claude/gen_reglas60.py (velex, leido, rutasLimG).

## 5.9 · Tanda A (rapidez, batería, sin internet, envío automático)
- capa_s61.js (inline al final): procesarDatosDeNube no recalcula si la pestaña está oculta (lo hace al volver). Firebase ya manda solo deltas; el costo era CPU/batería.
- Copia de solo lectura de hoy y mañana en localStorage «stu61_lectura» (≤1.5 MB); se muestra si la nube no responde en 2.5 s, con franja «Sin internet». No se sube nunca; lo marcado va a stu54_cola.
- Revisar mi información › ⚡ Velocidad: peso de cada sección de la nube, tiempo de apertura y de cada actualización.
- Reportes: al subir archivos se manda solo a operadores (A.s57MandarReportes por día). Sin internet no deja subir.

## 5.10 · Tanda B1 (capa_s62.js)
- pdPuedeEditarPermiso: solo Desarrollo/Jefatura/Supervisión. «+» con Aviso de tráfico y Audio para todos (s57Puede). Agenda en pantalla completa (#sheet.s62-full). Anotar muestra quién anota + emoji (localStorage stu62_emoji, aún no se guarda en el pendiente). Reportes › Operadores color verde azulado.
- modulos/operadores.html: Audio para todos con 5 s para cancelar (sin confirm()).

## 5.11 · capa_s63.js
- Pendientes: el emoji de quien anota (stu62_emoji) se guarda en p.emo y al inicio del texto; Pendientes abre en «Todos»; aviso discreto (toast + globo) a todos por cada pendiente nuevo de otro equipo; botón «📝 Pendientes y agenda» en Flota.

## 5.12 · Tanda C (app de operadores)
- Registrar sin Checklist ni Entregar unidad (las pantallas siguen existiendo, solo no aparecen); botones más grandes. Taller con emojis por categoría.
- Lavado: cambiar/quitar tu reserva, «✅ Ya quedó limpia» (operadores_app/lavOk/{día}/{HHMM}), «Ayudaré al lavador» = 30 min (claves HH30); sin ayudar se apartan las dos medias horas.
- Pedir permiso: aviso de que no es obligatorio y se pide con anticipación. «Mis rutas» en tarjetas con km con pasaje, vacío, tiempo y meta.
- Reglas: /home/claude/gen_reglas61.py (lavOk).

## 5.13 · Tanda B2 (capa_s64.js)
- Hacer un cambio › «🚫 Cancelar ruta» (3 s): state/{día}/trips/{id}/cancelada = {por, ts}; en la tarjeta la ruta dice «CANCELADA» (la unidad/operador no cambian). Mismo botón quita la cancelación.
- Flota › Rutas: ✏️ editar y ＋ agregar (Desarrollo) en tiemposRutas/{O|D}; ⬇ Descargar CSV.
- Taller: la hoja Taller ya no pone unidades «en taller» (se revierten los «Taller» nuevos de la subida e isUnidadEnTallerOInhabil ignora tallerDB). ✏️ Editar taller (DE/JE/SU) → tallerEdit/{u} encima de la hoja.
- Turismo: stuPlantilla ya excluye esTurismo (la fila con TURISMO en Nomenclatura, col. M de DATOS OP) → Headcount no los cuenta.

## 5.14 · capa_s65.js + audio
- Audio para todos (modulos/operadores.html): mantener presionado #vRec graba (MediaRecorder opus, ≤30 s, ≤600 KB); el audio va aparte en operadores_app/avisosAu/{id} y el aviso lleva au:1. App de operadores: oirAudio() lo baja solo al escucharlo (si falla, lee el texto). Iframe de módulos con allow="microphone". Reglas: gen_reglas62.py (avisosAu).
- Flota › Entrega de turno: bloque con pendientes abiertos (de todos) y quién no está hoy (estadosRango), con botones a Pendientes y Calendario.

## 5.15 · capa_s66.js
- Flota › Unidades en tarjetas: número, placas, estado con color (🟢 Operando / 🔧 motivo) y corridas de hoy con quién. Solo cambia cómo se ve.

## 5.16 · capa_s67.js
- Permisos por cuenta: Ajustes › Permisos › «👤 Por cuenta» (Desarrollo). config/permCuenta/{uid} = {seccion: "-"|"V"|"VE"} gana sobre el puesto en s52Tiene (solo para la propia cuenta).

## 5.17 · App de operadores: calendario BUAP
- Mi rol › Calendario: meses con ‹ ›, días inhábiles (🎓) y vacaciones (🏖️) BUAP 2026 y 2027 (const BUAP en operadores/index.html; fuente: Milenio y N+), lista del mes.
- «Editar Extras»: descartado por Germán. «Eliminar botón Flota de abajo»: pendiente de confirmar (quitarlo esconde toda la pantalla Flota).

## 5.18 · Reportes en un solo lugar
- build/app58.js: grupos nuevos en Reportes. «CAMBIOS Y GRUPO» (MH Historial → verCambios; MR Reporte de cambios → s56AbrirReporte, solo DE; MG Para el grupo → mnParaElGrupo, solo DE): cierran Reportes y abren la pantalla de la app. «OPERADORES» (turquesa #0F9488; OA/OE/OV) = marco con modulos/operadores.html?tab=asistencia|emergencias|avisos&solo=1, en vivo (no depende del periodo).
- modulos/operadores.html: ?tab= y solo=1 (oculta su barra de pestañas). PA sube un nivel si el padre no tiene firebase (cuando está dentro de Reportes).
- sw.js v41, STU_VERSION 5.18, módulos ?v=5.18.

## 5.19 · Samsara, «Lo registró» y reloj
- build/app58.js isoDe: acepta «ma. 03/11/26» (día de semana + año de 2 cifras, formato de Samsara) y partirPorDia reescribe esa celda como «03/11/2026» para los módulos. Probado con los 3 archivos reales de noviembre (KM 24 días, VE 22, EV 22).
- capa_s68.js: stuSinClave() tapa números de 5+ cifras en «por» (un equipo viejo registrado con área «german» y nombre = su contraseña). Envuelve stuQuienSoy, R58.cambios y limpia `por` en todo el store al leer (máx. 1 vez por minuto). Reportes usa sinClave() en «Lo registró», comentarios, incidencias y versiones.
- Reloj: el updateClock viejo (setInterval con la función original) escribía HH:MM y el nuevo HH:MM:SS → parpadeo. Ahora los dos escriben HH:MM:SS y #liveClock tiene ancho fijo.
- sw.js v42, STU_VERSION 5.19.

## 5.20 · Pendientes del Organizador (capa_s69.js + módulos)
- Avisos › Cambios: sección «✎ Cambios de este día ya enterados» (details) con Corregir/Deshacer; antes, al dar Enterado ya no había forma de corregir. Extras: botón «✎ Cambiar» en cada tarjeta.
- Mi emoji: Menú › Ajustes › «Mi emoji» (S60_FALTAN admite 3er elemento = función que da el ícono). Se guarda en config/emojis/{uid}; s62Emoji lo lee primero.
- Calendario: sección de permisos «calpermisos» en S52 (SU/JE editan, DP/TO ven); pdPuedeEditarPermiso = s52Tiene("calpermisos","E") → se puede dar por cuenta (s67).
- modulos/operadores.html: enlazarPermisos() — permisos APROBADOS de la app → estadosRango/{nombre de operadoresDB}/app_{id}; cancelado/rechazado → anulado. Corre cuando alguien abre Permisos.
- Audio para todos: clic para empezar / clic para terminar (compu) además de mantener presionado; mensajes claros si no hay micrófono.
- Kilometraje: config/kmProv {u, p: W|S|X, desde}; kilometraje.html kmOverride() (KM_D = día que se calcula); botón «⚙️ Unidades por GPS» en Reportes › Kilometraje.
- Diésel: lugar 🥇🥈🥉, km/l en semáforo, vs promedio, $ por km, «Así va el diésel» (mejor/peor unidad y día), gráficas de rendimiento por periodo y por día de la semana, importe por periodo.
- App operadores: Hoy con saludo/emojis y 6 accesos; Mapas con «🗺️ Paradas» (link de siempre) y «🧭 Navegar» (Google Maps dir: inicio como parada, final como destino); Mis reportes con «📍 Ver dónde fue» (mapa embebido solo al tocar). operadores/sw.js v8.
- build/pegar_capa.py pega/reemplaza una capa al final de index.html.

## 5.21 · Velocidad (capa_s70.js, capa_s71.js)
- Medido con datos del tamaño real (≈1 MB, 7 días × 300 corridas, 569 cambios) y CPU ×4: cada actualización bajó de ~400–730 ms a ~100–220 ms; abrir ~1.45 s → ~0.8 s.
- s70: normTextKey con memoria; s70IndiceMeta (índice de operadoresMeta por nombre normalizado, sustituye el recorrido del paso 3 de getOpMetaCompleto); getOpMetaCompleto reusa resultados dentro de un mismo render (S70.gen). auditarRol resuelve cada corrida una vez (asgDe). s53PintarLista no toca el DOM si el HTML es idéntico.
- s71: escucha por partes. Primera carga = db.once("value") completo (igual que antes); después child_added/changed/removed en la raíz y un nivel más abajo en S71_HONDO (state, days, globalHistory, estadosDia, estadosRango, operadoresMeta). Solo se hace val() de lo que cambió. s71ComoFirebase imita la conversión a arreglo de Firebase. Interruptor: localStorage stu_escucha_completa = "1" → escucha completa vieja (también si s71Escuchar truena).
- OJO: el store comparte objetos con S71.cache (antes cada cambio traía copia nueva). Lo local que el app agrega (defaults vacíos) se queda; es inofensivo.
- s68Limpiar ahora cada 10 min (antes 1 min). El s59 wrapper hacía un 2º val() completo en cada cambio; con partes ya es gratis.
- build/pegar_capa.py corregido: reemplaza SOLO la capa indicada (antes borraba las capas que venían después).
- test/fbmock.js ahora soporta child_added/changed/removed (copia vieja: fbmock_bak.js). Prueba /tmp/tpartes.py compara contra la nube tras 13 cambios de todo tipo.

## 5.22 · Modo editor (capa_s72.js)
- Solo Desarrollo. Botones flotantes abajo a la izquierda: «✏️ Modo editor» y «📋 Notas (n)». Prendido: resalta lo que señalas (morado), bloquea clics (y el presionar del mouse; en celular se puede deslizar) en la app y en TODAS las ventanitas (iframes de módulos, Reportes y las de adentro; s72Docs/s72Enganchar cada 1.5 s).
- Nota = {pantalla, elem (texto), ruta (selector nth-of-type), marcos (títulos de iframes), tipo cambiar|quitar|mover|nuevo|error, texto, por, ts, ver, estado, hechoEn} en operaciones_v6/config/notasDev/{id}. Lo que tiene nota pendiente se ve con borde naranja punteado.
- 📋 Notas: filtros, ✅ Marcar hecha (guarda la versión), Borrar, «Copiar para Claude» (texto agrupado por pantalla, con id y ruta) y Descargar .txt.
- No cubre la app de operadores (para esa sigue el Organizador con fotos).

## Orden del repositorio (después de 5.22)
- Las copias sueltas capa_s57.js … capa_s72.js ya NO van en el repositorio: la app nunca las cargaba (todas viven pegadas al final de index.html). Ahora están en build/capas/ (solo en este espacio de trabajo). build/pegar_capa.py las lee de ahí.
- En GitHub se borran con BORRAR.txt (robot «Borrar archivos viejos»).
- MAPA_DEL_CODIGO.md (qué es cada archivo, la regla de las capas, lista de capas) y AUTOR.md (autoría, fecha del primer archivo: 9 oct 2026).
- Regla que sigue: cada cambio futuro = capa nueva al final de index.html + su copia en build/capas/ + una fila en MAPA_DEL_CODIGO.md.

## 5.23 · Notas del modo editor (capa_s73.js + Reportes)
- Flota: S56_FLOTA_SIN_TALLER = false (la tabla de Flota ya muestra el estado puesto en la app); getMotivoUnidad y ftEstado ignoran la hoja Taller del Excel (regla 5.13). flAsignacionDelDia usa resolveTripAssignment (rol con cambios; gana la última corrida que ya empezó) y quita canceladas.
- Pendientes: se abren con todos los tipos (no se guarda el filtro); solo el autor edita/borra (pdAnotar/pdAnular; autos y viejos: DE/JE/SU); p.hasta (pendiente de varios días); cronograma PC: barra = nombre, nombres más visibles, vencidos en gris, columnas estirables (stu73_cols, la 6ª es el ancho del día), cruz de enfoque, pendientes se mueven/estiran (como permisos).
- Reportes (build/app58.js + css58): «Monitor (planeado / real)»; barra «Filtrar los reportes» (operador/unidad) que oculta renglones en todas las tablas, incluidas las de los marcos; estilo más compacto y a lo ancho. Módulos a pantalla completa en PC.

## 5.24 · Notas del editor (tarde 6/dic) (capa_s74.js + cambios puntuales)
- Bajas: puntualidad 0 ya NO es baja (index: guardar ficha esBaja = stOp==="Baja"; Flota isBaja = opMeta.esBaja; texto de problemas). s74 envuelve getOpMetaCompleto: esBaja solo si su estado es «Baja» o tiene bajasFecha (limpia marcas viejas).
- Flota: quita renglones «Apoyo Turismo» y agrega columna # (renderFlota post-proceso). stuEventoUnidad: gana el evento más reciente (ts) que no sea de un día futuro. Poner «Activa» en la ficha borra unassignedReasons/{u}.
- s73: sin las negritas extra del cronograma; barras de permisos con nombre corto (s73Corto: nombre + iniciales de apellidos). s74: botón «+ ver resueltos» en el título Status; vista en vivo del arrastre (s74-vivo, translateX / width) y agarradera visible en la orilla derecha. s65: en Pendientes abiertos va en negritas la unidad/operador y el texto normal.
- Reportes: filtro a nivel de datos en CP, DI, OP y PU (totales desde acumulados por operador/unidad; gráficas por día de PU no se filtran), aviso «Filtrado por…»; Kilometraje recibe el filtro en su buscador (#q); Excesos/Eventos: solo tablas. Pestañas con emoji, letra 600. «Rol en imagen» pasó al grupo Operadores. Ayuda «¿De dónde sale el km planeado?» en Archivos.

## 5.25 · Kilometraje: plan = Plantilla / Asignación; Monitor = lo real (capa_s75.js + modulos/kilometraje.html + app58)
- Regla de Germán: PLANEADO = Plantilla de órdenes de servicio de ese día, o lo contemplado en la semana (archivo «Asignación …», hojas «07 Dic Sem 50»). MONITOR de servicio = LO REAL (cancelan rutas, cambian unidades). GPS = km real.
- kilometraje.html: `planSource(D)` en automático: Plantilla del mismo día (archivo) → rol del día en la app (`STU_PUENTE.rolDelDia`, armado con «Crear día» desde la Plantilla) → Asignación semanal (lunes a viernes) → Horario → Monitor solo como último recurso (se avisa en la etiqueta). Selector `#planSrc`: auto / plantilla / asignacion / horario / monitor.
- Con plan que no es Monitor, `U.kq` = Monitor programado sin canceladas (`realBy`, ya con cambios de unidad) y la Diferencia es GPS vs. Monitor; sin Monitor de ESE día, contra el plan. Un Monitor de otra fecha ya no se usa (`monOk`).
- Asignación: `parseAsig` (bloques HR/BUS/CLAVE/Kms Lleno/Vac/Tot; título 1–2 filas arriba; columna «Origen» SD → San Diego). Se guarda compacta en localStorage `kmstu.saved.asig` y en la nube `operaciones_v6_base/asignacion/<inicio de semana>` + `asignacionIndice` (regla nueva en firebase/reglas-firebase.json; si no se publica, solo queda en el equipo). `prepPlan(D)` baja de la nube la semana que falte y el rol del día.
- Km de cada corrida (Plantilla, rol y Monitor): hoja Horario (ruta + hora) y, si no está, la Asignación (`kmFromAsig`: ruta+hora ±5 min → unidad+hora → km más común de la ruta).
- Reportes › Archivos: tipo nuevo AG (nombre con «asignaci»/«asiganci») → `kmGuardarAsig` en el marco oculto de kilometraje. Etiqueta MO = «Monitor (lo real)». Ayuda de Archivos corregida.

## 5.26 · Notas del editor (noche 6/dic) (capa_s76.js + cambios puntuales)
- Flota: `flAsignacionDelDia` (s76) encima los cambios del día (corridas cuya unidad u operador ya no es el del rol) aunque la Flota esté fijada (manual) o venga del Monitor. Gana la corrida cambiada más reciente que ya empezó. Un operador no queda en dos unidades.
- Headcount (index, renderHeadcount): la columna de ruta y «Sin rol» salen de lo que trae HOY cada operador con los cambios (`rolHoy`, sin canceladas); si le quitaron todo dice «Sin corridas hoy (se las cambiaron) · era …».
- Activas: `stuRutaSinDefinir(t)` → aviso «Ruta sin definir» (rojo, como el permiso) en la fila de escritorio y en la tarjeta del teléfono. No cuenta guardias ni apoyos.
- Pendientes: la barra «Mes ‹ Hoy › + Permiso o préstamo» queda fija (sticky) en `.pdp-cuerpo`.
- Escritorio: la barra lateral (#seg, 232 px) y la Campana (380/320 px) siempre visibles; módulos, Pendientes, ventanas (.overlay) e Indicadores se acomodan entre las dos (variables --s76i / --s76d). Tocar una sección cierra la ventana o Pendientes. Se quitó la regla de s73 que ponía los módulos a pantalla completa.
- Reportes: esquinas casi rectas (2 px) en Reportes y en los módulos dentro de Reportes. PU con filtro: gráfica por día (desde idx[d].o / idx[d].u), horas y rutas salen de esa unidad/operador. Cuadro de honor en PU (rutas, operadores y unidades más puntuales) y en Cambios (`cpHonor`: más cambiadas / unidades sin cambios). Excesos y Eventos: el filtro de Reportes se pasa a su buscador (#fQ, búsqueda por palabras) y todo se recalcula; cuadro de honor = operadores que manejaron (SMart) y no tuvieron excesos/eventos (`DATA.choferes`), y deshonor de manejo brusco (#condMal).

## 5.27 · Mapa del sistema (capa_s77.js) · un solo cambio (Kaizen)
- Idea del video «No necesitas más disciplina, necesitas mejores sistemas»: cada proceso responde qué entra, qué pasa, quién lo revisa (dueño), resultado esperado y cómo se mide (+ meta).
- Menú › Reportes › «Mapa del sistema» (S60_MENU + S60_FALTAN). 11 procesos en `S77_PROC` (borrador). Lo ve el personal; editan Desarrollo y Jefatura → nube `config/mapaSistema/<id>` (con por y ts).
- «Hoy» en vivo donde la app ya puede medir: rol creado, asistencia %, unidades en taller, pendientes vencidos, entregas sin confirmar, cambios del día. Botón Abrir lleva al lugar; «Copiar todo» deja una tabla para Excel o la presentación.

## 5.28 · Notas del editor (7/dic mañana) (capa_s78.js + app58 + css58)
- Campana › pestaña «Actualiz.» (solo escritorio; CAMPANA_PESTANAS[4], se agrega/quita de CAMPANA_VISIBLES según pc-view): bitácora del día que NO es cambio de unidad/operador. `stuActualizacion(tipo, txt)` escribe en nube `operaciones_v6_base/actualizaciones/<día>/<id>` {ts,tipo,txt,por,uid,emo} (regla nueva). Se anota solo: pendientes (nuevo/editado/hecho/anulado), estado de operador, estado de unidad, incidencias/comentarios de Torre (sgGuardar), y desde Reportes (`actz` → STU_PUENTE.actualizacion) archivos subidos, Asignación y cambio de versión. Buscador; «Borrar» solo lo propio (uid) = marca `borrado`, NO deshace la acción; Desarrollo ve los borrados tachados.
- Barra lateral (escritorio): Modo editor y Notas (#s72Caja) pasan dentro de la barra; luego «Calendario» (agAbrir) y «Sugerencias» (s78Sugerencia → operaciones_v6/sugerencias/<id>; Desarrollo ve «Recibidas»), arriba de Pendientes.
- Pendientes › cronograma: `.pdp-cuerpo:has(> .ntl)` sin scroll propio y `.ntl` llena el alto → el encabezado sticky ya no se va.
- Reportes: letra Inter (Google Fonts en reportes.html y en los módulos dentro de Reportes). `graf()` nueva en SVG: barras que crecen + (si es %) línea curva con área y meta punteada; textos en HTML encima. KPIs entran con animación. Al guardar en una hoja editable: `premio()` ilumina el renglón verde y sale 💚. Comentario de Puntualidad guarda y muestra el emoji del autor (P58.nota guarda `emo`).
- Gráfica por semana: la etiqueta ahora es el rango real recortado a los días elegidos (ej. «1/12–6/12»), no «Sem 30/11».

## 5.29 · Kilometraje con gráficas (sin capa: todo en modulos/kilometraje.html + app58)
- Bloque `vz*` antes de «HISTÓRICO». `VZ_ENC` = direcciones de encierro (hoy solo «9 Sur B»; agregar aquí las demás). `vzH(ms)` usa `ms%DAY` (igual que `hhmm`, en UTC). `vzDatos(U)` = viajes en orden (corridas + after + loose) con tipo e/l/v (encierro / con pasaje / en vacío).
- Unidad (`vzUnidad`, arriba del detalle; las tablas de siempre siguen abajo): «¿En qué momento se separa del plan?» (km acumulados plan vs GPS + punto del despunte y su viaje), «Línea del día», «Cada corrida» (dumbbell + `vzPorque`), «Recorrido paso a paso» (línea de metro, ▶ / Siguiente paso).
- Flota (`renderVizFlota`, sección nueva «Gráficas del día» `data-sec=graf`, abierta por defecto): frase «En pocas palabras», despunte de la flota y mapa de calor por hora (14 unidades con más diferencia; ±15 % = normal; recortado al horario de corridas, lo de fuera se dice aparte).
- Con Monitor cargado, la gráfica de la flota compara contra las corridas hechas (cuadra con el cuadro «Diferencia»); las unidades sin corridas en Monitor no suman plan, pero su GPS sí.
- app58: el radio 2px forzado no aplica a `.vz-card`/`.vz-dic`.

## 5.30 · Explorador de kilometraje + notas del editor (7/dic noche) (kilometraje.html + capa_s80.js + entrega-turno.html)
- OJO: dentro de Reportes, Kilometraje SIEMPRE corre en modo periodo (`kmRango`, `S.day.rango`, `porDiaObj`), aunque sea 1 día. Probar por ese camino (t80.py), no llamando `processDay` a mano. Por eso las gráficas de flota de la 5.29 salían vacías.
- `kx*` (reemplaza a `renderVizFlota` de la 5.29; las gráficas de la unidad `vzUnidad` siguen en su detalle): `kxBase()` arma una sola vez por `S.day` corridas (`compareRuns`, las del Monitor si hay) + viajes GPS + eventos (excluidos `U.ex`, switch `t.sw`, comentarios `S.notes` y `window.K58_INC` = incidencias de Activas). `kxFiltro` = Flota/Unidad/Ruta/Operador. `kxSerie`: 1 día → por hora (½ h) o acumulado; varios días → por día, por hora (suma) o acumulado. Lista de la derecha sincronizada con el mouse. Animación: solo se mueven los `path`, no se redibuja todo. Periodos de más de 3 días se dibujan con `setTimeout` (no congela).
- El encabezado de Kilometraje (KPIs) NO cambió.
- Entrega de turno: `s530Dia(d)` asegura listas `headcount/cambios/incidencias` y `rutas` (Firebase no guarda listas vacías → un día de la nube sin cambios hacía tronar «➕ Agregar cambio»). `D()` lo aplica siempre. El iframe de Flota ya no pide `?v=5.7`.
- Activas (capa s80): el texto de la incidencia (`torre.nota`) se ve junto al icono en la columna «Incidencias» (2 renglones máx., completo al pasar el mouse) y en la etiqueta 💬 del teléfono. Columna «Incidencias» por defecto `minmax(120px,1.5fr)`.

## 5.31 · Explorador de puntualidad + encierros (app58 + css58 + kilometraje.html)
- Reportes tiene un motor común `EXP` (expMontar/expSvg/expPaths/expHover): cada reporte da una config (modos, items, vistas y `armar(modo, sel, vista)` → series, meta, carriles con marcas por hora o celdas por día, lista, cuadros, frase, tip). `pintar()` llama `expMontar()` si hay `#expx`. Sirve para Cambios, Excesos, Eventos y Diésel después.
- Puntualidad (`expPU`): Flota/Unidad/Ruta/Operador con los totales de `idx[d]` (h, u, r, o). Por día = % a tiempo vs meta; por hora en Flota = % por hora (`idx.h`); por hora con una unidad/ruta/operador = vueltas tarde por hora (no hay totales por hora de cada uno). Carriles: tarde (rojo sin motivo, azul con motivo), sin registro, incidencia de Activas. Lo de antes de Puntualidad sigue igual debajo.
- Kilometraje: encierros = 9 Sur B, «Pedrera…» (solo si el lugar EMPIEZA así; las paradas «Blvd. Pedrera» no), Amozoc, CAPU Sur, Terminal STU, «encierro/pensión»; nunca «DOMICILIO…». Un viaje dentro de una corrida siempre es «con pasaje» (de la Terminal STU salen muchas rutas).

## 5.32 · Explorador en Cambios, Excesos, Eventos y Diésel (app58 + css58 + excesos.html)
- `expEventos(o)`: config común para reportes de «cosas que pasan» (items {d, h decimal, us, ruta, ops, cat, txt, sub, val}); por día (con línea del promedio del periodo) o por hora; un carril por categoría.
- Cambios (`expCP`): hora = cuándo se hizo el cambio (`hc`, si no la de la vuelta); categorías de motivo `expMotCat` (taller/falla, falta de operador, permiso, préstamo, otro, sin motivo).
- Excesos (`expVE`) y Eventos (`expEV`): el explorador va arriba del módulo excesos.html (`#expMod`), leyendo lo que ese módulo ya calculó con `window.E58_DATOS()`. `mostrarModulo` llama `expModulo(t)`.
- Diésel (`expDI`): Flota/Unidad; Rendimiento (km/l por día vs promedio de la flota; abajo = mal) o Litros (por día vs promedio). Carriles: cargas 10 % abajo del promedio y cargas sin medir.
- Solo un `#expx` a la vez (pintar limpia el otro).

## 5.33 · Notas del 8/dic (capa s81 + app58 + css58 + entrega-turno.html + kilometraje.html + excesos.html)
- FALLA GRAVE arreglada: al volver a Activas desde Menú/Flota/Indicadores no se pintaba la lista (el ahorro de s70 en `s53PintarLista` comparaba solo el HTML). s81 guarda el primer/último elemento pintado y si ya no están en `#list` fuerza a pintar.
- Rapidez: `#list .trip{content-visibility:auto}` → con 700 corridas Activas baja de ~250 ms a ~85 ms.
- Bitácora de cambios: botón «⤢ Ver en grande» (Esc cierra): la tabla ocupa la pantalla; en Flota el marco se estira a lo alto de la ventana.
- Reportes en computadora: al abrir Reportes se quita la barra de Cambios (`body.s81-sin-camp`, `--s76d:0`); botón «⇤ Ver cambios» en la barra de arriba del módulo. Al salir vuelve.
- Menú de Reportes: `menuCompacto()` convierte cada grupo en un botón que abre su lista (mismos botones data-tab, mismo orden). Muestra «Reportes · Eventos».
- Días de la semana (`DSEM`: todos/lv/sab/dom/fin, en sessionStorage `stu58_dsem`): `enRango` ya lo respeta; PU, CP filtran; Diésel mide el odómetro con todas las cargas y solo cuenta las de esos días; KM (`cfg.dsem` en kmRango) y Excesos/Eventos (`cfg.dsem` en excRango) filtran sus días. `llaveRango` incluye DSEM.

## 5.34 · Reporte nuevo «Diésel a fondo» (pestaña DF en Reportes; app58 + css58 + kilometraje.html)
- `datosDF()`: cargas del periodo + 8 semanas antes (referencia = MEDIANA del rendimiento por odómetro de la flota; NO la de cada unidad, porque el robo constante se escondería en su propio promedio); km por unidad y día con `K58_RESUMEN()` del módulo de Kilometraje (marco oculto `df=1`: kp, kq, kr, horas de switch ≈ duración de viajes sw − km/25); excesos de `E58_DATOS()` (marco oculto).
- Esperado = km GPS ÷ ref + horas switch × L/h (3.5, Argonne ≈1 gal/h bus) + km en exceso ÷ ref × (km/h de más × 0.8 %, EPA/Cummins). Sin explicar = cargado − esperado. Valores editables en «Cómo se calcula» (localStorage `stu58_dfcfg`).
- Solo se comparan unidades con cargas Y GPS en el periodo (las demás se nombran en la frase). Sin plan/Monitor: no se muestran km de más.
- Modos Flota/Unidad/Operador (el diésel no se reparte por ruta). Respeta periodo, días de la semana (DSEM) y el filtro de operador/unidad.

## 5.35 · Crear día (capa s82)
- Corridas sin operador: botones «✓ Todos / ✕ Ninguno» (`s82Sug`) arriba de la lista; la elección se guarda en `localStorage.stu_cd_sug_def` y `cdSugerir` la aplica la próxima vez (por defecto «todos», como antes). Contador «Marcadas N de M».
- Apartados (`.eq.cd .eq-sec`) con banda azul y borde rojo; subtítulos `.cdf-t` con fondo; encabezado de sugerencias en naranja claro.

## 5.36 · Justificar impuntuales (capa s83 + Reportes `PJ`)
- Catálogo de motivos: `PUN_MOTIVOS` se rellena (mismo arreglo, en su lugar) con `s83Sync()` desde `store.config.punMotivos` (lista {k,t,c,e,d,on}); los 8 de siempre conservan su clave. Nunca se borran: `on:false` los apaga (las notas viejas siguen con nombre). `s83Activos(actual)` = los que se pueden elegir. Solo Desarrollo los edita (`R58.pun.guardarMotivos`, `savePatch("config/punMotivos")`, regla `config` ya existente).
- `R58.pun.notas(fecha, [{clave,m,t}])`: guarda motivo + comentario de una o varias vueltas en una subida (`update`) y recalcula el índice una vez. `R58.pun.nota` sigue igual (la usa la app).
- Reportes › Puntualidad: la tabla `pun` ya no se edita en celda; un clic (o Enter) abre el panel `#pj` (motivos en botones con emoji, comentario grande, «Usar ↓» la nota de Activas, frases rápidas, «Guardar y siguiente», atajos 1–9). Casillas → barra «Justificar juntas». Emojis: `pjFlota`/`pjLluvia` (respetan «reducir movimiento»), racha del día en `localStorage.stu83_racha`. La casilla no sale en el Excel (`noXls`).

## 5.37 · Modo Presentación en Reportes (`PRS` en app58)
- Botón «🎞️ Presentación» en `cab()` de todos los reportes. `prJuntar()` lee lo que está a la vista (en Reportes y, si es módulo, dentro de su iframe): frase (`.exp-frase/.df-frase/.frase`), números (`.exp-k`/`.kpi`, máx. 8), gráficas SVG grandes (máx. 6, copiadas con estilos calculados por `prSvg`) y la primera tabla (11 filas, 7 columnas).
- Cada diapositiva se describe una vez en pulgadas (`prPiezas`, 13.33×7.5) y la dibujan igual la pantalla (`prHtml`, 120 px/in) y el PowerPoint (`presPptx`, PptxGenJS 3.12 que se baja de jsDelivr solo al presionar el botón).
- Pantalla completa: `frameElement.requestFullscreen()`; al salir de pantalla completa se cierra. Teclas ← → Espacio, Esc.
- Fondos de la plantilla de la empresa: solo en el equipo (localStorage `stu83_pres_fondos`, 3 JPG 1600×900). Nunca subirlos al repositorio (es público).
- Regla de diseño acordada (dic 2026): primero la respuesta (frase + 4–6 números), detalle abajo; estilo minimalista de líneas finas, gris para lo normal y color solo para lo importante; sin adornos «infantiles».

## 5.38 · Modo editor mejorado (capa s85)
- `S72.modo` = "anotar" | "usar" (localStorage `s85_modo`). `anotaEste(ev)`: en «usar» solo anota con Alt + clic o dedo presionado 0.6 s; en «anotar» Alt + clic deja usar la app.
- `s72Enganchar` reemplazado: escucha en la VENTANA de cada documento (captura), antes que los atajos de la propia pantalla (p. ej. el panel de justificar de Reportes). Marca `w._s85`.
- Barra `#s85Bar` arriba al centro mientras el editor está prendido (Anotar/Usar, Toda la pantalla, Notas, ✕).
- `s72Anotar(el, {toda})` reemplazado: 🎤 dictado con `webkitSpeechRecognition` (es-MX, continuo; decir «guardar nota» guarda); opción «dictar al abrir» (`s85_dictar_auto`). Ctrl+Enter guarda.
- `s72Pantalla` envuelto: agrega hoja/ventana abierta, pestaña del módulo y la sección (título más cercano) del elemento.

