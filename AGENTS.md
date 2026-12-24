# AGENTS.md — reglas permanentes de Aracnoteca

Antes de incorporar, investigar, editar o recomendar historietas, leer README.md y ARQUITECTURA-NARRATIVA.md. Esta regla se aplica a cualquier sesión, conversación o colaborador.

## Incorporaciones y control de spoilers

- Toda adquisición confirmada o pendiente debe contar con identificación bibliográfica por historieta original (serie, año de inicio, número, Tierra, título, fechas, créditos, arco y Legacy solo cuando corresponda), edición física y fuentes específicas verificadas.
- Incluir observaciones bibliográficas sin spoilers, resumen narrativo propio limitado a lo efectivamente leído en ese número, personajes relevantes con versión por Tierra, apariciones y hechos (identidades, relaciones, poderes, cambios, muertes), cada uno ligado a la referencia exacta que lo revela. Distinguir debut editorial absoluto de primera aparición en la colección. No deducir ni inventar datos.
- Guardar la investigación narrativa en narrative.js según el contrato documental; los hechos deben requerir la propiedad y lectura exactas de cada historieta. Los spoilers no deben aparecer en chat, ficha sin leer, búsquedas, pendientes ni perfiles anticipados. No convertir menciones, parodias o recuerdos de otros números en nuevas apariciones canónicas.
- Revisar duplicados y correspondencias de ediciones; no confundir número argentino/español con el original ni comprar/leer por inferencia. No registrar como completo un anual del que solo se posee material parcial. Para historias independientes dentro de un número, usar identificador interno número.orden (por ejemplo 5.3), aclarar el número impreso y documentar el orden original, sin asignar Legacy. Usar una Tierra explícitamente sin determinar si no hay evidencia.
- Añadir fichas importables a fichas.json sin cambiar progreso, compras o datos privados; la base documental debe actualizarse también para registros que ya fueron importados. Mantener respaldo y sincronización compatibles. El repositorio es público: no subir datos personales ni respaldos privados.
- No dar por terminada una investigación incompleta: declarar datos, apariciones y hechos pendientes de comprobación, fuentes consultadas y límites. Verificar los cambios en GitHub; cuando se modifiquen recursos precacheados actualizar sus versiones y el service worker. No afirmar que una publicación o prueba de interfaz se completó si no se verificó.

## Otros medios
Las series animadas se mantienen en animated.js, con Tierra y datos de emisión verificados. Registrar únicamente progreso de visionado por emisión y temporada, sin resúmenes narrativos ni desbloqueos de la enciclopedia de historietas. No cambiar identificadores estables de episodios; documentar diferencias de numeración y recuentos parciales. Conservar seriesSeen en respaldo, sincronización y caché offline.

## Investigaciones importables (1.28)
Para investigaciones solicitadas a partir de un respaldo personal, entregar un JSON independiente con schemaVersion 1, issues y characters, según ARQUITECTURA-NARRATIVA.md. No publicar el respaldo ni modificar marcas de lectura. Usar IDs estables, fechas y hechos condicionados; si se migra un perfil, aportar la secuencia completa. Revisar límites de tamaño y cobertura.

## Aracnopedia de creadores
El alcance de la Aracnopedia de creadores es universal para las obras arácnidas: no depende de la colección personal. Investigar guionistas y dibujantes de todas las series, anuales, cruces, apariciones y variantes; separar los créditos interiores de los de portada. Mantener biografías sin spoilers, fuentes, hitos y bibliografías públicas en creators.js y creator-index.js; identificar índices secundarios sin contraste individual y no declarar cobertura completa sin verificación. La adquisición y la lectura son estados independientes de la referencia editorial; poseer un número no prueba poseer una variante. Los créditos locales y documentales se indexan automáticamente, sin publicar datos de propiedad ni lectura. Distinguir dibujo interior, portadas y primer trabajo en la colección frente a debut absoluto.

El debut gráfico de Spider-Man es la primera representación publicada por el dibujante, sea portada o interior; especificar el tipo y distinguir otros hitos. Nunca inferir el debut absoluto de una lista parcial.
