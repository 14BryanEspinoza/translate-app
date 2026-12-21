# TranslateApp — Traductor de idiomas

[![CI](https://github.com/14BryanEspinoza/translate-app/actions/workflows/ci.yml/badge.svg)](https://github.com/14BryanEspinoza/translate-app/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Traductor en línea construido con **React 19**, **Vite 7**, **TypeScript** estricto y **Tailwind CSS v4**: 15 idiomas, debounce con cancelación de requests, swap real de idiomas, copiado con feedback, lectura en voz alta cancelable, temas claro/oscuro, historial reciente e idiomas persistidos en la URL. Errores tipados validados con **Zod**. Interfaz en español y responsive mobile-first.

![Preview](public/og-image.png)

---

## 🌐 Demo en vivo

**<https://translate-app-two-ochre.vercel.app/>**

Despliegue en **Vercel** mediante integración Git: producción desde `main` y previews automáticos en cada pull request. El proyecto se importa una vez desde el dashboard de Vercel; no requiere secretos de deploy en GitHub Actions.

---

## 🚀 Inicio rápido

```bash
pnpm install   # instalar dependencias
pnpm dev       # desarrollo local → http://localhost:5173
pnpm preview   # previsualizar el build
```

**Verificación** — todos los checks deben pasar en `0`:

```bash
pnpm format:check && pnpm lint && pnpm check && pnpm test && pnpm build && pnpm smoke
```

| Comando             | Resultado esperado                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check` | 0 archivos sin formatear                                                                                                |
| `pnpm lint`         | 0 errores                                                                                                               |
| `pnpm check`        | `tsc -b`: 0 errores                                                                                                     |
| `pnpm test`         | 85 tests con Vitest (lógica en Node + UI en happy-dom)                                                                  |
| `pnpm build`        | `dist/` con ~298 kB de JS (~91 kB gzip)                                                                                 |
| `pnpm smoke`        | flujo completo en Chrome headless + axe-core WCAG 2.2 A/AA y árbol de accesibilidad en tema claro y oscuro, sin errores |

| Comando adicional | Uso                                                          |
| ----------------- | ------------------------------------------------------------ |
| `pnpm lint:fix`   | `eslint . --fix`                                             |
| `pnpm format`     | `prettier --write .`                                         |
| `pnpm test:watch` | Vitest en modo watch                                         |
| `pnpm lighthouse` | Lighthouse CI sobre el build con budgets de a11y, SEO y peso |
| `pnpm commitlint` | Validar un mensaje de commit contra Conventional Commits     |

> **Node `^22.22.3 || ^24.16.0 || >=26.3.0`** (declarado en `engines`; `.nvmrc` fija 24.16.0), **pnpm 11.21.0** (`packageManager`).
> `pnpm smoke` usa Chrome instalado en el sistema; en una instalación fuera del `PATH`, pasar `CHROME_PATH`.

---

## 🎯 Alcance

Es una aplicación de práctica de frontend, no un producto. Lo siguiente es **intencional**, no un pendiente:

| Punto                | Estado real                                                                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Datos**            | Las traducciones se piden directo a la API pública de **MyMemory** desde el navegador; no hay backend ni proxy.                                                                                           |
| **Origen**           | Reto tipo Dev Challenge. El selector "Detect Language" del diseño original se eliminó porque no tenía comportamiento real.                                                                                |
| **Estado**           | Idiomas, tema e historial reciente (máximo 10) se guardan solo en este navegador; los idiomas también viajan en `?from=&to=`. Al recargar se restauran.                                                   |
| **Límite**           | 500 caracteres por traducción, con contador visible y truncado al hacer swap.                                                                                                                             |
| **Tests**            | Vitest sobre lógica pura (`node`) y hooks/UI (`happy-dom` + Testing Library), smoke en Chrome headless contra el build (flujo, axe-core y árbol de accesibilidad) y Lighthouse CI. Sin E2E ni Playwright. |
| **Fuera de alcance** | Astro, PWA y service worker, backend/API proxy, i18n con framework, detección automática de idioma y sincronización del historial entre dispositivos.                                                     |
| **Idioma**           | UI, metadata y README en español (`lang="es"`); código, configuración y commits en inglés.                                                                                                                |

---

## ✨ Características

- **15 idiomas tipados** — catálogo con códigos ISO 639-1 y nombres en español; el tipo `LanguageCode` impide valores inválidos de los selects y el estado arranca en `en → es`.
- **Persistencia local** — los idiomas se sincronizan con `?from=&to=` y `localStorage`; el tema claro/oscuro y el historial reciente también se guardan solo en el navegador. Nada se envía a un backend propio.
- **Tema claro/oscuro** — toggle accesible con `aria-pressed`, tokens de color AA para ambos temas, `color-scheme` sincronizado y preferencia persistida.
- **Historial reciente** — hasta 10 traducciones con deduplicación por `texto|origen|destino`; cada entrada se puede restaurar, borrar o limpiar por completo.
- **Cache de traducciones** — resultados exitosos por `texto|origen|destino` en memoria, para evitar requests repetidas al volver sobre un texto ya traducido.
- **Debounce con cancelación** — espera 400 ms tras la última tecla, aborta la request anterior con `AbortController` y descarta respuestas viejas por token; el botón **Traducir** adelanta el envío sin esperar el debounce.
- **Swap real** — intercambia idioma origen y destino y mueve la traducción al campo de entrada (recortada a 500 caracteres) para traducir de vuelta.
- **Cliente con Zod** — la respuesta de MyMemory se valida con un schema de Zod; `res.ok`, cuota (`quotaFinished`, 403, 429), JSON inválido y fallos de red se convierten en errores tipados (`http`, `network`, `quota`, `invalid-response`, `aborted`).
- **Mensajes en español y reintento** — cada error se mapea a un mensaje neutro; el estado de error muestra "Reintentar" y mantiene `role="alert"`.
- **Copiar y escuchar** — copiado al portapapeles con feedback "Copiado" durante 2 segundos (o "No se pudo copiar"), y lectura con `speechSynthesis` fijando el `lang` del panel; la lectura se puede detener con un botón propio y ambos controles se deshabilitan cuando no hay texto.
- **Privacidad y créditos** — footer con aviso de que las traducciones se envían a la API pública de MyMemory, nota de que el historial es local y créditos del reto y del autor.
- **Atajos sin red** — texto vacío limpia la salida y el estado fija sin request; si origen y destino coinciden, el texto se copia tal cual.
- **Estados accesibles** — `aria-busy` en el panel de salida, `role="status"` para "Traduciendo…", `role="alert"` para errores y `aria-describedby` entre el error, el contador y el textarea.
- **Tailwind CSS v4 (CSS-first)** — tokens en `@theme` (`canvas`, `surface`, `line`, `active`, `accent`, `accent-soft`, `accent-deep`, `ink`, `ink-muted`, `danger`, `on-accent`); sin `tailwind.config.js`.
- **Calidad de código** — TypeScript strict (0 `any`), ESLint con `eslint-plugin-jsx-a11y` y Prettier con plugin de Tailwind, alias `@/`, Husky + lint-staged, **commitlint** y CI con smoke y budget de Lighthouse.

---

## ♿ Accesibilidad

- **Landmarks y jerarquía** — `<header>` con logo, `<main>`, `<section>` para el historial y `<footer>`; un único `<h1>` ("Traductor de idiomas") y cada panel es una `<section>` con `aria-label`.
- **Formulario etiquetado** — selects y textareas tienen `<label>` asociado por `htmlFor` (visible solo para lectores) y los iconos son `aria-hidden` con botones que declaran su acción (`"Copiar traducción"`, `"Escuchar texto original"`, `"Detener lectura…"`…).
- **Foco visible** — `focus-visible` con outline de 2 px (`accent-soft`) y offset en todos los controles; verificado por teclado en el orden `tema → select → swap → textarea → copiar → escuchar → Traducir → destino → historial`.
- **Objetivos táctiles de 44 px** — botones, selects e iconos cumplen `min-h-11` / `min-w-11`; sin excepciones medidas.
- **Contraste medido sobre los tokens reales** — tema oscuro: blanco sobre `canvas` `#101624` → **18.07:1** (AAA), sobre `surface` `#232637` → **14.96:1** (AAA); `ink-muted` `#9a9a9a` → **6.42:1** / **5.32:1** (AA); outline de foco `#6e98e6` → **6.28:1** / **5.20:1**; botón principal `#273fa9` → **8.86:1**; error `#fca5a5` sobre `canvas` → **9.52:1**. Tema claro: `ink` `#101624` sobre `canvas` `#f5f7fb` → **16.85:1** y sobre blanco → **18.07:1**; `ink-muted` `#4a5266` → **7.28:1** / **7.81:1**; error `#b42318` → **6.13:1** / **6.57:1**; foco `#2f5fdd` → **5.15:1** / **5.52:1**; texto del botón `#ffffff` sobre `#16328f` → **11.13:1**.
- **Idioma del contenido** — cada textarea declara `lang` con su idioma real (`en` o `es`) y la salida se actualiza al cambiar de idioma.
- **Tema accesible** — toggle con `aria-pressed`, `color-scheme` sincronizado y persistencia; ambos temas se auditan con axe-core en el smoke.
- **Auditoría automatizada** — `pnpm smoke` ejecuta **axe-core** con las reglas WCAG 2.2 A/AA en tema oscuro y claro, y valida el **árbol de accesibilidad** de Chromium (roles `heading`/`textbox`/`combobox`/`button`, nombres accesibles en ambos textareas y una live region `polite` para anunciar la traducción).
- **Límite conocido** — este entorno Linux headless no permite ejecutar NVDA ni VoiceOver; la cobertura automatizada valida estructura, nombres y contraste, pero no reemplaza una prueba manual con lector de pantalla real.
- **Movimiento reducido** — `prefers-reduced-motion` desactiva animaciones, transiciones y `scroll-behavior`.
- **Sin scroll horizontal** de 320 a 1440 px (verificado en Chromium).
- **Lighthouse** — accesibilidad **1.0**, SEO **1.0**, best practices **1.0**.

---

## ⚡ Performance

| Optimización              | Implementación                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Peso del bundle**       | JS ~298 kB sin comprimir (~91 kB gzip) + CSS ~12.0 kB (~3.6 kB gzip); un solo chunk                                             |
| **Fondo optimizado**      | La imagen de fondo se sirve con `image-set`: AVIF ~4.2 kB → WebP ~7.1 kB → JPEG de respaldo, en vez de un único JPEG de ~164 kB |
| **Debounce + abort**      | Se evita una request por tecla y se cancela la anterior al cambiar input o desmontar                                            |
| **Cache de traducciones** | Los resultados exitosos se reutilizan por `texto\|origen\|destino`, incluso al restaurar una entrada del historial              |
| **Sin fuentes externas**  | Tipografía del sistema (Arial/Helvetica); cero peticiones a CDNs                                                                |
| **Sin reflow**            | CLS **0**; contenedor `min-h-dvh`, sin CLS por carga de fuentes ni imágenes que empujen contenido                               |
| **Budget en CI**          | Lighthouse falla si accesibilidad o SEO bajan de 1, best practices de 0.95, CLS de 0.05 o el script supera 320 kB               |
| **Medición local**        | Performance **93**, LCP 2.7 s, CLS 0 y TBT 220 ms con server local sin compresión                                               |

---

## 📁 Estructura del proyecto

```text
src/
├── assets/              # logo, iconos SVG, fondo AVIF/WebP/JPEG
├── components/
│   ├── btnTraductor/    # botón "Traducir"
│   ├── card/            # panel de solicitud / respuesta
│   ├── footer/          # privacidad de MyMemory, créditos y nota de historial local
│   ├── history/         # historial reciente: restaurar, borrar y limpiar
│   ├── nav/             # selects de idiomas y swap
│   ├── options/         # copiar, escuchar y detener con feedback
│   ├── textBox/         # textarea, label y contador
│   └── theme-toggle/    # toggle de tema claro/oscuro
├── hooks/               # useTranslation (estado, debounce, abort, swap, historial) y useTheme
├── lib/                 # languages, translate, error-messages, debounce, cache, historial, preferencias y tema
├── test/                # setup de Vitest (jest-dom) y test de metadata
├── App.tsx              # shell, header, paneles, historial y footer
├── App.test.tsx         # integración de la interfaz
├── index.css            # Tokens de Tailwind CSS v4, temas y base
└── main.tsx             # Punto de entrada
public/
├── favicon.ico
├── og-image.png         # 1440×900: imagen social y del README
└── robots.txt
scripts/
├── lighthouse.mjs       # runner de Lighthouse CI
└── smoke.mjs            # smoke de navegador por CDP contra el build
.github/workflows/
└── ci.yml               # validate (con smoke) + lighthouse
vercel.json              # Deploy en Vercel: build, headers y cache
```

---

## 📦 Datos y metadata

| Archivo                          | Contenido                                                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/languages.ts`           | 15 idiomas con código ISO 639-1, nombres en español, defaults y helpers de validación                                                   |
| `src/lib/translate.ts`           | Endpoint de MyMemory, schema Zod, `TranslateError` tipado y `translateText`                                                             |
| `src/lib/error-messages.ts`      | Mensajes en español neutro por código de error                                                                                          |
| `src/lib/debounce.ts`            | `debounce` tipado con `cancel()`                                                                                                        |
| `src/lib/translation-cache.ts`   | Cache en memoria por `texto                                                                                                             | origen | destino` |
| `src/lib/history.ts`             | Historial validado con Zod, máximo 10 entradas y deduplicación por texto e idiomas                                                      |
| `src/lib/language-preference.ts` | Idiomas desde `?from=&to=` y `localStorage`, con fallback a los defaults                                                                |
| `src/lib/theme.ts`               | Tema claro/oscuro, persistencia y `color-scheme`                                                                                        |
| `src/hooks/useTranslation.ts`    | Estado único (`source`, `target`, `inputText`), debounce 400 ms, abort, swap, cache, reintento e historial                              |
| `src/hooks/useTheme.ts`          | Estado del tema y toggle persistido                                                                                                     |
| `index.html`                     | Título, descripción, canonical, Open Graph (`og:url`/`og:image` absolutas), Twitter Card y `og:image` con dimensiones reales (1440×900) |
| `public/og-image.png`            | Imagen social y del README                                                                                                              |

---

## 🔧 Stack

| Herramienta               | Versión | Uso                                               |
| ------------------------- | ------- | ------------------------------------------------- |
| React                     | 19.1.0  | Interfaz de usuario y estado                      |
| TypeScript                | 5.8.3   | Tipado estricto (`tsc -b`)                        |
| Vite                      | 7.0.5   | Servidor de desarrollo, bundler y preview         |
| Tailwind CSS              | 4.3.5   | Utility-first y design tokens vía `@theme`        |
| Zod                       | 4.6.7   | Validación de la respuesta de MyMemory            |
| Vitest                    | 5.1.2   | Tests unitarios y de UI                           |
| happy-dom                 | 21.0.4  | Entorno DOM para los tests de hooks y componentes |
| Testing Library           | 16.3.3  | Render y consultas accesibles en los tests        |
| @testing-library/jest-dom | 8.0.0   | Matchers de DOM para Vitest                       |
| ESLint                    | 9.31.0  | Linting (flat config, hooks, refresh, jsx-a11y)   |
| Prettier                  | 3.10.3  | Formato (plugin de Tailwind)                      |
| axe-core                  | 4.14.1  | Auditoría WCAG 2.2 A/AA dentro del smoke          |
| Husky / lint-staged       | 9 / 17  | Hooks de pre-commit                               |
| commitlint                | 19.8.1  | Conventional Commits en cada commit               |
| Lighthouse CI             | 0.17.0  | Budget de accesibilidad, SEO y peso               |
| chrome-launcher           | 1.2.3   | Lanzar Chrome headless para el smoke              |
| Vercel                    | Git     | Deploy estático con previews por PR               |

---

## 🔁 CI/CD

**`ci.yml`** — en cada push a `main`/`develop` y en cada pull request:

1. `pnpm install --frozen-lockfile`
2. `pnpm check`
3. `pnpm lint`
4. `pnpm format:check`
5. `pnpm commitlint --from <base> --to <head>` (solo en pull requests: `git merge` no ejecuta el hook local)
6. `pnpm test`
7. `pnpm build`
8. `pnpm smoke` — flujo completo en Chrome headless con la API de traducción interceptada
9. `pnpm lighthouse` en un job aparte, que publica los reportes como artefacto

**Despliegue en Vercel** — integración Git: cada push a `main` publica producción en <https://translate-app-two-ochre.vercel.app/> y cada pull request genera un preview. `vercel.json` fija el preset `vite`, build `pnpm build`, salida `dist`, cache inmutable para `/assets` y headers de seguridad. No hay secretos de deploy en GitHub Actions.

---

## 👤 Autor

Hecho por [@14BryanEspinoza](https://github.com/14BryanEspinoza).

---

## 📝 Licencia

MIT — libre para uso personal y educativo. Ver [LICENSE](LICENSE).
