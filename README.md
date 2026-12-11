# Quizizz / Wayground helper — v2

Actualización comunitaria de [gbaranski/quizizz-cheat](https://github.com/gbaranski/quizizz-cheat).
Resalta en verde las respuestas de opción única (MCQ) y múltiple (MSQ) que un
cuestionario accesible proporciona. Compatible con los dominios Quizizz y Wayground.

## Instalación y uso

### Tampermonkey

1. Instala [Tampermonkey](https://www.tampermonkey.net/) desde su tienda oficial.
2. Crea un userscript y copia el contenido completo de
   [`dist/quizizz-cheat.user.js`](dist/quizizz-cheat.user.js), usando **Raw** para copiarlo.
   Guarda el script. No necesita jQuery ni descargar código adicional al ejecutarse.
3. Abre el enlace de un cuestionario público de Wayground, antes de empezar la práctica.
   Aparecerá un panel abajo a la derecha y el cuestionario se cargará automáticamente.
4. Empieza la práctica. La respuesta disponible se resalta con un borde verde.

Si ya estás dentro de una partida, pega el enlace original del cuestionario (o su
ID de 24 caracteres) en el panel y pulsa **Cargar cuestionario**. Un código de sala
no es un ID de cuestionario. Cierra el panel con **×** para detenerlo y quitar el resaltado.

### Consola, sin extensión

Abre [`dist/bundle.js`](dist/bundle.js), pulsa **Raw** y copia el archivo completo
en la consola de la pestaña de tu práctica de Wayground/Quizizz. Después usa el panel.
También puedes cargar el bundle publicado:

```js
fetch('https://raw.githubusercontent.com/thejackgr2006/quizizz-cheat-updated/master/dist/bundle.js')
  .then(response => {
    if (!response.ok) throw new Error(`No se pudo cargar el script: HTTP ${response.status}`);
    return response.text();
  })
  .then(source => (0, eval)(source))
  .catch(error => console.error(error.message));
```

Algunas políticas del navegador o del sitio impiden la carga remota de scripts.
En ese caso utiliza el userscript o copia el bundle completo.

Práctica pública utilizada para la comprobación de la API:
[KONSEP WILAYAH DAN TATA RUANG — 25 preguntas](https://wayground.com/join/quiz/5dd7238a077ddb001b22d6bc/start?studentShare=true).

## Qué cambió

- Se reemplazó la API antigua de salas por `GET /_api/main/quiz/{quizId}` en el dominio actual.
- Se eliminó la dependencia de `__vue__`, `$store` y rutas internas de Vue.
- Se identifica la pregunta por su contenido y las opciones por su texto, imagen o ID,
  para soportar el orden aleatorio de las respuestas y los atajos del teclado.
- Se maneja la navegación de la aplicación, la ejecución repetida y la limpieza al cerrar.
- Los errores HTTP, permisos insuficientes, datos incompletos y fallos de red aparecen
  en el panel; se puede reintentar sin recargar la página.
- Se reemplazaron Webpack y la ofuscación por un build legible con esbuild.
- Se añadió verificación de TypeScript, pruebas automatizadas y GitHub Actions.

## Alcance y límites

Se necesita el enlace del cuestionario y que su API permita leer preguntas y respuestas.
Los cuestionarios privados o que oculten las respuestas pueden no funcionar. Esta versión
no recupera respuestas que el servidor no entrega ni obtiene el cuestionario a partir
de un código de sala. No utiliza el método antiguo de responder por otros participantes.

El resaltado admite preguntas MCQ/MSQ con enunciado de texto y opciones de texto o imagen.
No interpreta preguntas abiertas, encuestas, arrastrar y soltar ni enunciados formados
solo por imágenes. Si encuentra opciones o preguntas ambiguas, no las marca.
Los modos de clase en vivo y Test no se consideran verificados por las pruebas de práctica.

La API interna y la interfaz de Wayground pueden cambiar. El estado comprobado y sus
límites se registran en [`docs/VALIDATION.md`](docs/VALIDATION.md).

## Desarrollo

Requiere Node.js 24 o superior y npm.

```sh
npm ci
npm run check
npm run test:live
```

`check` comprueba tipos, genera los archivos distribuibles y ejecuta las pruebas de
lógica y del bundle dentro de un DOM simulado. `test:live` consulta un cuestionario
público real; requiere conexión y comprueba la API, no una partida de clase en vivo.

`npm run build` genera `dist/bundle.js`, `dist/quizizz-cheat.user.js` y
`scripts/tampermonkey-alternative-method.js`. Los dos userscripts son equivalentes.
Consulta [`CONTRIBUTING.md`](CONTRIBUTING.md) para contribuir o reportar un fallo.

## Créditos y licencia

Basado en el trabajo de **gbaranski** y los colaboradores del proyecto original.
Se conservan su historial y el archivo [`LICENSE`](LICENSE): GPL-3.0, con la opción
de versiones posteriores indicada por las cabeceras originales. La declaración
anterior de `ISC` en `package.json` se corrigió para coincidir con esas cabeceras.
