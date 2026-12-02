# Aracnoteca 1.0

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
