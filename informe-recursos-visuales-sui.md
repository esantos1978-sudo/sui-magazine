# Informe · Corrección de errores técnicos y recursos visuales

**Proyecto:** Sui Magazine (`suimagazine.com`)
**Fase:** preproducción, paso 5
**Alcance:** 31 rutas, escritorio (1440×900) y móvil (375×812)
**Fecha:** 1 de diciembre de 2026

Este informe cubre solo defectos técnicos y visuales reales. No se ha tocado la
dirección artística, la navegación móvil, los ajustes de contraste, la política
editorial, la autoría ni las fuentes.

---

## 1. Errores identificados

| ID | Error | Ubicación | Estado |
|---|---|---|---|
| E1 | **HTTP 404** de `/images/productos/xiaomi-smart-seat.jpg` | `/seleccion`, ficha 06 | Confirmado en local y **en producción** (`https://suimagazine.com/images/productos/xiaomi-smart-seat.jpg` → 404) |
| E2 | **3 enlaces internos muertos**: `/bienestar#autonomia`, `/bienestar#dependencia-moderada`, `/bienestar#entorno-profesional` | `/soluciones`, rejilla «Según tu situación» | Confirmado: `/bienestar` no tiene ningún `id` |
| E3 | **Alt inexacto** (describe algo que no está en la foto) en 6 puntos de 3 imágenes | `/` (×2), `/tecnologia`, `articles.ts`, `silos.ts` | Confirmado por inspección visual de los archivos |
| E4 | **Imagen decorativa sin tratamiento accesible**: la textura de travertino llevaba `alt` descriptivo | `/guia`, pausa visual con cita | Confirmado (imagen de fondo sin función informativa) |

No se han encontrado otros recursos en error: **0 imágenes rotas** además de E1,
**0 `alt` ausentes**, **0 deformaciones** y **0 errores JavaScript** en las 62
vistas-ruta.

### Diferenciación entre errores y oportunidades

Los puntos siguientes **no son errores** y no se han tocado (ver §6):
resolución justa de algunas fotos en pantallas ≥1440, dos archivos duplicados,
seis imágenes sin referenciar y un `alt` más largo de lo recomendable.

---

## 2. Causas confirmadas

### E1 · La foto de Xiaomi nunca existió en el repositorio

Se comprobó, en este orden:

1. **Directorio real:** `public/images/productos/` contiene 10 fotos y un
   `.gitkeep`. No hay ningún archivo con «xiaomi» en el nombre.
2. **Caja de mayúsculas:** no es un problema de case-sensitivity. Se recorrió la
   ruta componente a componente contra el disco: el directorio existe y el
   archivo falta. En Windows local y en Vercel/Linux el resultado es el mismo.
3. **Historial de git:** `git log --diff-filter=AD -- '*xiaomi*'` no devuelve
   nada. El archivo nunca se añadió ni se borró: no hay nada que recuperar del
   histórico.
4. **Origen previsto:** `scripts/scraper.mjs:77` define el producto con
   `url: https://www.mi.com/es/smart-toilet-seat/`, pero `mi.com` responde
   **HTTP 403** a los clientes automatizados. El propio `README.md` lo
   documentaba como pendiente.
5. **Recuperación del original (intentada y agotada):**
   - `mi.com` (ficha ES, ficha global y variante `/specs/`) → **403** con
     petición simple.
   - Chromium real con `--disable-blink-features=AutomationControlled` y UA de
     escritorio → **403** igualmente: no es un filtro de cabeceras.
   - Wayback Machine: sin instantáneas de la ficha (`available` vacío y
     `cdx/search` con `filter=toilet` → `[]`).


**Decisión tomada:** no se sustituye la foto por otra imagen (ni del mismo
fabricante ni genérica) sin aprobación editorial, porque no es posible verificar
que el material disponible corresponda al modelo del ranking. Se elimina el
defecto técnico (la petición que devuelve 404) sin inventar contenido, y el
hueco se rellena solo cuando llegue el archivo oficial.

### E2 · Anclas que el silo nunca tuvo

`/soluciones` prometía tres bloques dentro de la página pilar de Bienestar. Ese
silo se organiza en cuatro artículos (autonomía personal, accesibilidad,
envejecimiento y cuidado asistido), no en los tres escenarios comerciales
(autonomía, dependencia moderada, entorno profesional). Las anclas se escribieron
antes de que el silo quedara definido y nunca llegaron a existir.

### E3 · Fotos reutilizadas con el alt de otro contenido

Tres imágenes migraron a contextos nuevos y conservaron descripciones del
contenido anterior:

