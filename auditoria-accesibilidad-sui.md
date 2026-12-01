# Auditoría de accesibilidad - SUI Magazine

**Alcance:** las 31 rutas del sitio, en escritorio (1440×900) y móvil (375×812).
**Criterio:** WCAG 2.2 nivel AA (contraste 1.4.3, foco visible 2.4.7, regiones desplazables 2.1.1).
**Herramientas:** axe-core 4.14 sobre Playwright, más una medición de contraste píxel a píxel para el texto sobre fotografía.

---

## 1. Resumen

| Métrica | Antes | Después |
| --- | --- | --- |
| Vistas ruta×viewport con alguna violación grave | 66 | **0** |
| Nodos con violación grave | 432 | **0** |
| `color-contrast` (nodos) | 428 | **0** |
| `scrollable-region-focusable` (nodos) | 4 | **0** |
| Textos sobre fotografía por debajo de AA (peor 5 % de píxeles) | 27 de 140 | **0 de 140** |

Las 4 violaciones de teclado (`scrollable-region-focusable`) y todo el contraste de texto
quedan resueltos con **una capa de tokens semánticos** en `tailwind.config.ts` y sustituciones
mecánicas en los componentes: ningún layout, tipografía ni jerarquía editorial cambia.
La escala `stone` se deja intacta porque también pinta bordes y fondos oscuros donde sí cumple.

## 2. Método

- **axe-core** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) sobre cada ruta, con las fuentes ya
  cargadas. Una violación cuenta como “grave” si su impacto es `critical` o `serious`.
- **Contraste sobre fotografía:** axe solo muestrea un punto del fondo, así que para el texto
  a sangre (antetítulo, entradilla y titular sobre imagen) se captura la región del texto con la
  capa de texto oculta, se compone el alfa real y se calcula el contraste de **cada píxel**.
  El criterio es el **percentil 5 (p05)**: el 5 % de los píxeles con peor contraste debe superar
  el mínimo de AA. Es más estricto que comprobar un solo píxel y evita el falso aprobado sobre
  zonas claras de una foto oscura.
- Mínimos aplicados: 4.5:1 para texto normal, 3:1 para texto grande (≥24 px, o ≥18.66 px en negrita).
- El arnés desactiva `scroll-behavior: smooth` mientras mide: con el scroll animado, el
  rectángulo del elemento y la captura no siempre coincidían y dos mediciones se perdían.

## 3. Tokens semánticos añadidos

Todo el ajuste se concentra en `theme.extend.colors`; los componentes solo cambian de clase.

| Token | Valor | Rol | Contraste medido |
| --- | --- | --- | --- |
| `sage` | `#5c6b5e` | Acento editorial (antes `#7A8B7C`) | 5.41:1 en stone-50 · 5.17:1 en stone-100 · 5.65:1 en blanco |
| `sage-deep` | `#4d5a4f` | Hover del acento, texto blanco encima | 7.26:1 |
| `sage-light` | `#7a8b7c` | Acento sobre superficies oscuras | 5.5:1 en stone-950 |
| `ink-muted` | `#746d68` | Texto secundario sobre fondos claros | 4.87:1 en stone-50 · 4.66:1 en stone-100 · 5.08:1 en blanco |
| `hero-ink` | `#f5f5f4` | Texto sobre fotografía (antetítulo y entradilla) | ≥4.80:1 p05 en las 31 rutas × 2 vistas |

Por qué estos valores y no la escala `stone`: el magazine usa el gris `stone` a la vez para
texto, bordes y fondos oscuros. Bajar `stone-400` habría mejorado el texto pero habría
oscurecido bordes finos y reglas decorativas. Un token por rol resuelve el contraste sin
tocar el resto del sistema.

Referencia de los valores sustituidos (sobre el fondo base `stone-50`):

| Color anterior | stone-50 | stone-100 | blanco |
| --- | --- | --- | --- |
| `stone-300` `#d6d3d1` | 1.43:1 | 1.37:1 | 1.49:1 |
| `stone-400` `#a8a29e` | 2.41:1 | 2.31:1 | 2.52:1 |
| `stone-500` `#78716c` | 4.59:1 | 4.40:1 | 4.80:1 |
| `sage` `#7a8b7c` | 3.46:1 | 3.31:1 | 3.61:1 |
| `sage` hover `#6a7b6c` | 4.31:1 | 4.13:1 | 4.50:1 |

`stone-500` aprobaba por muy poco sobre blanco (4.80:1) y fallaba en `stone-100` (4.40:1):
al depender del fondo, se movió también a `ink-muted`, que cumple en ambos.
Los grises `stone-600` y superiores (7.30:1 en `stone-50`) ya cumplían y no se tocan.

## 4. Sustituciones

Mismo patrón repetido por componente, sin excepciones por ruta:

