"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Menú móvil de Sui Magazine.
 *
 * La navegación de escritorio sigue viviendo en `Layout.tsx`; este componente
 * sólo aparece por debajo de `md` y sustituye el scroll horizontal por un panel
 * a pantalla completa. Se renderiza dentro del mismo `<header>` de `Layout`,
 * de modo que cabecera y menú son una sola pieza en todas las rutas.
 *
 * Decisiones de interacción:
 * - El panel queda montado y se oculta con `visibility`, lo que permite animar
 *   apertura y cierre sin temporizadores de desmontaje. `visibility: hidden`
 *   también lo saca del orden de tabulación cuando está cerrado.
 * - El scroll del documento se bloquea con `overflow: hidden` en `html` y
 *   `body`: la posición de lectura no se mueve y se restaura al cerrar.
 * - El foco entra en el botón de cierre, queda atrapado en el diálogo y vuelve
 *   al disparador cuando el menú se cierra.
 */

/** Id estable: sólo existe una instancia del menú por página. */
const PANEL_ID = "mobile-menu";

/**
 * Desfase entre filas al abrir (30 ms por fila). Da ritmo editorial sin
 * retrasar la lectura; con movimiento reducido las transiciones no existen.
 */
const stagger = (index: number, open: boolean) =>
  open ? `${index * 30}ms` : "0ms";

type MobileMenuLink = {
  /** Etiqueta visible de la categoría. */
  label: string;
  /** Ruta de la página pilar del silo. */
  href: string;
};

type MobileMenuProps = {
  /** Las seis categorías del magazine, en el orden de `silos`. */
  items: MobileMenuLink[];
};

export default function MobileMenu({ items }: MobileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  /** Cierre al cambiar de ruta, aunque la navegación no venga del menú. */
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /** Si el viewport pasa a escritorio, se cierra y se libera el scroll. */
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const trigger = triggerRef.current;
    const closeButton = closeRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { body, documentElement } = document;
    const previousOverflowBody = body.style.overflow;
    const previousOverflowRoot = documentElement.style.overflow;

    body.style.overflow = "hidden";
    documentElement.style.overflow = "hidden";

    /*
     * El panel entra con una transición de `visibility`, así que en el primer
     * frame todavía no es enfocable y `focus()` se ignoraría. Esperamos dos
     * frames para que el diálogo sea visible antes de mover el foco.
     */
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => closeButton?.focus());
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      body.style.overflow = previousOverflowBody;
      documentElement.style.overflow = previousOverflowRoot;
      (trigger ?? previouslyFocused)?.focus();
    };
  }, [open]);

  return (
    <>
      {/* Disparador: sólo móvil. Alineado al margen derecho del contenedor. */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={PANEL_ID}
        aria-haspopup="dialog"
        className="group -mr-2 flex h-11 items-center gap-3 px-2 font-sans text-eyebrow uppercase tracking-[0.22em] text-stone-600 transition-colors duration-300 hover:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 motion-reduce:transition-none md:hidden"
      >
        <span>Menú</span>
        <span aria-hidden="true" className="relative block h-3.5 w-5">
          <span className="absolute left-0 top-0 h-px w-4 bg-current transition-all duration-300 group-hover:w-5 motion-reduce:transition-none" />
          <span className="absolute bottom-0 left-0 h-px w-5 bg-current transition-all duration-300 group-hover:w-4 motion-reduce:transition-none" />
        </span>
      </button>

      {/*
        Panel a pantalla completa. `z-[60]` lo sitúa por encima del header
        sticky (`z-50`) y `h-dvh` evita que la barra del navegador móvil recorte
        el pie del menú; si el navegador no soporta `dvh`, prevalece `inset-0`.
      */}
      <div
        ref={panelRef}
        id={PANEL_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Menú de secciones"
        aria-hidden={!open}
        tabIndex={-1}
        className={`fixed inset-0 z-[60] flex h-dvh flex-col bg-stone-50 transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {/* Cabecera del panel: mismo ritmo que el header del magazine. */}
        <div className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-stone-200/80 px-6">
          <Link
            href="/"
            onClick={close}
            aria-label="Sui Magazine, inicio"
            className="font-serif text-3xl tracking-tight text-stone-900 transition-colors duration-300 hover:text-stone-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 motion-reduce:transition-none"
          >
            Sui
          </Link>

          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="group -mr-2 flex h-11 items-center gap-3 px-2 font-sans text-eyebrow uppercase tracking-[0.22em] text-stone-600 transition-colors duration-300 hover:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 motion-reduce:transition-none"
          >
            <span>Cerrar</span>
            <span aria-hidden="true" className="relative block h-4 w-4">
              <span className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 rotate-45 bg-current" />
              <span className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 -rotate-45 bg-current" />
            </span>
          </button>
        </div>

        {/* Índice de secciones: numeración discreta y reglas finas. */}
        <nav
          aria-label="Navegación principal"
          className="flex-1 overflow-y-auto overscroll-contain px-6 pb-12 pt-10"
        >
          <p className="font-sans text-eyebrow uppercase tracking-[0.22em] text-ink-muted">
            Secciones
          </p>

          <ul className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
            {items.map((item, index) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <li
                  key={item.href}
                  className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
                    open
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-0"
                  }`}
                  style={{ transitionDelay: stagger(index, open) }}
                >
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className="group flex min-h-14 items-baseline gap-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
                  >
                    <span
                      aria-hidden="true"
                      className={`font-sans text-xs tabular-nums tracking-[0.22em] transition-colors duration-300 ${
                        active
                          ? "text-stone-900"
                          : "text-ink-muted group-hover:text-stone-900"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-sans text-xs text-stone-400"
                    >
                      —
                    </span>
                    <span className="font-serif text-3xl leading-none tracking-tight text-stone-900 sm:text-4xl">
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`ml-auto self-center font-sans text-sm text-ink-muted transition-all duration-300 ${
                        active
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Cierre de marca: el tagline del footer, sin competir con el índice. */}
        <div className="shrink-0 border-t border-stone-200 px-6 py-6">
          <p className="font-sans text-eyebrow uppercase tracking-[0.22em] text-ink-muted">
            Bienestar · Diseño · Higiene inteligente
          </p>
        </div>
      </div>
    </>
  );
}
