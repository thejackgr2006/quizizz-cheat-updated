# Cómo contribuir a Practice Lens

[English](../CONTRIBUTING.md)

Puedes enviar reportes y pull requests en inglés o en español.

## Reportar un problema

Usa una [plantilla de reporte o sugerencia](https://github.com/thejackgr2006/quizizz-cheat-updated/issues/new/choose). Para reportar un fallo, incluye la versión del userscript y del navegador, el tipo de pregunta, el mensaje del panel y un enlace público de práctica que permita reproducirlo. Si el caso original contiene datos privados, comparte un ejemplo inventado. Evita incluir credenciales, información de estudiantes o códigos de clase.

## Proponer un cambio

1. Haz un fork del repositorio, clónalo y crea una rama para tu cambio.
2. Con Node.js 24 o superior, ejecuta `npm ci`. Edita el código en `src/` y actualiza `README.md` y `README.es.md` si cambia algo que verá el usuario.
3. Ejecuta `npm run check`. Si editaste el script, incluye en el commit los archivos generados en `dist/` y `scripts/tampermonkey-alternative-method.js`.
4. Abre un pull request con el problema, la solución y lo que probaste. Usa datos inventados en las pruebas automatizadas y cuestionarios públicos de práctica individual en las pruebas manuales.

Los checks se ejecutan en cada push y pull request. `npm run test:live` comprueba por separado el servicio de cuestionarios públicos. El proyecto usa la [licencia GPL-3.0-or-later](../LICENSE).
