import type { Metadata } from "next";

import CategoryHero from "@/components/CategoryHero";

/**
 * Metodología editorial: hace explícito el modelo de financiación del magazine
 * y el criterio con el que se identifica la naturaleza de cada contenido.
 */
export const metadata: Metadata = {
  alternates: {
    canonical: "/metodologia",
  },
  title: "Metodología editorial",
  description:
    "El modelo editorial de Sui Magazine: financiación mediante acuerdos comerciales transparentes con fabricantes y marcas del sector, y publicidad contextual.",
  openGraph: {
    title: "Metodología editorial",
    description:
      "Cómo trabajamos para ofrecerte información rigurosa y transparente sobre el baño y la higiene contemporánea.",
    locale: "es_ES",
    type: "website",
  },
};

type MethodologyBlock = {
  /** Etiqueta corta del eyebrow, en minúsculas de estilo editorial. */
  eyebrow: string;
  /** Título del bloque, con el número visible en dos dígitos. */
  title: string;
  /** Párrafos que desarrollan la idea. */
  paragraphs: string[];
};

/** Bloques que ordenan el relato del modelo editorial. */
const methodologyBlocks: MethodologyBlock[] = [
  {
    eyebrow: "Financiación",
    title: "01 · Modelo editorial y financiación",
    paragraphs: [
      "SUI Magazine es una publicación editorial especializada en el baño inteligente. Nuestro contenido se financia mediante acuerdos comerciales transparentes con fabricantes y marcas del sector, y mediante publicidad contextual.",
    ],
  },
  {
    eyebrow: "Criterio editorial",
    title: "02 · Transparencia y criterio",
    paragraphs: [
      "Cuando un contenido se realiza en colaboración con una marca, se indica explícitamente al inicio de la pieza.",
      "Las opiniones y criterios editoriales son siempre nuestros, incluso en los contenidos colaborativos. No aceptamos pagos por posicionamiento en comparativas ni comisiones por venta directa de productos.",
    ],
  },
];

export default function MetodologiaPage() {
  return (
    <>
      {/* 1. Hero institucional con el único H1 de la página. */}
      <CategoryHero
        eyebrow="Transparencia"
        titulo="Nuestra metodología"
        descripcion="Cómo trabajamos para ofrecerte información rigurosa y transparente."
        imagenSrc="/images/guia/bano_tradicional.jpg"
        alt="Baño japonés tradicional con ofuro de madera y luz natural"
      />

      {/* 2. Bloques del modelo editorial, alternando fondos como en el resto del sitio. */}
      {methodologyBlocks.map((block, index) => (
        <section
          key={block.title}
          className={`px-6 py-24 ${index % 2 === 0 ? "bg-white" : "bg-stone-50"}`}
        >
          <div className="mx-auto max-w-3xl">
            <p className="font-sans text-eyebrow uppercase tracking-wider text-ink-muted">
              {block.eyebrow}
            </p>
            <h2 className="mt-4 text-balance font-serif text-h2 tracking-tight text-stone-900">
              {block.title}
            </h2>
            <div className="mt-8 space-y-6 font-sans text-body-lg leading-relaxed text-stone-700">
              {block.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
