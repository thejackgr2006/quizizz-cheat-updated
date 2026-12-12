<h1><img src="docs/practice-lens-cover.png" width="900" alt="Practice Lens"></h1>

**Repasa cuestionarios públicos de Wayground (antes Quizizz) con Practice Lens, un userscript para Tampermonkey que resalta las respuestas disponibles.**

[English](README.md) · **Español**

[![Pruebas en GitHub Actions](https://github.com/thejackgr2006/quizizz-cheat-updated/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/thejackgr2006/quizizz-cheat-updated/actions/workflows/ci.yml)
[![Última versión](https://img.shields.io/github/v/release/thejackgr2006/quizizz-cheat-updated)](https://github.com/thejackgr2006/quizizz-cheat-updated/releases/latest)
[![GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-256347)](LICENSE)

## Instalar y empezar

1. Instala [Tampermonkey](https://www.tampermonkey.net/) desde la tienda oficial de tu navegador.
2. Descarga `quizizz-cheat.user.js` de la [última versión](https://github.com/thejackgr2006/quizizz-cheat-updated/releases/latest). En el panel de Tampermonkey, crea un script, reemplaza el código de ejemplo con el contenido del archivo descargado y guarda.
3. Abre un [cuestionario público en modo de práctica individual](https://wayground.com/join/quiz/5dd7238a077ddb001b22d6bc/start?studentShare=true) y empieza la práctica. Busca el panel **Practice Lens** abajo a la derecha. Las respuestas disponibles se muestran con un borde verde.

Si abres el script con la práctica ya iniciada, pega el enlace original del cuestionario o su ID de 24 caracteres y pulsa **Cargar cuestionario**. Usa **×** para cerrar el panel y quitar el resaltado.

El panel aparece en español si tu navegador está en español y en inglés para otros idiomas. Si ya tenías una versión anterior, reemplaza el código en esa entrada de Tampermonkey o elimínala antes de instalar la nueva para evitar que se ejecuten ambas.

> Si el panel no aparece en un navegador basado en Chromium, consulta la [guía de Tampermonkey para permitir userscripts](https://www.tampermonkey.net/faq.php?locale=en&q=Q209) y vuelve a cargar el cuestionario.

## Compatibilidad

| Escenario | Compatibilidad |
| --- | --- |
| Práctica individual pública con preguntas de opción única | Verificada en Wayground |
| Selección múltiple y opciones con imágenes compatibles | Cubiertas por pruebas automatizadas |
| Cuestionarios privados, sesiones de clase y modo Test | Fuera del alcance |
| Respuestas abiertas, encuestas, arrastrar y soltar, y enunciados de solo imagen | Sin soporte |

Practice Lens usa las respuestas que Wayground ofrece para cada cuestionario. Debes usar el enlace del cuestionario. El panel avisa cuando faltan datos o cuando no puede identificar una opción con seguridad. Consulta el [registro de validación y la captura de la práctica](docs/VALIDATION.md) para ver lo que se probó.

## Desarrollo

Usa Node.js 24 o superior y npm.

```sh
npm ci
npm run check
```

Los checks verifican los tipos de TypeScript, compilan el userscript y prueban el panel y la identificación de respuestas. Ejecuta `npm run test:live` para comprobar por separado el servicio de cuestionarios públicos.

[Guía para contribuir](docs/CONTRIBUTING.es.md) · [Reportar un problema o sugerir un cambio](https://github.com/thejackgr2006/quizizz-cheat-updated/issues/new/choose) · [Historial de cambios](CHANGELOG.md)

## Mantenimiento y créditos

**Practice Lens** es mantenido por [@thejackgr2006](https://github.com/thejackgr2006). Se basa en [Quizizz-cheat, de gbaranski y sus colaboradores](https://github.com/gbaranski/quizizz-cheat), y conserva los avisos originales y el historial de Git. El proyecto utiliza la licencia [GPL-3.0-or-later](LICENSE) y es independiente de Wayground.
