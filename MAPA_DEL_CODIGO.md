# Mapa del código · Rol Operativo STU BUAP

Autor: **Ing. Germán Pérez Hernández**. Lee esto antes de cambiar algo.

## Qué archivo es qué
| Archivo / carpeta | Qué es |
|---|---|
| `index.html` | **La app Rol Operativo completa.** Arriba está la base y al final las «capas» (cada mejora). |
| `sw.js` | Guarda la app en el teléfono para que abra sin internet. Cada versión sube su número (`v45`, `v46`…). |
| `manifest.json`, `logo-*` | Ícono y nombre para instalarla como app. |
| `modulos/` | Pantallas grandes que se abren dentro de la app: Reportes, Kilometraje, Excesos, Operadores, etc. |
| `operadores/` | **La app de operadores** (es otra app; tiene su propio `sw.js`). |
| `comun/` | Calendario y piezas que usan las dos apps. |
| `firebase/reglas-firebase.json` | Quién puede leer y escribir en la nube. Se pega en Firebase › Reglas cuando cambia. |
| `.github/workflows/` | Robots de GitHub: «Arreglar duplicados», «Borrar archivos viejos» (BORRAR.txt) y los APK. |

## Cómo se hacen los cambios (la regla)
1. **Nunca se edita la base** salvo para corregir un error puntual.
2. Cada mejora es **una capa nueva** al final de `index.html`, con su encabezado:
   `// ===================== 5.23 · Capa s73 =====================`
3. Una capa **envuelve** funciones que ya existen (guarda la original y la llama), así si algo falla se quita la capa y todo vuelve a como estaba.
4. Cada versión sube: el número en `STU_VERSION`, el `?v=` de los módulos y la caché de `sw.js`.
5. Nunca se cambian los nombres `stu_buap_cache_v7` ni `stu54_cola` (guardan datos en el teléfono).
6. Nunca se escriben contraseñas ni llaves en el código: el repositorio es público.

