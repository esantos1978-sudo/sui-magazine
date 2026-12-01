"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * Consentimiento de cookies (RGPD) en el tono visual del magazine.
 *
 * El estado vive en un contexto de React, no en un evento de `window`, porque
 * `GoogleAnalytics` y el banner son hermanos en el árbol: con un evento, si
 * `cookie-accepted` se disparara antes de que el consumidor estuviera montado
 * (o tras un remontaje de React), la señal se perdería. Con contexto hay un
 * único origen de verdad y ningún orden de montaje puede romperlo.
 *
 * Decisiones de comportamiento:
 * - `localStorage` se lee en un `useEffect`, nunca durante el render: en el
 *   servidor no existe y leerlo en el primer render provocaría un desajuste de
 *   hidratación. Por eso el banner no forma parte del HTML estático.
 * - La clave `sui_cookie_consent` guarda `accepted` o `rejected`. Cualquier
 *   otro valor (o un almacenamiento bloqueado) se trata como «sin decidir».
 * - El banner no es modal ni atrapa el foco: es una barra informativa y la
 *   persona debe poder seguir leyendo la página. Solo se anima la entrada y
 *   respeta `prefers-reduced-motion`.
 */

/** Clave de `localStorage` compartida con el resto del sitio. */
const STORAGE_KEY = "sui_cookie_consent";

/** Estados posibles: sin decidir, aceptado o rechazado. */
type ConsentValue = "unknown" | "accepted" | "rejected";

type CookieConsentContextValue = {
  /** Estado actual del consentimiento. */
  consent: ConsentValue;
  /** `true` cuando ya se ha leído `localStorage` en el cliente. */
  ready: boolean;
  /** Guarda `accepted` y desbloquea la analítica. */
  accept: () => void;
  /** Guarda `rejected`: no se carga ningún script de medición. */
  reject: () => void;
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null,
);

type CookieConsentProviderProps = {
  children: ReactNode;
};

/**
 * Envuelve la aplicación y expone la decisión de cookies a cualquier
 * componente cliente. No renderiza interfaz: el aviso lo pinta
 * `CookieConsent`, que es hermano de la página dentro de este proveedor.
 */
export function CookieConsentProvider({ children }: CookieConsentProviderProps) {
  const [consent, setConsent] = useState<ConsentValue>("unknown");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Navegación privada o almacenamiento bloqueado: se vuelve a preguntar.
      stored = null;
    }

    if (stored === "accepted" || stored === "rejected") {
      setConsent(stored);
    }

    setReady(true);
  }, []);

  const decide = useCallback((value: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Sin persistencia disponible la decisión vale para esta visita: el
      // banner reaparecerá al recargar, que es el lado seguro del error.
    }

    setConsent(value);
  }, []);

  const accept = useCallback(() => decide("accepted"), [decide]);
  const reject = useCallback(() => decide("rejected"), [decide]);

  const value = useMemo(
    () => ({ consent, ready, accept, reject }),
    [consent, ready, accept, reject],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  );
}

/**
 * Acceso al estado de consentimiento. Falla de forma explícita si el árbol no
 * está envuelto en el proveedor: es preferible un error en desarrollo a una
 * analítica que no arranca por un `undefined` silencioso.
 */
export function useCookieConsent() {
  const context = useContext(CookieConsentContext);

  if (!context) {
    throw new Error(
      "useCookieConsent debe usarse dentro de <CookieConsentProvider>.",
    );
  }

  return context;
}

/**
 * Barra de consentimiento fija al pie.
 *
 * Se monta solo en el cliente y solo mientras no haya decisión guardada, de
 * modo que el HTML estático nunca la contiene. La entrada se anima con un
 * doble `requestAnimationFrame` (el mismo patrón que `MobileMenu`): el primer
 * frame pinta el estado inicial y el segundo dispara la transición.
 *
 * Incluye «Rechazar» junto a «Aceptar» con la misma visibilidad: el RGPD y los
 * criterios de la AEPD exigen que negar el consentimiento sea tan sencillo como
 * otorgarlo, y sin esa opción la barra solo permitiría una respuesta.
 *
 * Color: todo el texto va en `stone-600` (7.3:1 sobre `stone-50` opaco y 6.5:1
 * en el peor caso, con el 95 % de opacidad de la barra sobre negro). `ink-muted`
 * —el gris secundario del sitio— bajaba a 4.36:1 en ese peor caso y no cumple AA
 * aquí, así que no se usa para el botón secundario.
 */
export default function CookieConsent() {
  const { consent, ready, accept, reject } = useCookieConsent();
  const [entered, setEntered] = useState(false);

  const visible = ready && consent === "unknown";

  useEffect(() => {
    if (!visible) {
      setEntered(false);
      return;
    }

    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => setEntered(true));
    });

    return () => window.cancelAnimationFrame(frame);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className={`fixed inset-x-0 bottom-0 z-[55] border-t border-stone-200 bg-stone-50/95 backdrop-blur transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
        entered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-5 md:flex-row md:items-center md:justify-between md:gap-10 md:px-10">
        <p className="max-w-2xl font-sans text-sm leading-relaxed text-stone-600">
          Utilizamos cookies propias para analizar el tráfico y mejorar tu
          experiencia. Puedes leer nuestra{" "}
          {/*
            El aviso legal (`/legal`) es donde vive la política de privacidad y
            de cookies; no existe una ruta `/privacidad` y no se enlaza a una
            página inexistente.
          */}
          <Link
            href="/legal"
            className="border-b border-stone-400 pb-0.5 transition-colors duration-300 hover:border-stone-900 hover:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 motion-reduce:transition-none"
          >
            Política de Privacidad
          </Link>
          .
        </p>

        <div className="flex shrink-0 items-center gap-6">
          <button
            type="button"
            onClick={reject}
            className="font-sans text-eyebrow uppercase text-stone-600 underline-offset-4 transition-colors duration-300 hover:text-stone-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 motion-reduce:transition-none"
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={accept}
            className="bg-stone-900 px-7 py-3 font-serif text-base tracking-tight text-stone-50 transition-colors duration-300 hover:bg-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 motion-reduce:transition-none"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
