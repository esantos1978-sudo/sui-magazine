import type { Metadata } from "next";
import Link from "next/link";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * La página se renderiza dentro del Layout global definido en
 * `src/app/layout.tsx`. No se vuelve a envolver aquí para no duplicar
 * el header y el footer del magazine.
 */
export const metadata: Metadata = {
  alternates: {
    canonical: "/seleccion",
  },
  title: "Ranking 2026: Los Mejores Bidés Japoneses",
  description:
    "Análisis riguroso y honesto de los inodoros inteligentes que sí merecen la pena en España: siete modelos comparados por calidad-precio, funcionalidades, materiales y servicio técnico.",
  openGraph: {
    title: "Ranking 2026: Los Mejores Bidés Japoneses",
    description:
      "La Selección 2026: siete inodoros inteligentes analizados sin marketing ni promesas vacías.",
    locale: "es_ES",
    type: "article",
  },
};

/** Los cinco criterios editoriales que ordenan el ranking. */
const criteria = [
  {
    title: "Relación calidad-precio",
    text: "No el más barato, sino el más sólido por euro invertido.",
  },
  {
    title: "Funcionalidades reales",
    text: "Valoramos beneficios tangibles frente a marketing.",
  },
  {
    title: "Servicio técnico en España",
    text: "Garantía y recambios locales.",
  },
  {
    title: "Materiales y durabilidad",
    text: "Resinas, válvulas cerámicas, titanio.",
  },
  {
    title: "Opiniones de usuarios reales",
    text: "Tras meses de uso, cuando la novedad ya se ha apagado.",
  },
];

/**
 * Comprueba que la foto del producto existe en `public/` antes de pintarla.
 *
 * La imagen de Xiaomi nunca llegó a descargarse: `mi.com` responde HTTP 403 a
 * los clientes automatizados y no hay copia en el histórico del proyecto ni en
 * archivos web. Un `<img>` que apunta a un archivo inexistente devuelve 404 y
 * muestra el icono de imagen rota, así que la ficha cambia la foto por una
 * etiqueta tipográfica con el nombre del modelo. En cuanto se deposite el
 * archivo oficial en `public/images/productos/`, la foto vuelve sin tocar este
 * código: la página se prerenderiza, por lo que la comprobación se resuelve en
 * el build.
 */
const hasProductImage = (publicPath: string) =>
  existsSync(join(process.cwd(), "public", publicPath));

/**
 * Marco 4:3 de la ficha, compartido por la foto y por la etiqueta que la
 * sustituye cuando el archivo no existe. Al ser el mismo contenedor, el ritmo
 * vertical de la rejilla no cambia según haya imagen o no.
 */
const productFrame =
  "mb-8 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-sm bg-stone-50";

type SelectionProduct = {
  /** Nombre comercial del modelo. */
  name: string;
  /**
   * Ruta pública de la imagen del producto. Puede no existir todavía: mientras
   * el archivo no esté en `public/`, la ficha muestra en su lugar una etiqueta
   * tipográfica con el nombre del modelo.
   */
  image: string;
  /** Eslogan editorial de una línea. */
  tagline: string;
  /** Formato del producto dentro de la familia washlet. */
  type: string;
  /** Precio orientativo en el mercado español. */
  price: string;
  /** Representación visual de la puntuación (estrellas). */
  rating: string;
  /** Puntuación legible para lectores de pantalla. */
  ratingLabel: string;
  /** Punto fuerte principal. */
  best: string;
  /** Limitación o matiz a considerar. */
  consider: string;
  /** Perfil de usuario al que se dirige. */
  idealFor: string;
  /** Reseña editorial de cierre. */
  review: string;
};

