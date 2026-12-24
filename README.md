# Aracnoteca

Catálogo personal de historietas de Spider-Man. PWA estática, sin dependencias externas, diseñada para GitHub Pages.

## Publicar

1. Creá un repositorio llamado `Aracnoteca` (público, si usás GitHub Pages gratuito).
2. Subí el contenido de esta carpeta a la raíz del repositorio, no la carpeta contenedora.
3. Settings → Pages → Deploy from a branch → main → / (root) → Save.
4. Abrí la URL que indique GitHub Pages. Después de una primera carga completa con Internet, el service worker permite volver a abrirla offline. En Android, Chrome → menú → Instalar aplicación / Añadir a pantalla de inicio. En iOS, Safari → Compartir → Añadir a pantalla de inicio.

No hace falta npm, compilación, backend ni credenciales. No abras index.html directamente desde el gestor de archivos para instalar la PWA: requiere HTTPS (GitHub Pages) o localhost.

## Datos personales

La biblioteca empieza vacía. Importá el JSON personal, si lo recibiste, desde Respaldo → Combinar. No lo publiques en GitHub salvo que quieras que sea público. IndexedDB almacena datos y portadas en el origen del sitio. Exportá copias de seguridad y guardalas fuera del teléfono: la instalación o la opción de almacenamiento persistente no garantizan que sobrevivan a un borrado del navegador, pérdida de dispositivo o cambio de dominio. No hay sincronización Firebase en esta versión.

## Modelo de intercambio JSON

`schemaVersion: 1`, `books: [...]`, opcional `read: {...}`. El modelo completo está en la pestaña Respaldo. Cada ejemplar registra su edición y sus historietas. Para identificar una historieta, usá título de la serie estadounidense, año de inicio de la serie y número original (no el número del tomo argentino). Se unifican automáticamente los números de Amazing con Legacy reconocible. No se deduce la Tierra automáticamente. Los datos importados se validan antes del guardado; campos desconocidos se pueden dejar vacíos. Combinar omite identidades repetidas, mientras que reemplazar restaura un respaldo completo y conserva ejemplares físicos distintos con IDs distintos. Para actualizar una ficha existente, usá Editar.

## Legacy

Conversor directo e inverso, rango #1–999, basado en el recuento editorial; no incluye anuales, especiales ni fracciones. Referencias: https://comicbinding.com/reference/amazing-spider-man-legacy-numbering y https://www.howtolovecomics.com/2023/09/13/marvel-legacy-numbering/ . Los huecos reflejan el intervalo entre números poseídos, no un orden narrativo ni una lista de compras.

## Actualizaciones

Los datos se conservan mientras no cambie el origen ni el nombre de la base IndexedDB. Incrementá la versión del `CACHE` de `sw.js` al actualizar archivos del sitio. El nombre y esquema de la base no se deben cambiar sin migración. Antes de actualizar, exportá un respaldo.

## Pegar ficha (v1.1)
Biblioteca → Pegar ficha. Copiá el modelo de texto y pedí a ChatGPT que lo complete. Pegá el texto, revisá la vista previa e ingresalo a la biblioteca. Repetí el encabezado HISTORIETA por cada número original y EJEMPLAR por cada tomo. No es necesario usar JSON ni descargar archivos. El respaldo JSON sigue disponible.

## Fichas desde GitHub
El archivo fichas.json comienza vacío. Puede contener fichas bibliográficas con el mismo esquema JSON de intercambio. Desde Respaldo → Buscar fichas del repositorio se consulta online y, con confirmación, se incorporan solo ejemplares nuevos. No se modifican fichas existentes ni estados de lectura. No es una sincronización: los datos privados permanecen en IndexedDB. Si GitHub Pages es público, fichas.json también lo es; no publicar datos privados, portadas personales o estados de lectura.

## Versión 1.2
- Dos vistas de una misma colección: ejemplares físicos e historietas originales.
- Registro directo por número o rangos (por ejemplo, `1-4, 6-53`), sin inventar el ejemplar que los contiene. La identidad de la historieta evita contarla dos veces cuando se vincula a un tomo.
- Mapa de números por serie y Tierra, huecos visibles y orden por serie, año de publicación o Legacy. No se infieren fechas de publicación a partir del año de inicio.
- Los registros directos se incluyen en el respaldo JSON. El esquema de IndexedDB y la clave de almacenamiento se conservan.
- Paleta roja y azul, modo claro y oscuro.