| Antes | Después | Usos finales en `src` | Motivo |
| --- | --- | --- | --- |
| `text-[#7A8B7C]`, `text-[#6a7b6c]` | `text-sage` / `bg-sage` / `hover:bg-sage-deep` / `text-sage-light` | 30 + 55 + 11 + 1 | Acento, su hover y acentos sobre fondo oscuro |
| `text-stone-400`, `text-stone-500` (texto secundario) | `text-ink-muted` | 85 | Antetítulos, pies, metadatos, numeración |
| `text-stone-300`, `text-stone-200` (sobre foto) | `text-hero-ink` | 35 | Antetítulo y entradilla del hero |
| `bg-stone-950/50` en el hero de `/marcas` | `bg-stone-950/60` | 1 | La entradilla caía a 3.91:1 en la foto clara (móvil) |

El resto de usos de `stone` (bordes `border-stone-200`, fondos `bg-stone-900/950`,
`text-stone-900` en titulares) se mantiene: ya cumplía y define la identidad del magazine.

## 5. Reglas axe: antes / después

| Regla | Impacto | Nodos antes | Nodos después |
| --- | --- | --- | --- |
| `color-contrast` | serious | 428 | **0** |
| `scrollable-region-focusable` | serious | 4 | **0** |

Rutas con más nodos afectados antes (todas a 0 después): `/` (11), `/actualidad` (5),
`/articulos/bano-espanol-adaptaciones` (7), `/articulos/bide-japones-sostenibilidad` (6).
Ninguna regla grave queda abierta en ninguna de las 62 combinaciones ruta×viewport.

## 6. Texto sobre fotografía (medición p05)

140 mediciones (texto a sangre sobre imagen en 31 rutas × 2 vistas):

| Rol | n | p05 antes (mín / mediana) | p05 después (mín / mediana) | Bajo AA antes | Bajo AA después |
| --- | --- | --- | --- | --- | --- |
| Antetítulo (≤13 px) | 46 | 3.52 / 4.14 | **4.80 / 5.65** | 26 | **0** |
| Entradilla (14–39 px) | 59 | 4.17 / 5.30 | **4.67 / 6.05** | 1 | **0** |
| Titular (≥40 px) | 35 | 5.24 / 6.31 | 5.24 / 6.31 | 0 | **0** |

Peores casos antes (los que fijaban el suelo del sistema):

| Vista | Ruta | Antes | Después | Texto |
| --- | --- | --- | --- | --- |
| desktop | `/legal` | 3.52 | 4.80 | LEGAL |
| mobile | `/legal` | 3.52 | 4.80 | LEGAL |
| mobile | `/articulos/tapa-inteligente` | 3.52 | 4.80 | Análisis en profundidad |
| desktop | `/metodologia` | 3.60 | 4.92 | Transparencia |
| mobile | `/tecnologia` | 3.61 | 4.93 | SUI MAGAZINE / TECNOLOGÍA |
| mobile | `/legal` (entradilla) | 4.17 | 4.80 | Información transparente sobre… |

El titular ya iba en blanco puro y no requería cambios: la mejora se concentra en el
antetítulo y la entradilla, que eran los dos únicos roles por debajo de AA.

El hero de `/marcas` necesitó además subir el overlay. Con el texto en `hero-ink` el
resultado medido es:

| Vista | Antetítulo | Titular | Entradilla |
| --- | --- | --- | --- |
| desktop | 9.75 → **14.42** | 5.35 → 7.21 | 4.57 → **6.95** |
| mobile | 6.94 → **11.11** | 6.88 → 8.85 | 3.91 → **6.10** |

## 7. Otros arreglos

**Numerales ornamentales (01–06).** En las listas y el menú móvil la numeración es
decorativa: el orden ya lo aporta el `<ol>` / `<ul>`. En lugar de borrarlos o forzar
contraste sólo para ellos, se mantienen como ornamento con `text-ink-muted` y se marcan
`aria-hidden="true"` (en `/marcas/toto` se añadió el atributo que faltaba). Resultado:
cumplen AA si se leen y el lector de pantalla no los anuncia dos veces.

**Regiones desplazables (4 tablas anchas).** Las tablas comparativas de
`/articulos/bide-japones-sostenibilidad`, `/funcionalidades`, `/profesionales` y `/guia`
desbordan en horizontal y no se podían recorrer con teclado (WCAG 2.1.1). Ahora cada una es
`role="region"` con `aria-label` descriptivo, `tabIndex={0}` y anillo de foco
`focus-visible:outline-2 focus-visible:outline-offset-2` en `stone-900` (16.5:1 sobre
`stone-50`, muy por encima del 3:1 de 1.4.11). Las cuatro tablas ya tenían `<caption>`
`sr-only`, así que la región hereda un nombre útil sin duplicar texto visible.