/** Los siete modelos que componen el ranking 2026, de mejor a peor valoración. */
const products: SelectionProduct[] = [
  {
    name: "Nashi Aldara iPlus 5",
    image: "/images/productos/nashi-aldara-iplus5.jpg",
    tagline: "El inodoro completo más avanzado y equilibrado.",
    type: "Inodoro Completo",
    price: "Desde ~1.690 €",
    rating: "⭐⭐⭐⭐⭐",
    ratingLabel: "5 de 5",
    best: "Inyector de titanio bacteriostático y sistema de lavado ciclónico que ahorra entre el 37% y el 58% de agua.",
    consider:
      "Requiere sustituir tu váter actual y una mínima intervención de fontanería.",
    idealFor:
      "Reformas integrales y usuarios que buscan automatización total (“cero contacto”).",
    review:
      "El buque insignia de la marca que lidera el sector en España. Al carecer de cisterna, utiliza un sistema de descarga ciclónica. La tapa se abre por sensor de presencia, cuenta con un mando inalámbrico intuitivo y descarga el agua automáticamente al terminar. Nashi ofrece 5 años de garantía y un excelente servicio técnico en España.",
  },
  {
    name: "eQiik Pro",
    image: "/images/productos/eqiik-pro.jpg",
    tagline: "La compra inteligente: prestaciones premium a precio imbatible.",
    type: "Inodoro Completo",
    price: "~699 €",
    rating: "⭐⭐⭐⭐½",
    ratingLabel: "4,5 de 5",
    best: "Relación calidad-precio insuperable. Ofrece funciones de inodoros que cuestan el doble.",
    consider:
      "Marca menos conocida que gigantes como Roca, pero respaldada por 20 años de experiencia.",
    idealFor:
      "Quienes quieren dar el salto al inodoro completo sin gastar más de 1.000 €.",
    review:
      "La irrupción de eQiik ha agitado el mercado. Por un precio que habitualmente solo compra una tapa de gama alta, ofrecen un inodoro completo con lavado de agua caliente, asiento calefactado y secado. La versión Pro añade apertura y cierre automáticos.",
  },
  {
    name: "TOTO Neorest",
    image: "/images/productos/toto-neorest.jpg",
    tagline: "La máxima expresión del lujo asiático.",
    type: "Inodoro Completo Integrado",
    price: "~2.170 €+",
    rating: "⭐⭐⭐⭐",
    ratingLabel: "4 de 5",
    best: "Obra maestra de la ingeniería. Calidad de materiales extrema y tecnología Dual-Max Cyclone.",
    consider:
      "Distribución y servicio técnico en España prácticamente nulos. Riesgo en soporte postventa.",
    idealFor:
      "Presupuestos sin límite y usuarios sibaritas que exigen la marca original.",
    review:
      "TOTO inventó el concepto en 1980. Cuenta con esmalte SanaGloss, memorias de usuario y diseño inconfundible. Sin embargo, su puntuación baja ligeramente por el contexto español: comprarlo aquí implica asumir riesgos de soporte técnico y precios de importación.",
  },
  {
    name: "Nashi Deluxe Pro",
    image: "/images/productos/nashi-deluxe-pro.jpg",
    tagline: "La tapa inteligente indestructible.",
    type: "Tapa Inteligente",
    price: "~400 € - 900 €",
    rating: "⭐⭐⭐⭐½",
    ratingLabel: "4,5 de 5",
    best: "Fabricada en Resix, material termoendurecido que soporta más de 150 kg de peso.",
    consider: "No incluye apertura automática de la tapa al acercarse.",
    idealFor:
      "Cuidadores, personas de peso elevado, y baños donde se necesite usar la tapa cerrada como asiento.",
    review:
      "La inmensa mayoría de tapas son de plástico ABS y no permiten sentarse encima cerradas. El Nashi Deluxe Pro cambia las reglas al usar Resix, similar a las encimeras de cocina. Incluye secado optimizado (Movdri) y cierre amortiguado.",
  },
  {
    name: "Vogo VB4000 SE",
    image: "/images/productos/vogo-vb4000.jpg",
    tagline: "El rey de las funciones terapéuticas.",
    type: "Tapa Inteligente / Inodoro Avanzado",
    price: "~1.000 € - 1.200 €",
    rating: "⭐⭐⭐⭐",
    ratingLabel: "4 de 5",
    best: "Esterilización por luz ultravioleta (UV) y su exclusivo modo “Turbo Wash”.",
    consider:
      "Construido en plástico ABS, algo más delicado que las resinas termoendurecidas a largo plazo.",
    idealFor:
      "Personas con estreñimiento crónico o necesidades digestivas específicas.",
    review:
      "Procedente de Corea, viene cargado con funciones orientadas a la salud. Su gran baza es la esterilización UV y el modo Turbo Wash, que proyecta un chorro concentrado para estimular y ayudar en problemas de estreñimiento.",
  },
  {
    name: "Xiaomi Smart Toilet Seat",
    image: "/images/productos/xiaomi-smart-seat.jpg",
    tagline: "La puerta de entrada económica.",
    type: "Tapa Inteligente",
    price: "~190 € - 400 €",
    rating: "⭐⭐⭐½",
    ratingLabel: "3,5 de 5",
    best: "Precio muy accesible para iniciarse en el mundo de los bidés japoneses.",
    consider:
      "Materiales básicos y soporte técnico postventa no tan especializado como marcas de sanitarios.",
    idealFor:
      "Pisos de alquiler y usuarios con presupuesto ajustado que quieren probar la tecnología.",
    review:
      "Xiaomi ha democratizado el sector. Ofrece las funcionalidades esenciales: lavado con agua caliente, control de presión y asiento calefactado. Cumple perfectamente su función, aunque no llega a la durabilidad de marcas premium.",
  },
  {
    name: "Brondell Swash S101",
    image: "/images/productos/brondell-swash-s101.jpg",
    tagline: "Fiabilidad mecánica absoluta sin enchufes.",
    type: "Accesorio / Tapa Mecánica",
    price: "< 100 €",
    rating: "⭐⭐⭐⭐",
    ratingLabel: "4 de 5",
    best: "Funciona con la presión de la cañería. Cero electrónica equivale a cero averías complejas.",
    consider:
      "El agua sale a temperatura ambiente y carece de secado o asiento calefactado.",
    idealFor:
      "Baños sin enchufe cercano, presupuestos muy reducidos o segundas residencias.",
    review:
      "Va a contracorriente. Utiliza una válvula de cerámica interna para garantizar cientos de miles de ciclos sin fugas. El chorro tiene mucha fuerza. Aunque en invierno el agua sale fría, los usuarios se acostumbran rápido a cambio de una fiabilidad brutal.",
  },
];

