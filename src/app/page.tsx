import Image from "next/image";
import Link from "next/link";

import SiloGrid from "@/components/SiloGrid";

export default function Home() {
  return (
    <>
      {/*
        A. Hero: imagen a sangre con overlay para garantizar legibilidad.

        LCP: `<Image priority>` en modo `fill` emite el `<link rel="preload"
        as="image">` con `fetchpriority="high"` y el mismo srcset que la imagen,
        de modo que se descarga una sola vez (≈86 KB en WebP para 1600 px; el
        optimizador topa en el tamaño del original y nunca reescala). La altura
        vive en CSS desde el primer render, así que la foto no provoca CLS.

        Ritmo vertical: el alto es `max(520px, 80vh)` en lugar de un valor fijo,
        para que en pantallas muy estrechas el bloque crezca con el texto en vez
        de recortarse (el `overflow-hidden` está para la imagen, no para el copy).
      */}
      <section className="relative flex min-h-[max(520px,80vh)] items-center justify-center overflow-hidden">
        <Image
          src="/images/hero-lujo-negro.jpg"
          alt="Baño de lujo contemporáneo con inodoro inteligente japonés, mármol negro y luz cálida indirecta"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-stone-950/50 via-stone-950/35 to-stone-950/70"
          aria-hidden="true"
        />

        {/*
          El aire entre eyebrow, titular y entradilla crece con el ancho: en
          móvil se mantiene el ritmo compacto (24/28 px) para no desbordar el
          alto del hero, y a partir de `md` los huecos pasan a 40 px, que es la
          proporción de revista. `max-w-3xl` (768 px) queda dentro del rango
          cómodo de lectura para el H1 y `max-w-2xl` (672 px) para el lead.
        */}
        <div className="relative z-10 mx-auto max-w-3xl px-6 py-6 text-center text-white">
          <p className="mb-6 text-eyebrow uppercase text-hero-ink md:mb-10">
            El ritual del agua · Nº 01
          </p>
          <h1 className="text-balance font-serif text-h1 tracking-tight max-[374px]:text-[2.5rem]">
            El nuevo ritual
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-body-lg text-white/85 md:mt-10">
            Más allá del inodoro convencional. Los inodoros inteligentes
            incorporan sistemas de higiene con agua y, según el modelo, funciones
            como el secado, la regulación de temperatura o la limpieza
            automática. Una evolución del baño tradicional que combina
            tecnología, diseño y confort para transformar una de nuestras rutinas
            más cotidianas.
          </p>
        </div>
      </section>

      {/* B. Introducción: párrafo manifiesto centrado. */}
      <section className="mx-auto max-w-3xl px-6 py-24 md:py-32">
        <span
          className="mx-auto mb-10 block h-px w-12 bg-stone-300"
          aria-hidden="true"
        />
        <p className="text-balance text-center font-serif text-2xl leading-relaxed text-stone-700 md:text-3xl md:leading-[1.45]">
          Existe un punto de no retorno en la experiencia del bienestar: una vez
          que el agua templada reemplaza al papel seco, el baño deja de ser una
          necesidad para convertirse en un ritual.
        </p>
      </section>

      {/* C. Los tres formatos: accesorio mecánico, tapa inteligente e inodoro completo. */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <div className="mb-16 text-center md:text-left">
          <span className="text-eyebrow uppercase tracking-wider text-ink-muted">
            DESCUBRE LOS FORMATOS
          </span>
          <h2 className="mt-4 mb-6 text-balance font-serif text-h2 tracking-tight text-stone-900">
            Una solución para cada necesidad.
          </h2>
          <p className="max-w-3xl text-body-lg leading-relaxed text-stone-600">
            Desde accesorios que se integran en el inodoro existente hasta
            sistemas inteligentes completamente integrados. La higiene con agua
            ofrece diferentes alternativas, adaptadas a cada espacio, estilo de
            vida y necesidad.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
          {/* Formato 1: Accesorio Mecánico */}
          <div className="group">
            <div className="mb-6 overflow-hidden bg-stone-100">
              <Image
                src="/images/formatos/accesorio-mecanico-lifestyle.jpg"
                alt="Inodoro tradicional con accesorio de bidé mecánico instalado en un baño luminoso con detalles de mimbre"
                width={800}
                height={600}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <h3 className="mb-3 text-h3 tracking-tight">
              El Accesorio Mecánico
            </h3>
            <p className="mb-6 text-body-base text-stone-600">
              La puerta de entrada más básica. No necesita electricidad, se
              conecta a la toma de agua y funciona con la presión de las
              cañerías.
            </p>
            <Link
              href="/guia"
              className="inline-block border-b border-stone-900 pb-1 font-sans text-sm text-stone-900 transition-all hover:border-stone-600 hover:text-stone-600"
            >
              Descubrir más en la Guía →
            </Link>
          </div>

          {/* Formato 2: Tapa Inteligente */}
          <div className="group">
            <div className="mb-6 overflow-hidden bg-stone-100">
              <Image
                src="/images/formatos/tapa-inteligente-marmol.jpg"
                alt="Inodoro con tapa inteligente y panel de control lateral en un baño de mármol gris y madera clara"
                width={800}
                height={600}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <h3 className="mb-3 text-h3 tracking-tight">
              La Tapa Inteligente
            </h3>
            <p className="mb-6 text-body-base text-stone-600">
              La favorita para quienes no quieren obras. Sustituye tu tapa
              actual y añade agua caliente, secado y asiento calefactado al
              instante.
            </p>
            <Link
              href="/guia"
              className="inline-block border-b border-stone-900 pb-1 font-sans text-sm text-stone-900 transition-all hover:border-stone-600 hover:text-stone-600"
            >
              Descubrir más en la Guía →
            </Link>
          </div>

          {/* Formato 3: Inodoro Completo */}
          <div className="group">
            <div className="mb-6 overflow-hidden bg-stone-100">
              <Image
                src="/images/formatos/inodoro-completo-wabi.jpg"
                alt="Inodoro inteligente de diseño integrado en un baño oscuro con revestimiento de listones de madera y luz natural"
                width={800}
                height={600}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <h3 className="mb-3 text-h3 tracking-tight">
              El Inodoro Completo
            </h3>
            <p className="mb-6 text-body-base text-stone-600">
              La inversión definitiva para reformas. Diseño espectacular, sin
              cables a la vista y con las funciones más avanzadas de
              automatización.
            </p>
            <Link
              href="/guia"
              className="inline-block border-b border-stone-900 pb-1 font-sans text-sm text-stone-900 transition-all hover:border-stone-600 hover:text-stone-600"
            >
              Descubrir más en la Guía →
            </Link>
          </div>
        </div>
      </section>

      {/* D. CTA: enlace a la guía esencial. */}
      <section className="px-6 py-24 text-center md:py-32">
        <Link
          href="/guia"
          className="inline-block border border-stone-900 px-6 py-3 text-sm font-medium tracking-wide text-stone-900 transition hover:bg-stone-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        >
          Descubre la guía esencial
        </Link>
      </section>

      {/* E. Manifiesto: pull quote de contraste antes de los artículos destacados. */}
      <section className="bg-stone-900 px-6 py-32 md:py-40">
        <div className="mx-auto max-w-4xl text-center">
          {/* Línea decorativa superior */}
          <div className="mx-auto mb-12 h-px w-16 bg-stone-500"></div>

          {/* Frase principal */}
          <blockquote className="mb-8 font-serif text-display leading-[1.04] tracking-tight text-white max-[767px]:text-[clamp(2.5rem,12vw,5rem)] md:text-[100px]">
            El baño no es un lugar.
            <br />
            Es el único momento del día que es solo tuyo.
          </blockquote>

          {/* Línea decorativa inferior */}
          <div className="mx-auto mt-12 h-px w-16 bg-stone-500"></div>
        </div>
      </section>

      {/* F. Silos: mapa completo de la arquitectura editorial. */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="mb-16 max-w-2xl">
          <span className="text-eyebrow uppercase tracking-wider text-ink-muted">
            Explora el magazine
          </span>
          <h2 className="mt-4 text-h3 tracking-tight">Seis silos, un mismo ritual</h2>
          <p className="mt-6 text-body-lg text-stone-600">
            Aprender, entender, cuidar, habitar, elegir y seguir. Cada silo
            ordena el contenido por la intención con la que llegas, no por el
            orden en que se publicó.
          </p>
        </div>

        <SiloGrid />
      </section>

      {/* G. Destacados: selección editorial de los tres artículos principales. */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <h2 className="mb-12 border-b border-stone-300 pb-4 text-h3 tracking-tight text-stone-900">
          Destacados
        </h2>

        <article className="border-b border-stone-200 py-12 last:border-b-0">
          <Link
            href="/articulos/bide-japones-sostenibilidad"
            className="group block"
          >
            <div className="flex flex-col items-start gap-8 md:flex-row md:gap-12">
              {/* Imagen a la izquierda */}
              <div className="w-full flex-shrink-0 overflow-hidden md:w-1/3">
                <Image
                  src="/images/articulos/sostenibilidad.jpg"
                  alt="Baño con bañera, lavabo de piedra y suelo de cantos rodados, junto a varias plantas de interior"
                  width={800}
                  height={600}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Contenido a la derecha */}
              <div className="w-full min-w-0 flex-1 pt-2">
                {/* Categoría arriba */}
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-eyebrow uppercase text-ink-muted">
                    Sostenibilidad
                  </span>
                  <span className="font-sans text-xs tracking-wide text-ink-muted">
                    Octubre 2026
                  </span>
                </div>

                {/* Título grande */}
                <h3 className="mb-4 text-h2 tracking-tight transition-colors group-hover:text-stone-600 max-[374px]:text-[2rem]">
                  SOSTENIBILIDAD
                </h3>

                {/* Titular descriptivo */}
                <p className="mb-6 text-body-lg leading-relaxed text-stone-700">
                  El baño invisible: tu inodoro es un paso significativo hacia
                  la reducción de residuos. Cada año, una familia media tira a
                  la basura el equivalente a casi 1 árbol maduro.
                </p>

                {/* Enlace sutil */}
                <span className="inline-block border-b border-stone-900 pb-1 font-sans text-sm text-stone-900 transition-all group-hover:border-stone-600 group-hover:text-stone-600">
                  Leer artículo →
                </span>
              </div>
            </div>
          </Link>
        </article>

        <article className="border-b border-stone-200 py-12 last:border-b-0">
          <Link href="/articulos/tapa-inteligente" className="group block">
            <div className="flex flex-col items-start gap-8 md:flex-row md:gap-12">
              {/* Imagen a la izquierda */}
              <div className="w-full flex-shrink-0 overflow-hidden md:w-1/3">
                <Image
                  src="/images/articulos/tapa-inteligente.jpg"
                  alt="Tapa inteligente de inodoro con calentamiento y control electrónico"
                  width={800}
                  height={600}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Contenido a la derecha */}
              <div className="w-full min-w-0 flex-1 pt-2">
                {/* Categoría arriba */}
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-eyebrow uppercase text-ink-muted">
                    Análisis técnico
                  </span>
                  <span className="font-sans text-xs tracking-wide text-ink-muted">
                    Octubre 2026
                  </span>
                </div>

                {/* Título grande */}
                <h3 className="mb-4 text-h2 tracking-tight transition-colors group-hover:text-stone-600 max-[374px]:text-[2rem]">
                  TAPA INTELIGENTE
                </h3>

                {/* Titular descriptivo */}
                <p className="mb-6 text-body-lg leading-relaxed text-stone-700">
                  Transformar tu baño sin obras. La guía definitiva sobre
                  materiales, calentamiento instantáneo y la batalla entre el
                  ABS y el Resix.
                </p>

                {/* Enlace sutil */}
                <span className="inline-block border-b border-stone-900 pb-1 font-sans text-sm text-stone-900 transition-all group-hover:border-stone-600 group-hover:text-stone-600">
                  Leer artículo →
                </span>
              </div>
            </div>
          </Link>
        </article>

        <article className="border-b border-stone-200 py-12 last:border-b-0">
          <Link href="/articulos/guia-instalacion" className="group block">
            <div className="flex flex-col items-start gap-8 md:flex-row md:gap-12">
              {/* Imagen a la izquierda */}
              <div className="w-full flex-shrink-0 overflow-hidden md:w-1/3">
                <Image
                  src="/images/articulos/instalacion.jpg"
                  alt="Herramientas y materiales preparados para instalar un bidé japonés sobre una superficie de piedra"
                  width={800}
                  height={600}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Contenido a la derecha */}
              <div className="w-full min-w-0 flex-1 pt-2">
                {/* Categoría arriba */}
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-eyebrow uppercase text-ink-muted">
                    Guía práctica
                  </span>
                  <span className="font-sans text-xs tracking-wide text-ink-muted">
                    Octubre 2026
                  </span>
                </div>

                {/* Título grande */}
                <h3 className="mb-4 text-h2 tracking-tight transition-colors group-hover:text-stone-600 max-[374px]:text-[2rem]">
                  INSTALACIÓN
                </h3>

                {/* Titular descriptivo */}
                <p className="mb-6 text-body-lg leading-relaxed text-stone-700">
                  Monta tu bidé japonés en 30 minutos. Paso a paso para
                  accesorios mecánicos, asientos inteligentes e inodoros
                  completos.
                </p>

                {/* Enlace sutil */}
                <span className="inline-block border-b border-stone-900 pb-1 font-sans text-sm text-stone-900 transition-all group-hover:border-stone-600 group-hover:text-stone-600">
                  Leer artículo →
                </span>
              </div>
            </div>
          </Link>
        </article>
      </section>
    </>
  );
}