## Capas que ya existen (todas viven dentro de index.html)
| Versión | Capa | Qué hace |
|---|---|---|
| 5.5–5.6 | s57–s58 | Reportes en la nube y reportes de operadores |
| 5.7.2 | s59 | **Blindaje**: no deja subir datos viejos, respaldos diarios y mensuales, Revisar mi información |
| 5.8 | s60 | Menú por puesto, colores, permisos |
| 5.9 | s61 | Ahorro de batería, copia para ver sin internet, medidor de velocidad |
| 5.10–5.11 | s62–s63 | Pendientes y agenda, emojis, botón «+» |
| 5.13–5.16 | s64–s67 | Cancelar ruta, rutas y taller editables, entrega de turno, unidades, permisos por cuenta |
| 5.19 | s68 | «Lo registró» sin contraseñas, reloj fijo |
| 5.20 | s69 | Corregir cambios ya enterados, Mi emoji, permisos de la app al calendario |
| 5.21 | s70–s71 | **Velocidad**: memoria en búsquedas y escucha de la nube por partes |
| 5.22 | s72 | **Modo editor** (notas sobre la app real) |
| 5.23 | s73 | Estado de unidades igual en todos lados, Flota con los cambios del día, cronograma (mover pendientes, columnas, foco, nombres), solo el autor edita, módulos a pantalla completa |
| 5.24 | s74 | Baja solo si se marcó en la app, Apoyo Turismo fuera de Flota, numeración, el último estado de unidad gana, cronograma (ver resueltos, arrastre visible) |
| 5.25 | s75 | Kilometraje: el plan sale de la Plantilla (rol del día) o de la Asignación semanal; el Monitor es lo real. Puente `rolDelDia` y `asignacion` (nube) |
| 5.26 | s76 | Flota con los cambios del día (aun fijada), Headcount con lo de hoy, «Ruta sin definir», barra lateral y campana fijas en escritorio, honor/deshonor y filtro en gráficas de Reportes |
| 5.27 | s77 | Mapa del sistema: 11 procesos con qué entra, qué pasa, dueño, resultado, cómo se mide y meta; número de hoy en vivo |
| 5.28 | s78 | Actualizaciones en la campana, Sugerencias y Calendario en la barra, Modo editor dentro de la barra, encabezado fijo en Pendientes; Reportes con Inter, gráficas animadas y premio al justificar |
| 5.29 | — (kilometraje.html) | Kilometraje con gráficas: despunte plan vs GPS, línea del día, cada corrida con su porqué, recorrido tipo metro y mapa de calor de la flota |
| 5.30 | s80 (+ kilometraje.html, entrega-turno.html) | Explorador de kilometraje (Flota/Unidad/Ruta/Operador, por hora o por día), «Agregar cambio» arreglado, texto de incidencias visible en Activas |
| 5.31 | — (app58, css58, kilometraje.html) | Explorador de puntualidad y encierros (Pedrera, Amozoc, CAPU Sur, Terminal STU) |
| 5.32 | — (app58, css58, excesos.html) | Explorador en Cambios programados, Excesos, Eventos de manejo y Diésel |
| 5.33 | s81 (+ app58, css58, entrega-turno, kilometraje, excesos) | Activas al regresar, menús rápidos, bitácora en grande, Reportes sin barra de cambios, menú por grupos, días de la semana |
| 5.34 | — (app58, css58, kilometraje.html) | Reporte nuevo «Diésel a fondo» |
| 5.35 | s82 | Crear día: Todos / Ninguno en corridas sin operador (recuerda la elección) y apartados más visibles |
| 5.36 | s83 + app58 (PJ) | Justificar impuntuales: catálogo de motivos (config/punMotivos, edita Desarrollo), R58.pun.notas (motivo+comentario en una subida), panel de un clic, varias juntas, emojis |
| 5.37 | app58 (PRS) | Reportes › 🎞️ Presentación: junta frase, números, gráficas y tabla visibles en diapositivas a pantalla completa; descarga PowerPoint (PptxGenJS desde CDN al usarlo); fondos de plantilla solo en el equipo (stu83_pres_fondos) |
| 5.38 | s85 | Modo editor mejorado: «✏️ Anotar / 👆 Usar la app» (Alt + clic o dedo presionado hace lo contrario), clics atrapados en la ventana (funciona dentro de Reportes y módulos), 🎤 dictar notas (Web Speech, es-MX; «guardar nota»), 📍 nota de toda la pantalla, «Pantalla» con hoja/pestaña/sección |
| 5.39 | s85 | Sin parpadeo: la barra del editor solo se vuelve a pintar si cambió, y el borde de «ya tiene nota» ya no se quita y se vuelve a poner cada 1.5 s. Demo con datos inventados de Kilometraje, Excesos, Eventos y Monitor. |
| 5.40 | logo | Logo nuevo (camaleón sobre la estrella) en íconos, favicon, menú, app de operadores, APK (android-res) y barra lateral de la 6.0. La DEMO vive siempre en el día en que se generaron sus datos. Organizador con fotos de los menús 6.0 y de cada reporte con datos inventados. |
| 5.41 | s86 | Logo con fondo transparente (sin cuadro blanco ni sombra) en la app, la entrada, la app de operadores (1.2) y los íconos. DEMO: el charset va primero (Windows leía mal los acentos y los módulos fallaban), logos dentro del archivo, y aviso claro si se abre en una vista previa que bloquea los módulos. |
| 6.0 prueba (historia) | s84 (antes solo en `prueba.html`) | Menús nuevos de prueba: barra lateral por grupos (Hoy, Flota, Reportes, App de operadores, Archivos y días, Ajustes, ¿Dónde quedó?, Menú de siempre), «＋ Hacer un cambio», buscador Ctrl K, páginas que «cosechan» el Menú real (mismas funciones y permisos), maquetas de reportes nuevos, modo editor en todo y **Cambios al sistema** (tablero de notas del editor + fallas + sugerencias: Por revisar / En proceso / Hecho, prioridad, «Copiar para Claude»; usa config/notasDev, reportesFalla y sugerencias). Se arma con `python3 build/armar_prueba.py`. La DEMO (`Rol_Operativo_DEMO.html`, datos inventados, nube simulada, todo con prefijo «demo6:») se arma con `build/gen_demo.py` + `build/armar_demo.py` y NO se sube al repositorio |
| 6.0 | bloque «6.0 · Kroma Ops en la app» = s84 + s87–s93 (`build/armar_60.py`) | **Kroma Ops ya es la app real.** Menú lateral por grupos (s84); piel olivo + pizarra, logo del camaleón en la rama, firma «Hecha por Germán P.H», letras a escoger (s87); Pendientes y permisos: quitar permiso (`quitado`, ya no cuenta en ningún lado), comentarios (`coms`), solo quien lo creó borra, vista de mes, arrastrar en calendario, colores por motivo (s89); Activas: camión al positivo, confeti a la salida, filtro por columna, ocultar panel derecho (s90); Reportes: transición tipo lente con escena y color por reporte, franja de color en el encabezado y gráficas con el color del reporte; Taller pasa a Reportes; Entrega de turno compacta (s91); notificaciones con emoji y paleta Kroma, vista previa `s92Muestra()` (s92); Activas como Excel: la celda no se pierde, marca y baja, recuadro gris (s93). `prueba.html` ahora solo manda a index.html. Íconos, favicon, APK y `logo-er.png` con el logo nuevo (sin logos de Estrella Roja). |
| 6.0.1 | s93 (sin parpadeo) + s94 (Taller) + app58 `vistaTA` | Activas ya no parpadea al marcar: el encabezado fijo se aparta mientras se pinta solo lo que cambió (antes la lista se volvía a dibujar completa). Taller es un reporte más (Reportes › Unidades › Taller, `R58.taller()`), con su escena y colores. Barra lateral: Reportes muestra todos los reportes agrupados (Operación, Unidades, Operadores); se quitaron «¿Dónde quedó?» y «Menú de siempre» (este queda en Ajustes › Otras opciones). Ajustes › Este equipo › «Frases diarias» para apagar o prender la frase del día. |
| 6.0.2 | s93 + s90 + s91 | Activas sin parpadeo también con la barra «N ocultas» y las próximas salidas arriba (se apartan mientras se pinta; al marcar, nada de la lista entra con animación). El camión del positivo mide lo mismo que el renglón y no se sale de la fila. La transición de Reportes también sale la primera vez (al abrir un reporte desde la barra). |
| 6.0.3 | lector del rol (`parseWorkbook`, INTENTO B) + `s603EsTitulo` / `s603HoraLimpia` | Un renglón vacío ya no corta la tabla de una ruta: se sigue hasta el siguiente «HR» o el título de otra ruta. Después de un hueco solo cuentan horas de verdad (no kms, totales ni fechas). Con el rol de vacaciones (14 Dic Sem 51) se leían 95 de 236 horarios; ahora los 236. También entran las guardias y apoyos TP del final de la hoja, que antes se perdían (semana 50: 601 → 610). |
| 6.0.4 | `modulos/entrega-turno.html` (capa «6.0.4 · CUIDAR LA BITÁCORA» al final + `cargarEntregasDeLaNube`) | La bitácora ya no se pierde: si la nube trae una versión más nueva del mismo turno se JUNTA con la del equipo (antes la reemplazaba y otro equipo podía borrar tus cambios). Lo que se borra a propósito se anota en `borrados` para que no regrese. Respaldos automáticos en el equipo (40; cada 3 min y siempre antes de que la lista de cambios baje) y botón «🛟 Recuperar» en la barra de abajo. |
| 6.0.5 | `modulos/entrega-turno.html` (capa «6.0.5 · BITÁCORA MÁS SENCILLA» al final + `cbRowHTML`/`renderCB`/`renderTab`) · `index.html` (`STU_PUENTE.cambiosHechos`) | Bitácora completa igual (claves, operadores, motivo, estado). Nuevo: columna «¿Al grupo?» y botón «📲 Mandar al grupo» (una imagen sin nombres ni claves: unidad, «en lugar de la unidad…» y horas; marca «En grupo»). Horas automáticas: al escribir unidades busca en el historial de «Hacer un cambio» (día de la entrega, anterior y siguiente) y llena rutas/horas vacías (🔗 De «Cambios»). Ranuras de ruta: solo las llenas + una vacía y «＋ Otra ruta». Motivo y Estado más legibles. Pestaña «🔁 Cambios de Activas»: cambios del día y de la entrega, «➕ Pasar a la bitácora». `cambiosHechos` solo lee el historial. |
| 6.0.6 | `modulos/entrega-turno.html` (`isPrestTurismo`, `s606Oculto`, `s606Norm`, `renderCB`, `cbCounts`, `updateBadges`, `s530Dia`) | Error: en Flota la bitácora escondía todo renglón con «préstamo» en el motivo (también «Operador › Préstamo a otro servicio») pero sí lo contaba: salían 20 cambios y la tabla vacía. Ahora solo se apartan los préstamos A TURISMO, con aviso y botón «Mostrarlos aquí»; el número cuenta lo mismo que se ve. Cada renglón se dibuja por separado (uno con datos raros ya no tumba la tabla) y se limpian huecos nulos que lleguen de la nube. «Traer pendientes de ayer» ya trae los préstamos a otro servicio. |
| 6.0.7 | `modulos/entrega-turno.html` (`s607Hora`, `s607Orden`, encabezados `sth('tCB',…)`, `routeChipsHTML`, `toggleSlots`) | Bitácora: tocar el encabezado ordena como Excel (▲ / ▼ / sin orden; «✖ Quitar orden»). Solo cambia la vista, no lo guardado; «Agregar cambio» quita el orden. «Rutas y horarios» se toca (o «＋ Horario») para abrir las casillas y escribir cualquier ruta u hora, no solo las del catálogo; una hora sola sale como 🕒 16:10. |
| 6.1.0 | `modulos/planificacion.html` (nuevo) · `index.html` (`STU_PUENTE.planOperadores`, `planPendiente`, `planResponsables`, `planNube`; `STU_MODULOS.plan`; `caja.dataset.mod`) · `build/capas/capa_s84.js` (Pendientes y permisos con hijos; `v6Pend`, `v6Plan`) · `build/armar_demo.py` | Planificación de operadores: tabla tipo Excel con la base (clave, unidad, rol de hoy, dónde cierra, turno, estatus), filtros combinables, selección con Shift, columnas propias y notas; tareas (tipo, lugar, desde/hasta, responsable) y asignar a una o varias a la vez; vistas Por tarea, Calendario, Cronograma y Agenda; Exportar a Excel (una hoja por tarea) y Pegar de Excel. Guarda en el equipo y en la nube `operaciones_v6_planificacion` (por clave, sin teléfonos ni domicilios). Cada tarea que «cuenta como pendiente» se vuelve el pendiente `plan_<id>` (se cierra sola al terminar, se anula al borrar). |
| 6.1.1 | `modulos/planificacion.html` (COLA `stu_plan_cola`, `subir`, `aplicar`, `hijos`/`familia`/`arbol`, `enFam`, `opsFam`) · `firebase/reglas-firebase.json` (bloque `operaciones_v6_planificacion`) | Error 6.1.0: faltaba la regla de Firebase para `operaciones_v6_planificacion` (raíz con .read/.write false) → la nube rechazaba y lo hecho se perdía. Ahora: regla nueva (hay que pegarla en la consola) y COLA local: lo no confirmado por la nube se guarda aparte, se vuelve a poner encima de lo que llegue y se reintenta cada minuto; el aviso dice cuántos cambios esperan. Sub-tareas (un nivel, campo `padre`): ➕ en la tarea, «¿Es parte de otra tarea?» al crear/editar; la principal cuenta a todos los de sus sub-tareas; al mandar a una sub-tarea sale de la principal («sin repartir»); borrar la principal borra sus sub-tareas; el pendiente lo lleva la principal. |
| 6.1.3 (incluye 6.1.2) | `modulos/planificacion.html` · `index.html` (`STU_PUENTE.planEventos`, `pdIrHoy`, `.ncal-bg.sel`) | Planificación: juntar nube + equipo sin perder nada (`juntar`, quitado = marca `q`), respaldos `stu_plan_respaldos` con «🛟», botón «Estado del guardado»; calendario con día elegido, lista del día y «Hoy»; «📆 Lo que pasó» (incapacidad, faltas, siniestros… del periodo) desde permisos por rango, estados del día, motivo de «Hacer un cambio», bitácora de cambios y siniestros de la Entrega (IndexedDB `stu_entrega_turno`), con tarjetas, filtro, columna y «Hacer tarea con estos»; transición de entrada (escena PLAN con la lente de Reportes) y franja; ocupa toda la pantalla (`body.llena`, `--alto`); pasos «Más chico». Pendientes: «Hoy» va al día y parpadea; el día tocado se marca. |
| 6.1.4 | `modulos/planificacion.html` (`IMP`, `analizar`, `leerFila`, `buscarOp`, `S.soloSel`) | «📥 Pegar o subir de Excel»: claves, nombres (en cualquier orden) o celdas; o archivo .xlsx/.csv. Los que ya están NO se repiten: se seleccionan para darles otra tarea más; los nuevos se agregan; si hay varios parecidos se elige; opcional mandar de una vez a una o varias tareas. Sin límite de ancho (usa toda la pantalla). Casillas del modal a su tamaño. |
| 6.1.5 | `modulos/planificacion.html` (`abrirNueva` casilla `nSel`, `impAplicar`, `impNueva`, `asignar`) | Error: al pegar quedaban seleccionados, pero «＋ Nueva» creaba la tarea vacía y al tocar la tarea se perdía la selección. Ahora la tarea nueva trae «Agregar a esta tarea los N seleccionados» (palomeado), al pegar hay «＋ Crear una tarea nueva con ellos», tocar una tarea ya no borra la selección y, al mandar a una sola tarea, la tabla muestra esa tarea. Estado del guardado cuenta operadores asignados. |
| 6.1.6 | `modulos/planificacion.html` (`tareaDe`, `hechoEn`, `avanceOp`, columna `.tdh`, `S.ordT`) | Error: la casilla de la izquierda (selección) se usaba como palomita y, desde 6.1.5, seguía al cambiar de tarea → parecía que el «hecho» se compartía. Ahora: con una tarea elegida, columna verde «✅ Hecho» propia de esa tarea (guarda `asig/<clave>/<tarea>.h`); sin tarea, «Avance» (hechas/total); ambas se ordenan (▲/▼); la selección se limpia al cambiar de tarea; Por tarea: «Pendientes primero / Hechos primero / Por nombre». No cambia los datos guardados. |
| 6.1.7 | `build/capas/capa_s90.js` (filtro del encabezado `#s56Cab`): `F` guarda lo que se OCULTA (no lo que se ve), `celda()` ignora los avisos `.xl-av` («Falta unidad»), se guarda en `localStorage` `s90_filtros_v2`, botón embudo visible, «N de M salida(s)» por hora y «✕ Quitar filtros · N filas escondidas». |

(Las capas anteriores a la s57 ya forman parte de la base.)

## Dónde viven los datos (Firebase, proyecto rutas-operaciones)
- `operaciones_v6`: el rol, marcas, historial de cambios, permisos, ajustes (`config`), notas del editor (`config/notasDev`).
- `operaciones_v6_previos` / `operaciones_v6_respaldo_mes`: respaldos automáticos.
- `operadores_app`: todo lo de la app de operadores.
- Reportes por día: puntualidad, kilometraje, excesos, eventos y diésel (índice por día).

## Interruptor de emergencia (velocidad 5.21)
Si alguna vez la información de la nube no llega bien, en ese equipo se puede volver a la forma vieja:
abrir la consola del navegador y escribir `localStorage.setItem("stu_escucha_completa","1")` y recargar.