export default function SeleccionPage() {
  return (
    <>
      {/* 1. Hero de sección: fondo plano, misma calma editorial que la guía. */}
      <section className="flex h-[50vh] min-h-[380px] items-center justify-center bg-stone-100 px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-6 text-eyebrow uppercase text-ink-muted">
            Selección · Sui Magazine
          </p>
          <h1 className="text-balance font-serif text-h1 tracking-tight text-stone-900">
            La Selección 2026
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-sans text-body-lg text-stone-600">
            Análisis riguroso y honesto de los inodoros inteligentes que sí
            merecen la pena en España.
          </p>
        </div>
      </section>

      {/* 2. Criterios editoriales que ordenan el ranking. */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <h2 className="mb-8 text-balance font-serif text-h2 tracking-tight text-stone-900">
          Nuestros criterios de selección
        </h2>

        <ol className="space-y-7">
          {criteria.map((criterion, index) => (
            <li
              key={criterion.title}
              className="flex gap-5 border-t border-stone-200 pt-7 first:border-t-0 first:pt-0"
            >
              <span
                className="flex-none font-serif text-lg leading-none text-ink-muted"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="font-sans text-base leading-relaxed text-stone-600">
                <strong className="font-semibold text-stone-800">
                  {criterion.title}.
                </strong>{" "}
                {criterion.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Ranking: una ficha editorial por modelo. */}
      <section className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-center text-eyebrow uppercase text-ink-muted">
          Ranking 2026
        </p>
        <h2 className="mb-16 mt-4 text-balance text-center font-serif text-h2 tracking-tight text-stone-900">
          Los 7 mejores modelos del mercado
        </h2>

        <div>
          {products.map((product, index) => (
            <article
              key={product.name}
              className="border-b border-stone-200 py-12 first:pt-0"
            >
              {hasProductImage(product.image) ? (
                <div className={productFrame}>
                  {/* Se usa <img> estándar por requisito de diseño editorial. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain p-4 transition-transform duration-500 hover:scale-105"
                  />
                </div>
              ) : (
                /*
                 * Reserva tipográfica: mientras no exista la foto, el marco 4:3
                 * muestra el nombre del modelo en serif y en gris secundario,
                 * como etiqueta de catálogo. Se mantiene el ritmo de la rejilla
                 * sin inventar una imagen que no corresponde al modelo. No se
                 * oculta a lectores de pantalla (`aria-hidden` se reserva para
                 * lo decorativo): es texto real que además repite, sin aportar
                 * datos nuevos, el nombre del `h3` inmediatamente posterior.
                 */
                <div className={productFrame}>
                  <p className="max-w-xs text-balance text-center font-serif text-body-lg text-stone-500">
                    {product.name}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-5 sm:flex-row sm:gap-8">
                <span
                  className="flex-none font-serif text-4xl leading-none text-ink-muted sm:w-16 sm:pt-1"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-h3 text-stone-900">
                    {product.name}
                  </h3>
                  <p className="mb-6 mt-2 font-sans italic text-ink-muted">
                    {product.tagline}
                  </p>

                  <dl className="grid grid-cols-1 gap-x-8 gap-y-5 border-y border-stone-200/80 py-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-eyebrow uppercase text-ink-muted">
                        Tipo
                      </dt>
                      <dd className="mt-2 font-sans text-caption text-stone-700">
                        {product.type}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-eyebrow uppercase text-ink-muted">
                        Precio orientativo
                      </dt>
                      <dd className="mt-2 font-sans text-caption text-stone-700">
                        {product.price}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-eyebrow uppercase text-ink-muted">
                        Puntuación
                      </dt>
                      <dd className="mt-2 font-sans text-caption text-stone-700">
                        <span role="img" aria-label={product.ratingLabel}>
                          {product.rating}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <dl className="mt-6 space-y-4 font-sans text-body-base">
                    <div>
                      <dt className="font-bold text-stone-800">Lo mejor:</dt>
                      <dd className="mt-1 text-stone-600">{product.best}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-stone-800">
                        A tener en cuenta:
                      </dt>
                      <dd className="mt-1 text-stone-600">
                        {product.consider}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-stone-800">Ideal para:</dt>
                      <dd className="mt-1 text-stone-600">
                        {product.idealFor}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-6 font-sans text-base leading-relaxed text-stone-600">
                    {product.review}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. CTA de cierre: vuelta a la guía de formatos. */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 text-balance font-serif text-h2 tracking-tight text-stone-900">
            ¿Quieres afinar aún más tu búsqueda?
          </h2>
          <p className="mb-8 font-sans leading-relaxed text-stone-600">
            Explora nuestra guía esencial para entender qué formato encaja en tu
            baño antes de decidir.
          </p>
          <Link
            href="/guia"
            className="inline-block border border-stone-900 px-6 py-3 text-sm font-medium tracking-wide text-stone-900 transition hover:bg-stone-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
          >
            Volver a la Guía
          </Link>
        </div>
      </section>
    </>
  );
}