## Versión 1.3
- Secciones de historietas plegables por serie/Tierra, año o bloques Legacy de 100; mapa plegable, búsqueda automática y botones explícitos.
- Identificación y registro directo por Legacy offline hasta #1004; equivalencia editorial, no catálogo exhaustivo de contenidos. Renew Your Vows 2015 corresponde a Tierra-18119.
- Anuales como serie independiente (Amazing Spider-Man Annual, 1964), sin Legacy de la serie regular. Atajos para Marvel Adventures (20051) y Ultimate Spider-Man (2000, 1610); Tierra libre.
- Fuentes para la tabla: ComicBinding, How to Love Comics y catálogo PRH Marvel (#1004, 25/11/2026). No se altera IndexedDB.

## Versión 1.4
- Historietas es la pantalla inicial y el único catálogo de cómics. Se elimina la gestión visible de ejemplares. Los datos previos se consolidan por identidad de historieta; se conserva el archivo de ediciones antiguas en los respaldos, pero no se vuelve a usar para reconstruir la colección una vez migrada.
- Las fichas en texto aceptan bloques HISTORIETA sin EJEMPLAR; las fichas y respaldos antiguos siguen siendo compatibles. Se pueden editar o quitar historietas directamente.
- Videojuegos: título, plataforma, año, Tierra, progreso y notas; no se presupone que el usuario posea ningún título. Incluidos en respaldo local.

## Versión 1.5
- Historietas tiene tres vistas: Series arácnidas, Apariciones en otras series/eventos y Todas. Un único registro y estado de lectura por número. La categoría se infiere del título de serie, no certifica presencia de Spider-Man, y es corregible desde Editar.
- Atajos de registro para Daredevil, Avengers y Civil War; se admiten otras series y años manualmente. Las apariciones no muestran huecos de la serie ajena.
- Las fichas de texto admiten encabezado APARICIÓN o campo `Tipo: Aparición` / `Tipo: Serie arácnida`. Los respaldos incluyen la categoría explícita si existe; los antiguos se clasifican al mostrar, sin cambiar su identidad. No se precargan números ni se alteran los registros de propiedad.

## Versión 1.6
- Selector de contador Legacy independiente: Amazing Spider-Man y Ultimate Spider-Man (2000). Ultimate incorpora el recuento editorial de 2017 hasta LGY #168 (no el tramo posterior ni la serie de 2024). Referencia: https://www.howtolovecomics.com/2023/09/13/marvel-legacy-numbering/ .
- Búsqueda `LGY ultimate #1` / `LGY asm #1`, filtro por contador y huecos separados. Las identidades y el esquema IndexedDB existentes se conservan; las equivalencias Ultimate se calculan al mostrar los registros. El #½ puede registrarse por número original, sin Legacy.

## Versión 1.7
- Selector de series preconfiguradas por etapa editorial, año de inicio y Tierra, agrupadas por familia. Mantiene los atajos anteriores y permite editar todos los campos manualmente. Las sugerencias no agregan ejemplares ni historietas por sí solas.
- Ultimate Marvel Team-Up (2001) se registra habitualmente en Tierra-1610 y se considera serie arácnida en esta biblioteca; no pertenece al contador Legacy de Ultimate Spider-Man. Los cruces y otras series se mantienen independientes. La categoría manual tiene prioridad. Se conserva el esquema de IndexedDB y las claves de identidad anteriores.

## Versión 1.8
- Orden predeterminado por año de inicio de la serie (ascendente), con desempate alfabético y números originales ordenados dentro de cada etapa. Se aplica a la lista y al mapa de colección; siguen disponibles el orden alfabético, por año de publicación y por Legacy. No modifica datos almacenados ni supone una cronología narrativa.

## Versión 1.9
- Mapa como única vista de historietas, con números azules que abren una ficha modal. Permite editar, marcar lectura o quitar con confirmación. El mapa conserva filtros, huecos y los cuatro criterios de orden (año de publicación/Legacy agrupan por períodos y series). Una marca ✓ distingue las leídas. Sin cambios en IndexedDB ni en las identidades.

## Versión 1.10
- Un único botón Desplegar todo / Plegar todo, sincronizado con los desplegables individuales y los filtros.
- Identificación Legacy separa el año de inicio del volumen y la fecha de portada. ASM #529–534: abril–septiembre de 2006 (Grand Comics Database, serie 1999: https://www.comics.org/series/11288/details/timeline/). El tramo #500–700 corresponde al volumen iniciado en 1999, con numeración histórica recuperada; no se modifican claves ni registros existentes.
- Explicación de contadores independientes: Civil War se registra por su número original, no por el Legacy de Amazing o Ultimate.

## Versión 1.11
- Volúmenes 1–7 de Amazing Spider-Man explícitos en el registro rápido, mapa, fichas, conversor y tabla Legacy. Conserva los años y claves originales de las historietas; el volumen es una etiqueta derivada, no un campo nuevo de IndexedDB. Los números recuperados se asocian a la etapa editorial previa por convención bibliográfica. Se mantiene el recuento Marvel Legacy (Superior #1–33 y Renew Your Vows #1–5 incluidos), con el límite comprobado #1004. No se añaden registros a la colección local.

## Versión 1.12
- Edición por serie desde el mapa: todos los números registrados o rangos discontinuos (1-20, 30-54). Solo afecta serie, etapa y Tierra seleccionadas, independientemente de los filtros activos. Permite completar guion, dibujo, tintas, color, año, saga y observaciones; por defecto protege los campos ya completados. Reemplazo opcional con confirmación y vista previa de números faltantes y cambios. No agrega números, no modifica identidad ni lectura; guarda en una transacción local. No incluye asignaciones automáticas de créditos.

## Versión 1.13: películas y saltos editoriales

El mapa de colección omite los números inexistentes entre tramos de la misma etapa de Amazing Spider-Man según la tabla Legacy (1999: #58 → #500; 2015: #32 → #789; 2025: #35 → #1000). No modifica las claves, historietas ni lecturas guardadas.

La sección Películas ofrece referencias preconfiguradas de acción real, registro personalizado (también de animación), búsqueda por título/actor/Tierra, filtros por tipo, formato y visionado. Las referencias no se guardan como colección personal hasta pulsar Registrar y Guardar. No Way Home permite múltiples Tierras; 616 (MCU) / 199999 identifica el MCU, no el 616 de cómics. Doomsday figura como próximo estreno y participación no confirmada al 02/12/2026; actualizar manualmente al disponer de confirmación. Fuentes de referencia: https://movies.disney.com/avengers-doomsday ; https://www.sonypictures.com/movies/spidermanbrandnewday ; https://marvel.fandom.com/wiki/Earth-120703 ; https://marvel.fandom.com/wiki/Spider-Man%3A_No_Way_Home .

El respaldo schemaVersion 1 admite `films: []` opcional; los respaldos antiguos siguen siendo válidos. Combinar conserva el estado local y completa campos vacíos por título original y año; Reemplazar todo restaura las películas incluidas, o una lista vacía si el respaldo es antiguo. Todo se conserva en IndexedDB local; el catálogo de referencia queda disponible offline con el app.js precacheado. No se añade información personal al repositorio.

## Versión 1.14: cronología de salida a la venta

El quinto ordenamiento intercala las series por fecha exacta de primera venta estadounidense (no la fecha de portada ni cronología narrativa). Las fechas iguales comparten un grupo. Las desconocidas quedan explícitamente al final, sin inferir un día. `onSaleDate` (AAAA-MM-DD) y `onSaleSource` son campos opcionales del respaldo compatible con schemaVersion 1. La tabla de referencia incluida en app.js funciona offline y se aplica únicamente a historietas ya registradas. La ficha muestra fecha y fuente; el editor permite completar o modificar datos. El año editorial y el estado de lectura se mantienen intactos. Fuentes por grupo en saleDateGroups. Ultimate Marvel Team-Up #1 (28/02/2001) y #7 (19/09/2001) comprobados con GCD y Comic Vine / Marvel Database. Solo Ultimate Spider-Man #½ (edición Wizard por correo de 2002) queda sin día exacto comprobado; https://www.comics.org/issue/1207739/.

## Versión 1.15: lectura múltiple y navegación de fichas

En Editar varios números se puede seleccionar toda una serie o rangos discontinuos y elegir No modificar, Marcar como leídas o Marcar como pendientes. La vista previa indica cuántos estados cambiarán; se pide confirmación antes de guardar. Los números no registrados se omiten; las otras series y las fichas bibliográficas no se alteran si solo se elige estado de lectura. Los cambios usan el mismo mapa `read` y la misma transacción local que la edición de metadatos.

Las fichas tienen Anterior y Siguiente, con posición dentro del conjunto de resultados. Se respeta el orden real del mapa y sus filtros al abrir la ficha, incluso en cronología de salida a la venta; la secuencia permanece estable al marcar una historieta como leída o pendiente. Los extremos no circulan y no se navega por números ausentes. Al cerrar y volver a abrir una ficha se captura la selección actual. No cambia el formato de los respaldos ni exige conexión.

## Versión 1.16: enciclopedia narrativa

Las fichas distinguen `notes` (observaciones bibliográficas y personales) de `narrativeNotes` (acontecimientos de la historia); ambos campos se conservan en respaldos y pueden editarse. Las narrativas se muestran y se incluyen en búsquedas solo si la historieta está marcada leída. El archivo opcional `{ "schemaVersion": 1, "narrativePatch": [{ "series": "Amazing Spider-Man", "seriesYear": "1963", "number": "10", "earth": "616", "narrativeNotes": "..." }] }` se importa exclusivamente mediante Combinar. Requiere una identidad existente, Tierra coincidente si se especifica y marca de lectura local; añade párrafos sin duplicar, no crea historietas ni modifica otras propiedades, lecturas, juegos o películas. No se publica ningún archivo personal en GitHub.

## 1.17: sincronización opcional con Google

Proyecto Firebase aracnoteca-a1af9. Publicá manualmente firestore.rules en Firebase Console > Firestore > Reglas antes de iniciar sesión. Google debe estar habilitado y el dominio de Pages autorizado. SDK web CDN modular 12.11.0 cargado solo con conexión; el catálogo offline no depende del SDK. Cada UID tiene un perfil separado en IndexedDB; el catálogo anterior continúa en library (sin cuenta). Se pide autorización para incorporar la biblioteca sin cuenta; en transferencias, los datos de la cuenta prevalecen. La sincronización usa una transacción de Firestore en users/{uid}/library/snapshot, con base local persistida y combinación por registro/campo; conflictos simultáneos sobre el mismo campo favorecen el dispositivo que confirma la transacción, y las eliminaciones prevalecen frente a modificaciones concurrentes. La cola se reconstruye a partir de diferencias locales y la base persistida. Se sincroniza al modificar, reconectar, volver a la aplicación y recibir cambios de revisión. Límite preventivo de 850 KB JSON por biblioteca; exportar si se alcanza. No se borra la biblioteca al cerrar sesión. La caché de Firestore es en memoria; IndexedDB conserva los datos por cuenta. Un perfil previamente activo puede abrirse sin red, pero no se suben datos hasta verificar la sesión. El cierre de sesión requiere conexión en esta implementación. Evitar edición simultánea desde varias pestañas del mismo navegador; no hay coordinación multipestaña aún. No se han desplegado reglas ni probado la autenticación real desde el repositorio.


## Lista de compras por historieta (v1.18)

La pestaña **Compras** conserva aparte las historietas originales que todavía no poseés: no se suman al catálogo, no afectan Legacy, ni cuentan como leídas. Cada pendiente tiene los mismos datos bibliográficos que una ficha de historieta (serie y año de inicio, número, Tierra, título, fecha, guion, dibujo, tintas, color, etc.), más prioridad, estado (por comprar / encargada), tipo de aparición y referencia a la entrega 1–77 de Brihet. No se agregan observaciones personales ni narrativas a títulos sin leer.

El botón **Añadir prioridades investigadas** propone *Fantastic Four Annual #1* (Luppa #9), *X-Men #35* (Luppa #75) y *Daredevil #27* (Luppa #66). No se crea ningún registro hasta que el usuario accione ese botón; las prioridades conocidas pueden modificarse. Se omiten las historietas ya presentes en **Mis historietas** o en la lista de compras. Créditos no verificados se dejan en blanco, no se inventan.

Al marcar **Adquirida** la historieta pasa a la biblioteca normal, sin marcarse como leída, y desaparece de Compras. No se genera un ejemplar físico independiente. La lista forma parte del JSON de respaldo y de la sincronización existente de Google/Firestore; las entradas se combinan por identidad original de historieta. La interfaz se puede retirar más adelante sin borrar las fichas adquiridas.


## Actualización en un toque (v1.19)

El sistema `pwa-update.js` detecta nuevas versiones del service worker al abrir la aplicación, recuperar conexión o volver a la pestaña, y también permite pulsar **Buscar actualización** al pie de la página. Si se descarga una versión nueva aparece un aviso con **Actualizar** o **Más tarde**. Solo **Actualizar** envía `SKIP_WAITING`; al tomar el control el nuevo worker se recarga la página. No se borra IndexedDB ni la sesión de Firebase. La PWA mantiene sus archivos offline en la caché versionada. Cuando se publique un cambio nuevo en esta u otras PWAs, hay que incrementar la versión del service worker y actualizar las URL versionadas de CSS/JS para que el aviso detecte la nueva versión. Recargar o deslizar hacia abajo por sí solo no invalida una caché antigua.

La versión 1.19 también prepara **Amazing Spider-Man #5 (1963)** como historieta pendiente individual, con guion de Stan Lee, dibujo/tintas de Steve Ditko y color de Stan Goldberg. Se incorpora automáticamente una sola vez por perfil cuando no está ya adquirida ni pendiente; si se elimina el pendiente, no se recrea. Los campos de observaciones permanecen vacíos. La ficha de referencia está en https://www.comics.org/issue/17945/ .

## Versión 1.20: enciclopedia de personajes (lectura sin spoilers)

- Nueva pestaña **Personajes** con buscador por nombre o alias y filtro por Tierra. Las fichas introductorias de personajes clásicos aparecen **solo cuando existe en la biblioteca una historieta vinculada y está marcada como leída**. No basta con poseerla; al quitar la marca de lectura, el personaje vuelve a ocultarse si no hay otras lecturas vinculadas.
- Fichas inicialmente incluidas: Peter Parker, Reed Richards y los demás integrantes de los Cuatro Fantásticos, personajes secundarios y varios adversarios de la etapa clásica. Las descripciones evitan desenlaces y revelaciones posteriores a las primeras historietas vinculadas. **La enciclopedia no pretende detectar automáticamente todas las apariciones ni certificar un índice exhaustivo**; las referencias iniciales son verificables y ampliables.
- Botón **＋ Personaje** para registrar fichas propias. Cada ficha contiene nombre, alias, tipo, Tierra, descripción, observaciones y vínculos a una o más historietas realmente leídas. Es posible editar las sugeridas, ampliando sus vínculos; no se modifican los registros de historietas ni sus marcas de lectura.
- Los perfiles editados y personalizados se conservan en `characters[]` del mismo perfil IndexedDB, respaldo JSON y sincronización con Firebase/Google; se reutiliza `schemaVersion: 1` y la misma base existente. Se incorporan al proceso de fusión local/remota sin publicar datos personales en el repositorio.
- El módulo `characters.js` y su interfaz se incluyen en caché offline de la PWA `v1.20.0`. Ninguna conexión externa es necesaria para buscar o consultar los perfiles precargados y los guardados.
- **Precaución:** el contenido narrativo que escriba personalmente el lector es responsabilidad del lector. Las biografías incorporadas no se extraen automáticamente de Marvel; para añadir información de una historieta nueva primero se la debe marcar como leída y vincular a la ficha.

## Protocolo permanente de investigación

Consultar [AGENTS.md](AGENTS.md) y [ARQUITECTURA-NARRATIVA.md](ARQUITECTURA-NARRATIVA.md) antes de incorporar cualquier historieta. La versión 1.26.2 incorpora las observaciones documentales de tres piezas de Forum #227, con lectura independiente para las dos piezas del anual #5, y distingue el Hembeck-verse de Tierra-616.

## Versión 1.27 — Series animadas

Otros medios → Series animadas contiene once series televisivas arácnidas, en orden cronológico, con Tierra, créditos, fecha de estreno, temporadas y seguimiento por emisión original (no por segmentos). La serie de 1967 incluye títulos y fechas individuales; las demás tienen inicialmente numeración de episodio y referencia externa. Las series en curso no se declaran completas. Fuentes: https://en.wikipedia.org/wiki/Spider-Man_in_television ; https://www.epguides.com/SpiderMan_1967/ ; https://en.wikipedia.org/wiki/List_of_Spidey_and_His_Amazing_Friends_episodes ; https://thetvdb.com/series/marvels-spider-man . Los 57 episodios de 2017 siguen el criterio TVDB; otras guías cuentan 58. T5 de Spidey tiene cobertura provisional de 6 emisiones verificadas, no el total de la temporada. T2 de Your Friendly Neighborhood se anunció para 13/01/2027.

`seriesSeen` es un mapa opcional de valores booleanos con clave estable `id:temporada:episodio` en schemaVersion 1. Se conserva en IndexedDB por perfil, respaldo, adopción de datos locales y sincronización de tres vías por episodio (incluido desmarcado). No se modifica la estructura de Firestore ni el catálogo de historietas. Los respaldos antiguos sin el campo siguen siendo válidos: Combinar conserva progreso existente; Reemplazar lo restaura al valor del respaldo. Actualizar todos los dispositivos antes de sincronizar para evitar que versiones antiguas omitan el nuevo campo. El catálogo está precacheado. No hay resúmenes de episodios ni vínculos con la enciclopedia narrativa.

## Versión 1.27.1 — Wrapped experimental

Activación voluntaria en el perfil/dispositivo actual mediante el fragmento `#wrapped-preview` en la URL de Aracnoteca; aparece Más → Mi Wrapped · prueba. Se puede ocultar desde el diálogo. No es una autorización de seguridad: el código es público, no hay datos personales publicados ni acceso a otros perfiles. La tarjeta PNG se genera localmente desde las estadísticas acumuladas al momento de previsualizar, compartir o descargar; no deduce fechas de lectura ni modifica el catálogo. El 1 de enero rotula el año anterior, pero mantiene la fecha real de la captura. Se incluyen historietas únicas, leídas/pendientes, series, Tierras, personajes desbloqueados, compras pendientes, películas vistas, videojuegos completados y episodios vistos. No se necesita migración ni sincronizar el ajuste experimental. El uso offline depende de la actualización del service worker. Compartir archivos depende del navegador; descargar PNG es la alternativa.

## Versión 1.27.2 — Wrapped: portada clásica

Rediseño exclusivo de la tarjeta PNG: rojo saturado, azul vivo, tinta negra, trama de puntos, telaraña geométrica, titular de historieta y cuadrícula de viñetas. Se conservan recuentos, acceso experimental, fecha de captura, exportación y diseño general de la aplicación. Sin dependencias gráficas externas.

## Versión 1.27.3 — Ajuste de textos de la tarjeta

La cabecera de la imagen dice únicamente ARACNOTECA y el pie TU UNIVERSO ARÁCNIDO. Se conserva el diseño, el aviso de colección acumulada y el funcionamiento experimental.

## Versión 1.27.4 — Último ajuste de la tarjeta

El título de estadísticas es MI UNIVERSO ARÁCNIDO EN NÚMEROS. Se elimina el lema repetido del pie y se centra el aviso de colección acumulada, sin alterar dimensiones, paleta ni datos.

## Versión 1.27.5 — Identidad clásica experimental

Paleta única para preferencias de sistema claras u oscuras: rojo #E31824 y azul #075DE2 de la tarjeta, azul profundo #0045B8, fondo #174A98 y superficies #2763B3. Textos blancos y secundarios #E3EEFF; se evita rojo como texto pequeño sobre azul. Actualiza meta theme-color y manifest; no modifica iconos, tarjeta PNG, almacenamiento ni comportamiento de la aplicación. La hoja anterior exacta se conserva en el commit d60781946052e43eaf58189323ce71d40477d27571a65a5c42fd9a16414dc914; para revertir, recuperar sus colores/CSS y manifest en un nuevo commit con una nueva versión de caché.

## Versión 1.27.6 — Apariencia manual

Selector Claro/Oscuro en el pie. Claro recupera la paleta original de 1.27.4 (fondo claro, tarjetas blancas, azul #154b9e y rojo anterior); Oscuro conserva exactamente la paleta azul viva de 1.27.5. Se elimina la dependencia de prefers-color-scheme en la interfaz y diálogos propios. Por defecto Oscuro para conservar la versión actual; la elección se aplica antes de cargar el CSS, se guarda en localStorage por navegador/dispositivo y funciona offline tras actualizar. No se sincroniza con Firebase ni altera la biblioteca, PNG o manifest de instalación (que conserva los colores de 1.27.5). La meta theme-color cambia con la elección; su efecto en barras del sistema depende del navegador. Los avisos de actualización conservan su diseño común.

## Versión 1.27.7 — Pantalla de inicio

El manifest utiliza azul arácnido #075DE2 tanto en background_color como en theme_color para la pantalla de arranque de la PWA. La apariencia elegida dentro de la aplicación y sus colores dinámicos se conservan. Android/Chrome puede tardar en actualizar los metadatos de la PWA instalada.

## Versión 1.28 — Importación documental

Respaldo → seleccionar JSON → Actualizar información documental. Acepta el contrato de ARQUITECTURA-NARRATIVA.md: schemaVersion 1, issues y characters, incluso de números aún no adquiridos. No crea historietas ni modifica sus claves, compras, lectura, notas personales u otros medios. Los datos bibliográficos verificados se superponen a los anteriores; las observaciones se amplían por párrafos sin repetir coincidencias normalizadas; los hechos se deduplican por requisitos, campos y texto. No se realiza deduplicación semántica de paráfrasis. Las correcciones de identidad requieren revisión separada. Los archivos documentales seleccionados no muestran su contenido en el cuadro de texto. El motor mantiene los requisitos exactos de lectura.

La documentación importada se guarda por perfil en el campo opcional documentary del respaldo schemaVersion 1, como mapa de registros JSON serializados individualmente (compatible con las restricciones de arrays de Firestore). Se combina con los documentos incluidos en el repositorio. Los respaldos antiguos siguen funcionando; Combinar y Reemplazar conservan la documentación existente y añaden la del respaldo. Se conserva el límite preventivo de 850.000 bytes de biblioteca completa: una actualización documental que lo exceda se rechaza antes de guardar. Actualizá todos los dispositivos antes de sincronizar. No cambia la estructura exterior ni las reglas de Firestore.

Los personajes nuevos deben tener hechos de presentación con name y replaceLegacy true; no migrar perfiles heredados parcialmente. El orden se resuelve por fechas documentadas o numeración dentro de una misma serie; cuando faltan datos se conserva el orden aportado, y una investigación que cambie una evolución debe aportar su secuencia completa. Los JSON crudos y respaldos contienen spoilers: no abrirlos manualmente si se quiere evitarlos. La protección es de interfaz, no cifrado.

## Versión 1.29 — Aracnopedia

El desplegable Aracnopedia reúne Personajes, Guionistas y Dibujantes. Los personajes conservan sus requisitos de lectura. Las fichas de creadores se calculan sin consultar narrativas: usan créditos de la colección, pendientes, base documental importada y una selección pública ampliable en creators.js. Se distinguen obras adquiridas (enlace directo a la ficha, aunque no esté leída), pendientes de compra y no adquiridas. No se añade ni modifica ninguna compra o lectura; no se publica la biblioteca personal. Las biografías e hitos son editoriales y no tienen spoilers. La selección no es bibliografía exhaustiva; las fichas sin biografía lo indican. Diferenciar portada, relato interior, primer trabajo arácnido documentado e inicio de una etapa regular. No atribuir un debut absoluto sin fuente específica. Los datos nuevos de guion y dibujo se incorporan al índice automáticamente. Se precachea el módulo para uso offline.

## Versión 1.29.1 — Créditos enlazados

Los editores individual, masivo y de pendientes ofrecen selectores de guionistas/dibujantes conocidos, sin impedir texto libre ni coautorías (separadas por punto y coma). Los botones de guion, dibujo y portada documentada abren la ficha del creador en un diálogo superpuesto; Volver conserva la historieta o formulario anterior. La vista de consulta superpuesta muestra las obras sin navegar a otra historieta; desde Aracnopedia se conservan los enlaces directos. El debut gráfico es el primer dibujo publicado del personaje, sea portada o interior, con el tipo de crédito explícito. No se confunde con el primer relato interior, el inicio de etapa regular o la primera obra documentada de la colección. No se deduce un debut absoluto de una bibliografía parcial.

## Versión 1.29.2 — Wrapped estable

Más → Mi Wrapped pasa a ser una opción permanente para todos los perfiles locales y autenticados. Ya no requiere activar un enlace especial ni guardar una preferencia experimental; las marcas antiguas se ignoran. Conserva la protección durante los cambios de perfil, la tarjeta, los recuentos acumulados, la fecha y la exportación local. No cambia la biblioteca ni sus permisos.

## Versión 1.29.3 — Mi año en viñetas

La opción permanente Más → Mi año en viñetas sustituye el nombre inglés de la función en el menú, diálogo, accesibilidad y título de compartir. El archivo PNG utiliza un nombre en español sin tildes. Se conserva el título de la tarjeta Un año entre telarañas, su diseño y los recuentos. Los identificadores internos del módulo se mantienen por compatibilidad.

## Versión 1.29.4 — Mi año arácnido

La función de balance acumulado se llama Mi año arácnido, un nombre que abarca historietas, películas, videojuegos y series animadas. Se actualizan menú, diálogo, accesibilidad, título al compartir y nombre del PNG. Se conserva la tarjeta Un año entre telarañas, su diseño y sus cálculos.


## Versión 1.29.7 — Pegar texto

En Mis historietas → Pegar ficha, el botón Pegar texto lee el portapapeles mediante una acción explícita. Si ya hay otro texto, pide confirmación antes de reemplazarlo. Si el navegador no permite la lectura, ofrece el pegado manual. La vista previa debe revisarse antes de registrar; no se guarda ni modifica ninguna historieta al pegar.


## Versión 1.29.8 — Verificación documental de Forum #227

GCD y Marvel Database identifican Petey (#5.3) como Tierra-77640. GCD clasifica #5.4 como mainstream; la retrospectiva remite a continuidad principal, pero la Tierra numérica de su encuadre no está explícitamente verificada. Se documenta la hipótesis Tierra-616 sin alterar la referencia sin determinar ni crear apariciones canónicas a partir de alusiones paródicas. Se contrastaron los vínculos de personajes y el índice automático de guionistas y dibujantes; se conserva el desbloqueo por lectura.


## Versión 1.29.13 — Protección de la biblioteca local

Al abrir Aracnoteca se solicita almacenamiento persistente cuando el navegador lo permite. Las lecturas de IndexedDB esperan a que termine la transacción; la app guarda por perfil un control local de recuentos y avisa cuando una lectura devuelve menos registros que el último guardado. No permite exportar una biblioteca detectada como incompleta. Si el perfil de Google presenta esta alerta, se suspende la sincronización normal y solo se recupera desde una copia remota que supera el control de recuentos; los datos locales y remotos se conservan cuando no es posible confirmar una recuperación segura. El navegador puede rechazar el almacenamiento persistente; mantener respaldos externos sigue siendo necesario.


## Versión 1.29.14 — Germán Peralta

Aracnopedia → Dibujantes incorpora una biografía rosarina sin spoilers y tres referencias verificadas: Agents of S.H.I.E.L.D. (2016) #5 (dibujo interior y tintas), Spider-Man Noir (2025) #2 y Amazing Spider-Man (2025) #31/LGY #995 (portadas variantes). Se diferencian fecha de venta y año editorial; se documentan los UPC de las variantes y la reedición española de Agents #5. Bibliografía parcial, sin certificar debut absoluto. Venom #255 se menciona como crédito relacionado pendiente de comprobar la presencia gráfica de Spider-Man en la variante. La adquisición del número no implica poseer la variante. No agrega compras, historietas propias ni lecturas; preserva la sincronización y la caché offline.

## Versión 1.30 — Bibliografía arácnida independiente
El objetivo es una enciclopedia de todas las contribuciones arácnidas, adquiridas o no. `creator-index.js` incorpora créditos por número de índices secundarios de Amazing Spider-Man, Web of Spider-Man, Ultimate Spider-Man y anuales; aún requieren comprobación individual y no son exhaustivos. `creators.js` conserva créditos específicos, fuentes y aportes locales sin sustituir el índice público. Se separan números indexados de números en la colección, con agrupación por serie y orden por cantidad indexada. No modifica datos privados, lecturas ni compras. Las fuentes pueden contener spoilers; la interfaz solo muestra metadatos editoriales. Las variantes requieren confirmar la edición física.
