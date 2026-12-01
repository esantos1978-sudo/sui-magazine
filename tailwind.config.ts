import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";
import colors from "tailwindcss/colors";

/**
 * Configuración de Tailwind para Sui Magazine.
 *
 * - `stone` se declara de forma explícita (aunque ya forma parte de la paleta
 *   por defecto) para dejar constancia de que es la base cromática del proyecto.
 * - Las familias tipográficas consumen las variables CSS que genera next/font.
 * - La escala tipográfica editorial (`display`, `h1`–`h3`, `body-*`, `caption`,
 *   `eyebrow`) fija tamaño, interlineado, tracking y peso para evitar ajustes
 *   manuales por componente.
 * - `section` y `section-sm` normalizan el ritmo vertical de las secciones.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/content/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        stone: colors.stone,
        /*
         * Capa semántica de color para accesibilidad (WCAG 2.2 AA).
         *
         * La escala `stone` no se modifica: el mismo gris se usa en bordes,
         * fondos y texto sobre superficies oscuras, donde ya cumple contraste.
         * Estos tokens cubren los tres roles que sí fallaban sobre fondos
         * claros y sobre fotografía, de modo que el ajuste vive en el sistema
         * y no se dispersa por los componentes.
         */
        sage: {
          /**
           * Acento editorial (antes #7A8B7C): 5.41:1 en stone-50, 5.17:1 en
           * stone-100 y 5.65:1 en blanco. El valor anterior daba 3.46:1.
           */
          DEFAULT: "#5c6b5e",
          /** Estado hover del acento. Texto blanco encima: 7.26:1. */
          deep: "#4d5a4f",
          /** Acento sobre superficies oscuras (valor original #7A8B7C): 5.5:1 en stone-950. */
          light: "#7a8b7c",
        },
        ink: {
          /** Texto secundario sobre fondos claros: 4.87:1 en stone-50, 4.66:1 en stone-100, 5.08:1 en blanco. */
          muted: "#746d68",
        },
        hero: {
          /**
           * Texto sobre fotografía a sangre (antetítulo y entradilla).
           * ≥4.5:1 medido píxel a píxel en las 31 rutas × 2 vistas.
           */
          ink: "#f5f5f4",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", ...defaultTheme.fontFamily.sans],
        serif: ["var(--font-playfair)", ...defaultTheme.fontFamily.serif],
      },
      fontSize: {
        display: [
          "80px",
          {
            lineHeight: "1.04",
            letterSpacing: "-0.02em",
            fontWeight: "400",
          },
        ],
        h1: [
          "50px",
          {
            lineHeight: "1.04",
            letterSpacing: "-0.02em",
            fontWeight: "400",
          },
        ],
        h2: [
          "40px",
          {
            lineHeight: "1.15",
            letterSpacing: "-0.01em",
            fontWeight: "400",
          },
        ],
        h3: [
          "32px",
          {
            lineHeight: "1.2",
            letterSpacing: "-0.01em",
            fontWeight: "400",
          },
        ],
        "body-lg": [
          "20px",
          { lineHeight: "1.5", fontWeight: "400" },
        ],
        "body-base": [
          "17px",
          { lineHeight: "1.6", fontWeight: "400" },
        ],
        caption: [
          "13px",
          { lineHeight: "1.4", fontWeight: "400" },
        ],
        eyebrow: [
          "11px",
          {
            lineHeight: "1",
            letterSpacing: "0.15em",
            fontWeight: "400",
          },
        ],
      },
      spacing: {
        section: "80px", // py-20 equivalente
        "section-sm": "60px", // py-16 equivalente
      },
    },
  },
  plugins: [],
};

export default config;
