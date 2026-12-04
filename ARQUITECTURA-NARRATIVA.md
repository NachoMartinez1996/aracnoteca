# Arquitectura documental y narrativa — Aracnoteca 1.26

## Contrato de investigación
El catálogo personal (IndexedDB, Firebase, respaldo JSON) no cambia de esquema. El contenido editorial se mantiene en `narrative.js`, objeto `window.ARACNOTECA_DOCUMENTARY` con `schemaVersion: 1`, `issues` y `characters`. La investigación puede entregar JSON independiente con esa estructura; se sustituye únicamente el objeto de datos, no el motor que le sigue. No copiar el respaldo privado al repositorio.

Cada referencia es una lista de cuatro elementos: serie original, año de inicio de la serie (no año del número), número original como texto, Tierra como texto. Ejemplo: `["Amazing Fantasy", 1961, "15", "616"]`. No usar Legacy como clave de referencia. Los títulos y años se deben ajustar a los registros del catálogo. Las correcciones que cambien la identidad de una historieta requieren revisión independiente.

## Historietas
Cada elemento de issues:
- ref: referencia completa.
- bibliography: campos verificados de tipo texto (title, year, onSaleDate en AAAA-MM-DD, onSaleSource, arc, writer, artist, inker, colorist). Solo datos sin spoilers; no alterar claves ni traducciones personales.
- bibliographicNotes: observaciones bibliográficas sin spoilers.
- narrativeNotes: resumen original y breve, limitado estrictamente al contenido del número, sin adelantar otros números.
- sources: URL bibliográficas públicas, sin etiquetas que adelanten contenido. No inventar fuentes.

Los datos verificados se superponen solo en la vista, sin sobrescribir los datos personales. Las notas personales y las anteriores observaciones narrativas se conservan. En Compras se muestran únicamente datos bibliográficos; adquirir no equivale a leer.

## Personajes
Cada elemento de characters:
- id: identificador estable; conservar los identificadores canon: existentes para evitar duplicados. Para otros personajes usar un identificador único que distinga versiones por Tierra.
- earth: Tierra del personaje.
- replaceLegacy: true cuando la ficha esté migrada completamente al sistema de hechos condicionados; evita heredar descripciones antiguas sin condiciones.
- appearances: referencias de historietas en que aparece el personaje. No confundir una mención con una participación; verificar.
- facts: lista en orden de evolución editorial. Cada hecho contiene requires (lista no vacía de referencias completas; todas deben estar leídas), patch (opcional, cambios de perfil), text (opcional, acontecimiento conocido), sources (fuentes verificadas; no se muestran anticipadamente).
- Campos de patch admitidos: name, alias, kind, summary, status, debut, relationships, powers; todos textos. Incluir name en hechos iniciales que permitan identificar al personaje. No indicar estado vivo/fallecido si no se conoce. No usar alias o nombre civil antes de la revelación. Un hecho posterior que reemplace un alias o condición debe aparecer después del hecho anterior en la lista. El debut editorial absoluto debe distinguirse de la primera aparición registrada; no afirmar sin fuente.
- Ejemplo de requisito múltiple: requires: [refA, refB]. No se infiere que leer un número posterior desbloquea números previos.

Para las fichas migradas la descripción documental no se edita desde la ficha personal: se pueden añadir notas y vínculos manuales, que no desbloquean por sí solos hechos documentados. Las fichas manuales y las fichas heredadas mantienen su editor. Los vínculos canónicos y manuales se combinan; no se pierden apariciones al publicar una actualización.

## Revisión
Investigar números registrados y pendientes de compra. Verificar datos bibliográficos, apariciones y hechos contra fuentes específicas del número, preferentemente fuentes primarias e índices fiables. No usar biografías completas sin rastrear el número de revelación. Reportar cobertura y dudas sin narrar spoilers al usuario. No publicar información personal, ni afirmar exhaustividad sin comprobación.

Prueba piloto: Foswell, basada en las observaciones ya registradas, no en una investigación externa nueva. Queda por auditar los perfiles heredados, los datos bibliográficos y sus posibles adelantos. El motor exige propiedad y lectura exactas; si se desmarca o retira una historieta, vuelve a ocultar los hechos correspondientes. No hay protección frente a inspección deliberada de archivos públicos o respaldos. La base se descarga con el service worker y funciona sin conexión una vez instalada la versión.

## Regla permanente de incorporación

Aplicar [AGENTS.md](AGENTS.md) en toda nueva adquisición o ficha pendiente. Los relatos parciales de un anual se distinguen mediante número.orden interno, con lectura independiente. No se registra el número completo si no se posee. Ejemplo: 5.3 y 5.4 corresponden a la tercera y cuarta pieza del anual #5; no son numeraciones editoriales. Si no se puede confirmar Tierra, usar `sin determinar` y abstenerse de ligar hechos canónicos.
