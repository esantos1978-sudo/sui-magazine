"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

import { useCookieConsent } from "@/components/CookieConsent";

/**
 * Google Analytics 4 con consentimiento previo.
 *
 * Reglas que aplica este componente:
 * - Sin `NEXT_PUBLIC_GA_ID` válido no se carga nada: no hay script, no hay
 *   peticiones y no hay error.
 * - Sin consentimiento (`sui_cookie_consent=accepted`) devuelve `null`, así que
 *   el HTML servido no contiene ni el `<script>` de gtag ni el stub inline.
 *   Aceptar en el banner monta el componente y las etiquetas aparecen en el
 *   cliente, nunca antes.
 * - `strategy="afterInteractive"` deja que la página pinte y se hidrate antes
 *   de ir a buscar un tercero: la analítica no compite con el LCP.
 * - SPA: con el App Router el `page_view` inicial de `gtag('config', …)` no se
 *   repite en cada navegación, así que se desactiva (`send_page_view: false`) y
 *   el evento se envía a mano en cada cambio de `usePathname`. Un único envío
 *   por ruta, incluida la primera.
 */

/**
 * Formato de un ID de medición GA4 (`G-` + identificador alfanumérico). La
 * validación evita romper el script inline si la variable llega vacía, con
 * espacios o con un valor de otro producto.
 */
const GA_ID_PATTERN = /^G-[A-Z0-9]{4,}$/i;

const measurementId = process.env.NEXT_PUBLIC_GA_ID?.trim();
const GA_ID =
  measurementId && GA_ID_PATTERN.test(measurementId) ? measurementId : null;

declare global {
  interface Window {
    /** Cola de comandos de Google Tag. */
    dataLayer?: unknown[];
    /** Función global de gtag, creada por el stub inline. */
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Inyecta GA4 solo cuando hay consentimiento. Se renderiza al final del
 * `<body>`, junto al banner, para no intercalar scripts entre la interfaz.
 */
export default function GoogleAnalytics() {
  const { consent } = useCookieConsent();
  const pathname = usePathname();
  const [loaded, setLoaded] = useState(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!loaded || !window.gtag) return;
    if (lastPath.current === pathname) return;

    window.gtag("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });

    lastPath.current = pathname;
  }, [loaded, pathname]);

  if (consent !== "accepted" || !GA_ID) return null;

  return (
    <>
      {/*
        Stub canónico de Google: define `dataLayer` y `gtag` antes de que llegue
        gtag.js, y configura la propiedad sin `page_view` automático para que el
        efecto de arriba sea el único responsable de los eventos de navegación.
      */}
      <Script
        id="ga4-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html:
            "window.dataLayer=window.dataLayer||[];" +
            "function gtag(){dataLayer.push(arguments);}" +
            "window.gtag=gtag;" +
            "gtag('js',new Date());" +
            `gtag('config','${GA_ID}',{send_page_view:false});`,
        }}
      />
      <Script
        id="ga4-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
        onLoad={() => setLoaded(true)}
      />
    </>
  );
}