**Hover del acento.** `hover:text-sage` y `hover:bg-sage-deep` conservan el contraste
(5.41:1 y 7.26:1): los estados de interacción también cumplen.

## 8. Verificación

- `npm run build` compila y valida tipos; `npm run lint` sin avisos.
- Reescaneo axe completo: 62 combinaciones ruta×viewport, 0 violaciones graves.
- Revisión de estilos computados en navegador real (no solo en el código):
  antetítulo `rgb(245,245,244)` en `/`, `/legal` y `/marcas`; acento oscuro
  `rgb(122,139,124)` en `/guia`; numerales del menú móvil `rgb(116,109,104)`;
  región de tabla con `role=region`, `aria-label`, `tabindex=0` y outline
  `solid 2px rgb(28,25,23)`.
- Capturas de comprobación (escritorio 1440 y móvil 375) del hero de portada, el hero de
  `/legal` (el peor caso medido), el menú móvil abierto, el bloque oscuro de `/guia` y la
  tabla de `/guia` con el foco puesto.

## 9. Pendientes y limitaciones

- **246 nodos `incomplete`** de `color-contrast`, iguales antes y después. No son fallos:
  axe no puede calcular el fondo y los deja para revisión manual. Reparto: 134 con imagen
  de fondo, 62 con contenido no textual (iconos y reglas `aria-hidden`), 39 parcialmente
  cubiertos, 6 con degradado, 5 solapados. Los 134 sobre imagen son justo los que cubre la
  medición p05 de la sección 6, así que quedan verificados por otra vía.
- **La medición p05 es más dura que axe**, pero sigue siendo una aproximación: no modela
  antialiasing ni el tamaño real del trazo, y asume el color de texto plano.
- **Dos viewports.** Se cubren 1440 y 375, los dos anchos de referencia del magazine. Entre
  ambos, `object-position` y `sizes` recortan la foto de otra forma: el margen mínimo medido
  es 4.80:1 (+6.7 % sobre AA) en `/legal`, suficiente pero es el primero a revisar si entra
  una foto nueva en esa ruta.
- **Elementos decorativos que se dejan como estaban:** el guion `—` del menú móvil sigue en
  `text-stone-400` con `aria-hidden="true"` (es un separador ornamental, no texto) y los
  filetes `border-stone-200` no son contenido. Si en algún momento se quiere subir el guion,
  basta con alinearlo con el resto de ornamentos (`text-ink-muted`).
- **Fuera de alcance:** foco visible en el resto de enlaces (ya lo tenían), `prefers-reduced-motion`
  (ya implementado en `MobileMenu`) y revisión con lector de pantalla real (NVDA/VoiceOver),
  que no se ha ejecutado en esta iteración.

## 10. Herramientas de auditoría

Quedan en `scripts/` para poder repetir la medición en el futuro (ver `scripts/a11y-README.md`):

| Script | Para qué |
| --- | --- |
| `a11y-audit.mjs <etiqueta>` | Escaneo axe de las 31 rutas × 2 vistas → `%TEMP%/sui-a11y/<etiqueta>.json` |
| `a11y-compare.mjs` | Delta entre dos etiquetas, por regla y por ruta |
| `a11y-photo.mjs <etiqueta> [detalle]` | Contraste píxel a píxel del texto sobre foto (p05) |
| `a11y-photo-diff.mjs` | Resumen antes/después del anterior, por rol |
| `a11y-incomplete.mjs <etiqueta>` | Por qué axe marca nodos como `incomplete` |
| `a11y-visual.mjs` | Estilos computados y capturas de los puntos críticos |
| `a11y-contrast.mjs` | Matriz de ratios de la paleta (justifica los tokens) |

Dependencias: `playwright` (ya presente) y `@axe-core/playwright` (añadida como
`devDependency`). Ambas son de desarrollo: no entran en el bundle del sitio.

## 11. Ficheros tocados

38 ficheros, +273 / −219 líneas. Sin cambios de contenido editorial ni de estructura.

- `tailwind.config.ts`: tokens `sage`, `sage-deep`, `sage-light`, `ink-muted`, `hero-ink`.
- Componentes (7): `Layout`, `MobileMenu`, `EditorialPage`, `CategoryHero`, `SiloHub`,
  `SiloGrid`, `SiloSubnav`. Al vivir el color en los componentes compartidos, las
  correcciones llegan a todas las páginas que los usan.
- Rutas (30 de las 31): portada, los 6 pilares, sus 11 subpáginas, `/marcas` y
  `/marcas/toto`, las 5 páginas de artículo y las institucionales. `/actualidad` no
  necesita cambios propios: compone con `EditorialPage`, que ya quedó corregido.
- Arreglos no cromáticos: `role="region"` + `tabIndex` en 4 tablas,
  `aria-hidden` en los numerales de `/marcas/toto`, overlay del hero de `/marcas`.