- `articulos/sostenibilidad.jpg` se describía como «baño minimalista con
  **inodoro japonés**»; en la foto no hay ningún inodoro (bañera, lavabo de
  piedra, cantos rodados y plantas).
- `articulos/instalacion.jpg` se describía como «instalación de un bidé
  japonés»; la foto muestra **herramientas y materiales** preparados, con el
  inodoro al fondo.
- `guia/shoji-luz.jpg` se describía como «espacio de **baño** sereno»; la foto
  es una **sala japonesa de tatami** con puertas shoji.

---

## 3. Correcciones realizadas

| Archivo | Cambio |
|---|---|
| `src/app/seleccion/page.tsx` | Nueva guarda `hasProductImage()` (`node:fs`, resuelta en build) y render condicional del bloque 4:3: con archivo se pinta la foto; sin archivo, una etiqueta tipográfica con el nombre del modelo (`font-serif`, 20 px, `stone-500`, centrada en el mismo marco). Sin `<img>` no hay 404 ni icono roto. Al depositar `xiaomi-smart-seat.jpg` en `public/images/productos/`, la foto sustituye a la etiqueta sin tocar código. Documentado en el JSDoc y en el tipo `SelectionProduct`. |
| `src/app/soluciones/page.tsx` | Los 3 `href` muertos pasan a páginas reales: autonomía → `/bienestar/higiene-personal-movilidad-reducida`; dependencia moderada → `/bienestar/tecnologia-higiene-asistida`; entorno profesional → `/profesionales`. Comentario con el motivo y el mapeo. |
| `src/app/page.tsx` | Alt de portada: sostenibilidad e instalación corregidos (describen la foto, no el tema del artículo). |
| `src/app/tecnologia/page.tsx` | Alt de la tarjeta de sostenibilidad corregido. |
| `src/content/articles.ts` | Alt del artículo de sostenibilidad corregido. |
| `src/content/silos.ts` | Alt de sostenibilidad corregido; alt de `shoji-luz` pasa a describir la sala japonesa. |
| `src/app/marcas/page.tsx` | Alt del hero acortado (178 → 96 caracteres) y sin afirmar «vistas al mar» (la foto muestra lago y montañas). |
| `src/app/guia/page.tsx` | La textura de travertino pasa a `alt=""` + `aria-hidden="true"` (decorativa), con el criterio explicado en el comentario del bloque. |
| `scripts/assets-audit.mjs` | **Nuevo**: verificador de recursos visuales (ver §7). |
| `package.json` | Nuevo script `npm run assets`. |
| `README.md` | Fila del nuevo script y nota de Xiaomi actualizada al comportamiento real. |

Sin cambios en: componentes compartidos, tokens de color, navegación, layout,
metadatos ni estructura de las páginas.


---

## 4. Imágenes revisadas

Se inspeccionaron visualmente los **36 archivos** de `public/images/` (no solo
sus rutas) y los tres recursos gráficos de la raíz (`logo.png`,
`og-default.jpg`, `icon.svg`). 30 de esos archivos se sirven en alguna de las
31 páginas; 120 etiquetas `<img>` en las 62 vistas-ruta.

