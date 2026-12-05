import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import SiloSubnav from "@/components/SiloSubnav";
import { totoProducts, type TotoRange } from "@/content/brands/toto-products";

/**
 * Ficha de marca de TOTO dentro del silo Marcas.
 *
 * Es la plantilla editorial que se reutilizará para el resto de fabricantes:
 * hero de sección, retrato de marca, pilares tecnológicos y catálogo de
 * producto agrupado por gamas. La ficha es contenido editorial: no incluye
 * llamadas comerciales.
 *
 * Se renderiza dentro del Layout global de `src/app/layout.tsx`, que ya
 * incluye el header, el `<main>` y el footer; por eso aquí no se vuelve a
 * envolver el contenido en otro `<main>`.
 */
export const metadata: Metadata = {
  alternates: {
    canonical: "/marcas/toto",
  },
  title: "TOTO: el estándar silencioso de la higiene",
  description:
    "Ficha editorial de TOTO: historia, filosofía de diseño y catálogo comentado de diez piezas, de la gama NEOREST a la entrada, dentro del directorio de marcas de Sui Magazine.",
  openGraph: {
    title: "TOTO: el estándar silencioso de la higiene",
    description:
      "El fabricante japonés que convirtió el inodoro en un objeto de precisión. Retrato de marca y selección de producto en Sui Magazine.",
    locale: "es_ES",
    type: "article",
  },
};

/** Datos que identifican a la marca, en formato de metadatos. */
const brandFacts = [
  { label: "Origen", value: "Japón" },
  { label: "Fundación", value: "1917" },
  { label: "Hito", value: "Washlet · 1980" },
  { label: "Territorio", value: "Higiene inteligente" },
];

/** Tecnologías que sostienen la promesa de la marca. */
const technologies = [
  {
    name: "EWATER+",
    description:
      "Agua electrolizada que se pulveriza sobre la cerámica después de cada uso para mantenerla limpia durante más tiempo.",
  },
  {
    name: "CEFIONTECT",
    description:
      "Esmalte cerámico de acabado ultraliso que dificulta la adherencia de residuos y reduce la necesidad de productos agresivos.",
  },
  {
    name: "PREMIST",
    description:
      "Una nebulización previa al uso que humedece la superficie y facilita que todo se arrastre con una descarga más ligera.",
  },
];

/**
 * Bloques de gama del catálogo de producto.
 *
 * `columns` reparte las tarjetas en escritorio: NEOREST respira en dos
 * columnas y las gamas de tres piezas forman una sola fila. En tablet siempre
 * dos columnas y en móvil una.
 */
const productRanges: {
  range: TotoRange;
  index: string;
  title: string;
  lead: string;
  columns: 2 | 3;
}[] = [
  {
    range: "NEOREST",
    index: "01",
    title: "Gama NEOREST",
    lead: "La cumbre del catálogo: cerámica y electrónica fundidas en una sola forma.",
    columns: 2,
  },
  {
    range: "WASHLET",
    index: "02",
    title: "Gama WASHLET",
    lead: "El estándar que llevó el agua templada al cuarto de baño doméstico.",
    columns: 3,
  },
  {
    range: "ENTRADA",
    index: "03",
    title: "Gama de entrada",
    lead: "La puerta de acceso a la higiene con agua, con la misma cerámica de la casa.",
    columns: 3,
  },
];

