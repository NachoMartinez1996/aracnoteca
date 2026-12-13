# Hoja de ruta PWA — aracnoteca

## Revisión PWA del 13/12/2026 · 1.29.10

- [x] Los textos pegados y las altas o ediciones de fichas admitidas se recuperan por perfil. Se limpia la vista previa al cambiar de usuario. Las reglas propuestas exigen incrementar la revisión de la biblioteca de a una.
- [x] Pruebas locales con datos ficticios. Biblioteca local, fusión, cancelación, rechazo y recarga en Chromium. El emulador verificó aislamiento y revisión de la biblioteca.
- [x] Guía común v1.1, versión visible, caché y novedades comprobadas. En Chromium se probaron los tres temas, la copia de enlace e invitación, los enlaces de contacto sin envío, teclado y foco del diálogo, reapertura sin red y actualización fallida y pospuesta.
- [ ] Instalar en Android e iOS y validar orientación, zoom, lector de pantalla, compartir y apertura de canales externos. Verificar la sincronización entre dispositivos con perfiles de ensayo antes de publicar reglas.

Los resultados corresponden a la rama de trabajo. La revisión no modifica las reglas ni los datos de producción.

## Antecedentes del 13/12/2026
- [x] Guía común, comprobación estática y versión visible corregida.
- [x] Evidencia de código: Respaldo e IndexedDB por perfil, fusión de biblioteca y estado de sincronización existentes; verificar restauración, conflictos, y añadir pruebas funcionales de biblioteca.