| Archivo | KB | Natural | Uso | Veredicto |
|---|---|---|---|---|
| `productos/nashi-aldara-iplus5.jpg` | 56,0 | 1024² | `/seleccion` 01 | Correcta |
| `productos/eqiik-pro.jpg` | 17,3 | 600² | `/seleccion` 02 | Resolución justa (600 px en marco de 848) |
| `productos/toto-neorest.jpg` | 143,7 | 1250×416 | `/seleccion` 03 | Correcta (`object-contain`) |
| `productos/nashi-deluxe-pro.jpg` | 26,9 | 1024² | `/seleccion` 04 | Correcta |
| `productos/vogo-vb4000.jpg` | 48,9 | 900² | `/seleccion` 05 | Correcta |
| `productos/xiaomi-smart-seat.jpg` | — | — | `/seleccion` 06 | **No existe** (E1) |
| `productos/brondell-swash-s101.jpg` | 37,6 | 500² | `/seleccion` 07 | Resolución justa (500 px en marco de 848) |
| `productos/toto-neorest-nx2.jpg` | 10,7 | 480² | `/marcas/toto` | Correcta |
| `productos/toto-washlet.jpg` | 30,5 | 440×319 | `/marcas/toto` | Correcta |
| `guia/hero-guia.jpg` | 2.314 | 1254×705 | `/guia` hero | Correcta (ampliada 15 % a 1440) |
| `guia/bano_tradicional.jpg` | 101 | 1024×559 | `/guia`, tarjetas | Correcta |
| `guia/shoji-luz.jpg` | 136 | 1024×559 | `/guia`, `/contacto`, silos | Alt corregido (E3) |
| `atmosfericas/bide-japones-entorno.jpg` | 222 | 1200² | `/tecnologia`, home | Correcta |
| `atmosfericas/textura-piedra-travertino.jpg` | 118 | 1024×573 | `/guia` (pausa) | Decorativa → `alt=""` + `aria-hidden` |
| `formatos/accesorio-mecanico-lifestyle.jpg` | 210 | 970² | `/guia`, home | Correcta |
| `formatos/inodoro-completo-wabi.jpg` | 54,5 | 1024² | `/guia`, `/legal`, home | Correcta |
| `formatos/tapa-inteligente-marmol.jpg` | 226 | 1440² | home, `/marcas`, silos | Correcta (duplicado, §6) |
| `articulos/sostenibilidad.jpg` | 118 | 1024×559 | home, `/tecnologia`, tarjetas | **Alt corregido** (E3) |
| `articulos/tapa-inteligente.jpg` | 115 | 1024×559 | home, `/tecnologia` | Correcta (duplicado, §6) |
| `articulos/instalacion.jpg` | 133 | 1024×559 | home | **Alt corregido** (E3) |
| `bienestar/hero-accesibilidad.jpg` | 2.419 | 1254×705 | `/bienestar/…` | Correcta (alt verificado contra la foto) |
| `bienestar/hero-autonomia.jpg` | 1.975 | 1254×705 | `/bienestar/…` | Correcta |
| `bienestar/hero-bienestar.jpg` | 2.361 | 1254×705 | `/bienestar` | Correcta |
| `bienestar/hero-cuidado.jpg` | 2.245 | 1254×705 | `/bienestar/…` | Correcta |
| `bienestar/hero-envejecimiento.jpg` | 2.273 | 1254×705 | `/bienestar/…` | Correcta |
| `diseno/hero-arquitectura.jpg` | 2.610 | 1254×705 | `/diseno/…` | Correcta |
| `diseno/hero-interiorismo.jpg` | 2.342 | 1254×705 | `/diseno/…` | Correcta |
| `diseno/hero-producto.jpg` | 2.039 | 1254×705 | `/diseno/…` | Correcta |
| `marcas/hero-marcas.jpg` | 2.177 | 1254×705 | `/marcas` | **Alt acortado y precisado** |
| `tapa-inteligente/hero-tapa.jpg` | 226 | 1440² | `/funcionalidades` | Correcta (duplicado, §6) |
| `hero-lujo-negro.jpg` | 173 | 1200×799 | home, `/soluciones`, silos, OG | Correcta (ampliada 20 % a 1440) |

**Criterio aplicado a las imágenes decorativas:** solo se ha marcado como
decorativa la textura de travertino, porque es un fondo sin función informativa
y el contenido de la sección (una cita) no depende de ella. Las fotos de hero y
las atmosféricas con contenido propio (baño, ofuro, shoji, producto) mantienen
`alt` descriptivo: son fotografía editorial, no decoración.

**Proporción y recorte:** 0 deformaciones. Todo uso con marco fijo emplea
`object-cover` (heroes y tarjetas) u `object-contain` (fichas de producto), así
que ninguna imagen se estira y ningún recorte oculta el producto.

---

## 5. Resultados de validación

### En local (build de producción, `next start`)

| Comprobación | Antes | Después |
|---|---|---|
| Respuestas HTTP ≥ 400 de recursos | 1 (`xiaomi-smart-seat.jpg`) | **0** |
| Imágenes rotas (`naturalWidth = 0`) | 2 (una por viewport) | **0** |
| Rutas `/images` inexistentes en disco | 1 | **0** |
| Enlaces internos muertos / anclas inexistentes | 3 anclas | **0** |
| `alt` ausente / vacío / dudoso | 0 / 0 / 2 | 0 / 2 (decorativa) / **0** |
| Deformaciones (`object-fit: fill` con proporción distinta) | 0 | **0** |
| Errores JavaScript de página | 0 | **0** |
| axe-core, 31 rutas × 2 viewports | 0 violaciones, 246 incompletos | **0 violaciones, 246 incompletos** |
| `npm run build` / `npm run lint` | — | **OK / sin avisos** |

Además se comprobaron 31 enlaces internos (todos 200 o 301), 10 anclas, un
único `h1` por página y canonical en las 31 rutas.

### Renderizado

