# Auditoría de accesibilidad

Scripts de medición usados en `auditoria-accesibilidad-sui.md`. Todos trabajan contra una
instancia del sitio ya compilada:

```powershell
npm run build
npx next start -p 3123          # BASE_URL por defecto: http://127.0.0.1:3123
```

Los artefactos (JSON de resultados y capturas) se guardan en `%TEMP%/sui-a11y/`.

| Comando | Qué hace |
| --- | --- |
| `npm run a11y -- after` | Escaneo axe de las 31 rutas × 2 vistas (1440 y 375) → `<etiqueta>.json` |
| `npm run a11y:compare` | Compara `before.json` con `after.json`: reglas, nodos y rutas |
| `npm run a11y:photo -- after detalle` | Contraste píxel a píxel del texto sobre foto (percentil 5) |
| `npm run a11y:photo:diff` | Resumen antes/después del anterior, agrupado por rol tipográfico |
| `node scripts/a11y-incomplete.mjs after` | Por qué axe deja nodos en `incomplete` |
| `npm run a11y:visual` | Estilos computados y capturas de los puntos críticos |
| `npm run a11y:contrast` | Matriz de ratios de la paleta (justifica los tokens) |

Notas:

- `a11y-audit.mjs` etiqueta la ejecución (`before`, `after`, la que sea); `a11y-compare.mjs`
  lee `before.json` y `after.json`, así que conviene mantener esos dos nombres.
- `a11y-photo.mjs` mide el **peor 5 % de píxeles** bajo el texto, que es más estricto que el
  único punto de muestreo de axe. Requiere `detalle` para volcar el desglose por color.
- `a11y-photo-diff.mjs` deduce el color anterior de cada rol a partir de los candidatos
  medidos sobre el mismo fondo; no vuelve a capturar nada.
- Dependencias de desarrollo: `playwright` y `@axe-core/playwright`. No forman parte del
  bundle del sitio.