export default function TotoBrandPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* 1. Hero de sección: el mismo ritmo que el resto de páginas pilar. */}
      <section className="bg-stone-100 px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Link
            href="/marcas"
            className="inline-block border-b border-stone-300 pb-1 font-sans text-sm text-stone-600 transition hover:border-stone-900 hover:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
          >
            ← Directorio de marcas
          </Link>
          <div
            className="mx-auto mb-8 mt-10 h-px w-12 bg-sage"
            aria-hidden="true"
          ></div>
          <p className="font-sans text-eyebrow uppercase tracking-wider text-ink-muted">
            Marcas / Japón
          </p>
          <h1 className="mb-6 mt-4 text-balance font-serif text-h1 tracking-tight text-stone-900">
            TOTO
          </h1>
          <p className="mx-auto max-w-2xl font-sans text-body-lg leading-relaxed text-stone-600">
            El fabricante que enseñó al mundo a lavarse con agua. Un siglo de
            cerámica, ingeniería silenciosa y una idea sencilla: el baño también
            puede ser un lugar de cuidado.
          </p>
          <dl className="mx-auto mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-stone-300 pt-8 text-left sm:grid-cols-4">
            {brandFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-sans text-eyebrow uppercase text-ink-muted">
                  {fact.label}
                </dt>
                <dd className="mt-2 font-serif text-lg text-stone-900">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <SiloSubnav siloId="marcas" />
      {/* 2. Retrato de marca: imagen de producto sin recorte junto al relato. */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
          <figure>
            <div className="relative aspect-square overflow-hidden rounded-sm bg-stone-100">
              <Image
                src="/images/productos/toto-neorest-nx2.jpg"
                alt="Inodoro inteligente TOTO NEOREST NX2 de formas continuas en cerámica blanca."
                fill
                sizes="(min-width: 1024px) 512px, 100vw"
                className="object-contain"
              />
            </div>
            <figcaption className="mt-4 font-sans text-caption text-ink-muted">
              NEOREST NX2, la pieza que resume la filosofía de la casa.
            </figcaption>
          </figure>

          <div>
            <p className="font-sans text-eyebrow uppercase tracking-wider text-ink-muted">
              La marca
            </p>
            <h2 className="mb-6 mt-4 text-balance font-serif text-h2 tracking-tight text-stone-900">
              Una pregunta de 1917
            </h2>
            <div className="space-y-6 font-sans text-body-base leading-relaxed text-stone-700">
              <p>
                TOTO nació en Kitakyushu como un fabricante de cerámica
                sanitaria. La pregunta que ha guiado su catálogo durante más de
                un siglo sigue siendo la misma: cómo hacer que un gesto íntimo
                sea también un momento de bienestar.
              </p>
              <p>
                En 1980 presentó el primer Washlet, un asiento que incorporaba
                agua templada, secado y calor. Lo que entonces parecía un objeto
                de ciencia ficción se convirtió en un estándar doméstico en Japón
                y, cuatro décadas después, en el lenguaje con el que el baño
                europeo aprende a hablar de higiene.
              </p>
              <p>
                La gama NEOREST representa su versión más depurada: tecnología
                integrada, silencio y una forma que no necesita explicarse.
              </p>
            </div>
            <p className="mt-8 border-t border-stone-200 pt-6 font-sans text-caption text-ink-muted">
              Ficha editorial · Contenido elaborado por Sui Magazine con
              información pública del fabricante.
            </p>
          </div>
        </div>
      </section>
      {/* 3. Pilares tecnológicos: el relato técnico, sin tecnicismos. */}
      <section className="bg-stone-50 px-6 py-24">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 md:grid-cols-[1fr_0.85fr] md:gap-16">
          <div>
            <p className="font-sans text-eyebrow uppercase tracking-wider text-ink-muted">
              Tecnología
            </p>
            <h2 className="mb-6 mt-4 text-balance font-serif text-h2 tracking-tight text-stone-900">
              La innovación que no se anuncia
            </h2>
            <p className="mb-10 font-sans text-body-base leading-relaxed text-stone-700">
              En TOTO, la tecnología no se explica con pantallas: se esconde en
              la cerámica y en el agua. Tres desarrollos sostienen la promesa de
              limpieza y confort de casi toda su gama.
            </p>
            <dl className="space-y-8">
              {technologies.map((technology) => (
                <div
                  key={technology.name}
                  className="border-t border-stone-200 pt-6"
                >
                  <dt className="font-serif text-xl tracking-tight text-stone-900">
                    {technology.name}
                  </dt>
                  <dd className="mt-3 font-sans text-body-base leading-relaxed text-stone-700">
                    {technology.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <figure>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-stone-100">
              <Image
                src="/images/productos/toto-washlet.jpg"
                alt="Asiento electrónico TOTO Washlet con mando de control y tapa cerrada."
                fill
                sizes="(min-width: 1024px) 440px, 100vw"
                className="object-contain"
              />
            </div>
            <figcaption className="mt-4 font-sans text-caption text-ink-muted">
              El Washlet trasladó el bidé del cuarto de baño al propio inodoro.
            </figcaption>
          </figure>
        </div>
      </section>
      {/* 4. Selección de modelos: el catálogo completo, agrupado por gamas. */}
      <section className="bg-white px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-2xl">
            <p className="font-sans text-eyebrow uppercase tracking-wider text-ink-muted">
              Catálogo
            </p>
            <h2 className="mt-4 text-balance font-serif text-h2 tracking-tight text-stone-900">
              Selección de modelos
            </h2>
            <p className="mt-6 font-sans text-body-lg leading-relaxed text-stone-600">
              Un recorrido por la ingeniería de TOTO, desde la cumbre de la
              automatización hasta la democratización del confort.
            </p>
          </div>

          <div className="mt-20 space-y-20">
            {productRanges.map((group) => {
              const products = totoProducts.filter(
                (product) => product.range === group.range,
              );

              return (
                <div
                  key={group.range}
                  id={`gama-${group.range.toLowerCase()}`}
                  className="scroll-mt-24"
                >
                  <div className="border-t border-stone-300 pt-8">
                    <div className="flex flex-col gap-y-2 md:flex-row md:flex-wrap md:items-baseline md:justify-between md:gap-x-6">
                      <div className="flex items-baseline gap-4">
                        {/* Numeral ornamental: el orden lo aporta el propio bloque. */}
                        <span
                          className="font-serif text-lg text-ink-muted"
                          aria-hidden="true"
                        >
                          {group.index}
                        </span>
                        <h3 className="text-balance font-serif text-h3 tracking-tight text-stone-900">
                          {group.title}
                        </h3>
                      </div>
                      <span className="font-sans text-eyebrow uppercase tracking-wider text-ink-muted">
                        {products.length} piezas
                      </span>
                    </div>
                    <p className="mt-3 max-w-xl font-sans text-caption leading-relaxed text-ink-muted">
                      {group.lead}
                    </p>
                  </div>

                  <ul
                    className={`mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 ${
                      group.columns === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"
                    }`}
                  >
                    {products.map((product) => (
                      <li
                        key={product.id}
                        id={product.id}
                        className="scroll-mt-24"
                      >
                        <article>
                          <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-stone-100">
                            <Image
                              src={product.image}
                              alt={product.imageAlt}
                              fill
                              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 45vw, 90vw"
                              className="object-contain"
                            />
                          </div>
                          <h4 className="mt-6 text-balance font-serif text-xl tracking-tight text-stone-900">
                            {product.name}
                          </h4>
                          <p className="mt-3 font-sans text-xs uppercase tracking-wider text-stone-500">
                            {product.priceRange}
                          </p>
                          <p className="mt-3 line-clamp-3 font-sans text-sm leading-relaxed text-stone-600">
                            {product.summary}
                          </p>
                          <p className="mt-2 font-sans text-xs italic text-stone-500">
                            {product.audience}
                          </p>
                        </article>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