- `/seleccion`: las 6 fichas con foto mantienen el marco 4:3 de 636 px y la foto
  cargada; la ficha 06 muestra el mismo marco con la etiqueta tipográfica
  «Xiaomi Smart Toilet Seat» (serif, 20 px, `stone-500`, centrada), sin icono
  roto y sin descolocar la rejilla. Verificado en escritorio (1440) y móvil
  (375).
- `/guia`: la pausa visual sigue pintándose a sangre (1440×450, opacidad 1) y
  solo cambia en el árbol de accesibilidad.
- `/soluciones`: los tres escenarios llevan ahora a páginas existentes (200).

### En la web desplegada

- `https://suimagazine.com/seleccion` → 200.
- `https://suimagazine.com/images/productos/xiaomi-smart-seat.jpg` → **404**
  (reproduce el defecto del informe de Web Audit Pro en producción).
- La corrección **no está desplegada todavía**: el 0 de errores está verificado
  en el build local. Para confirmarlo en producción hay que desplegar y repetir
  `npm run assets` contra el dominio, o comprobar el estado de los recursos en
  la pestaña Red.

---

## 6. Mejoras opcionales pendientes (no aplicadas)

Ninguna es un error y todas requieren decisión editorial o material nuevo:

1. **Foto oficial de Xiaomi.** Al recibirla: guardar como
   `public/images/productos/xiaomi-smart-seat.jpg` y desplegar. No hay que tocar
   código: la etiqueta tipográfica del marco 4:3 se sustituye sola por la foto.
   Mientras llega, la ficha 06 ya no tiene un hueco vacío (Opción B aplicada).
2. **Resolución justa en escritorio grande.** 21 imágenes se muestran por encima
   de su resolución natural a 1440 px (la más ajustada, `textura-piedra-travertino`
   768 → 1440; los heroes 1254 → 1440; las fichas de producto 500–600 → 848).
   Con `next/image` el resultado es aceptable y no hay artefactos evidentes. La
   solución correcta sería material de origen más grande, no recomprimir.
3. **Seis archivos sin referenciar (6,1 MB)**: `productos/roca-in-wash-inspira.jpg`,
   `productos/roca-in-wash-ona.jpg`, `images/tapa-inteligente.jpg` y los tres
   `tecnologia/hero-*.jpg`. No afectan al rendimiento (no se sirven), solo al
   peso del repositorio y del despliegue. Borrarlos exige confirmar que ningún
   contenido futuro los va a reutilizar.
4. **Dos duplicados binarios** (1:1 en bytes): `articulos/tapa-inteligente.jpg` =
   `tapa-inteligente.jpg` y `formatos/tapa-inteligente-marmol.jpg` =
   `tapa-inteligente/hero-tapa.jpg`. Consolidarlos ahorra ~340 KB de repositorio.
5. **Imágenes por debajo de su caja por `sizes`**: alguna tarjeta recibe un
   candidato de 256 px para una caja de 320 px (desenfoque leve en escritorio).
   Ajustar `sizes` de esa rejilla lo resolvería sin tocar el diseño.
6. **Peso de los heroes**: los nueve heroes rondan 2–2,6 MB en origen. `next/image`
   los reencodifica a WebP, pero un origen más ligero mejoraría el tiempo de
   generación de la primera visita. Queda fuera de esta fase por la restricción
   de no hacer compresión masiva.
7. **Foto del artículo «baño español»**: la tarjeta usa un ofuro japonés
   (`guia/bano_tradicional.jpg`). El alt es correcto (describe la foto), pero la
   imagen no ilustra el tema del artículo. Es una decisión de dirección de arte.

---

## 7. Cómo reproducir la verificación

```bash
npm run build
npx next start -p 3123          # el verificador asume esta URL
npm run assets                  # informe en %TEMP%/sui-assets/run.json
BASE_URL=https://suimagazine.com npm run assets prod
```

`scripts/assets-audit.mjs` recorre las 31 rutas en escritorio y móvil, fuerza la
carga diferida, y comprueba: respuestas ≥ 400 de `/images/` y `/_next/image`,
`naturalWidth = 0`, `alt` ausente/vacío/dudoso, deformación por `object-fit:
fill`, ampliación por encima de la resolución natural y la caja exacta de cada
ruta contra el disco (lo que Windows no detecta y Linux sí).


**Textos alternativos:** 0 ausentes y 0 vacíos salvo el decorativo intencionado.
Las seis correcciones de E3 y el acortado del hero de `/marcas` son los ajustes
realizados; el resto se validó leyendo el alt junto a la foto.
