/**
 * Catálogo editorial de producto de TOTO.
 *
 * Diez piezas que recorren el catálogo de la marca de la gama alta integrada
 * a la puerta de entrada: cuatro NEOREST, tres WASHLET y tres opciones de
 * entrada (dos asientos y una cerámica suelta).
 *
 * El contenido es editorial: describe la pieza y para quién tiene sentido,
 * sin llamadas comerciales. Los datos técnicos proceden de la información
 * pública del fabricante (TOTO USA y TOTO Europe).
 *
 * Este archivo vive en `src/content` (texto) y no en `src/data/brands`, donde
 * está la selección mínima que consume la ficha de marca: aquí el producto se
 * describe con más detalle y se le asocia una imagen local.
 *
 * NOTA SOBRE LOS MODELOS. El catálogo cambia de un mercado a otro y por
 * temporadas, así que la lista sigue lo que hoy se puede ver en las webs
 * oficiales (TOTO Europe y TOTO USA) en lugar de un nombre fijo:
 *
 * - Los NEOREST AH y RH, todavía citados en notas de prensa, ya no figuran en
 *   el catálogo europeo: la gama NEOREST se reduce hoy a WX1 y WX2 (más las
 *   variantes en negro y blanco mate). Se han incluido esos dos modelos, que
 *   son además los que se venden en España.
 * - El histórico G4 se ha sustituido por el RG, el asiento de referencia de la
 *   marca en Europa, y por el G5A, el inodoro inteligente integrado de la
 *   gama WASHLET+.
 * - El C5 y el B200 aparecen como descatalogados en el mercado estadounidense
 *   y no existen en el europeo: su papel lo cubren el S2, el RG Lite y la
 *   cerámica CF.
 *
 * Las franjas de precio son orientativas (mercado español, IVA incluido) y
 * sirven para situar la pieza dentro del catálogo, no como tarifa.
 */

/** Gama del catálogo a la que pertenece la pieza. */
export type TotoRange = "NEOREST" | "WASHLET" | "ENTRADA";

/** Ficha editorial de una pieza de TOTO. */
export interface TotoProduct {
  /** Ancla estable para enlazar a la pieza dentro de la página de marca. */
  id: string;
  /** Identificador legible para URLs y nombres de archivo. */
  slug: string;
  /** Nombre comercial tal y como lo comunica el fabricante. */
  name: string;
  /** Gama del catálogo a la que pertenece. */
  range: TotoRange;
  /** Franja de precio orientativa: gama y horquilla aproximada. */
  priceRange: string;
  /** Para quién tiene sentido esta pieza. */
  audience: string;
  /** Retrato editorial de la pieza en dos o tres frases. */
  summary: string;
  /** Ruta local de la imagen de producto, sobre fondo blanco. */
  image: string;
  /** Texto alternativo descriptivo de la imagen. */
  imageAlt: string;
}

/**
 * Selección editorial de TOTO.
 *
 * El orden va de la pieza insignia a la más accesible: primero NEOREST, luego
 * los WASHLET y, al final, las opciones de entrada.
 */
export const totoProducts: TotoProduct[] = [
  {
    id: "neorest-nx2",
    slug: "neorest-nx2",
    name: "NEOREST® NX2",
    range: "NEOREST",
    priceRange: "Gama alta · Desde 4.500€",
    audience:
      "Quien busca la pieza insignia de la casa y dispone de un baño amplio para un inodoro de suelo.",
    summary:
      "El volumen más depurado del catálogo: un cuerpo continuo, sin aristas visibles, que esconde el mecanismo y la cisterna. Sobre la plataforma NEOREST añade la luz limpiadora ACTILIGHT y la doble descarga de 3,8 y 3,0 litros, con PREMIST, EWATER+ y secador de aire.",
    image: "/images/marcas/toto/neorest-nx2.jpg",
    imageAlt:
      "Inodoro inteligente TOTO NEOREST NX2 en cerámica blanca, con la línea de luz azul de ACTILIGHT entre la tapa y el cuerpo.",
  },
  {
    id: "neorest-nx1",
    slug: "neorest-nx1",
    name: "NEOREST® NX1",
    range: "NEOREST",
    priceRange: "Gama alta · Desde 4.500€",
    audience:
      "Baños con espacio: la pieza pide algo más de fondo que su hermana pequeña.",
    summary:
      "La misma plataforma que el NX2 en un cuerpo algo más largo y con mando tipo palanca. Lleva el repertorio completo —TORNADO FLUSH, CEFIONTECT, PREMIST, EWATER+, apertura y descarga automáticas, asiento climatizado, desodorizador y memoria para cuatro usuarios— y se diferencia por el tamaño y por la ausencia de ACTILIGHT.",
    image: "/images/marcas/toto/neorest-nx1.jpg",
    imageAlt:
      "Inodoro inteligente TOTO NEOREST NX1 de una pieza, en cerámica blanca y formas redondeadas.",
  },
  {
    id: "neorest-wx2",
    slug: "neorest-wx2",
    name: "NEOREST® WX2",
    range: "NEOREST",
    priceRange: "Gama alta · Desde 4.500€",
    audience:
      "Reformas con cisterna empotrada y suelo continuo, donde el inodoro debe flotar.",
    summary:
      "La lectura europea del NEOREST: inodoro suspendido, formas rectas y una tapa que apenas se separa del cuerpo. ACTILIGHT combina luz ultravioleta con una cerámica de dióxido de titanio para descomponer los residuos entre usos, mientras apertura, descarga y asiento responden a la presencia.",
    image: "/images/marcas/toto/neorest-wx2.jpg",
    imageAlt:
      "Inodoro suspendido TOTO NEOREST WX2 de formas rectas y tapa cerrada, en cerámica blanca.",
  },
  {
    id: "neorest-wx1",
    slug: "neorest-wx1",
    name: "NEOREST® WX1",
    range: "NEOREST",
    priceRange: "Gama alta · Desde 4.500€",
    audience:
      "Quien quiere el formato suspendido con la electrónica de la casa, sin añadidos.",
    summary:
      "Comparte cerámica y gesto con el WX2, pero renuncia a ACTILIGHT. Conserva lo esencial de la familia: PREMIST, EWATER+, agua templada continua, secador con regulación de calor, desodorizador automático y memoria para cuatro usuarios, gobernados por un mando en cuatro idiomas.",
    image: "/images/marcas/toto/neorest-wx1.jpg",
    imageAlt:
      "Inodoro suspendido TOTO NEOREST WX1 visto desde el lateral derecho, en cerámica blanca.",
  },
  {
    id: "washlet-g5a",
    slug: "washlet-g5a",
    name: "WASHLET® G5A",
    range: "WASHLET",
    priceRange: "Gama media-alta · 2.000€ - 3.500€",
    audience:
      "Quien quiere un inodoro inteligente compacto, de una sola pieza y sin obra.",
    summary:
      "Inodoro inteligente de una pieza y perfil bajo, con juntas ocultas para que no queden rincones donde se acumule la suciedad. TORNADO FLUSH con doble descarga de 4,5 y 3,8 litros, CEFIONTECT, PREMIST y EWATER+ sobre la varilla, más asiento climatizado, secador y mando a distancia.",
    image: "/images/marcas/toto/washlet-g5a.jpg",
    imageAlt:
      "Inodoro inteligente TOTO WASHLET G5A de una pieza en blanco, con su mando a distancia.",
  },
  {
    id: "washlet-rg",
    slug: "washlet-rg",
    name: "WASHLET® RG",
    range: "WASHLET",
    priceRange: "Gama media · 800€ - 1.500€",
    audience:
      "El estándar doméstico en España: se monta sobre cerámica TOTO o sobre un inodoro compatible.",
    summary:
      "El asiento más reconocible de la marca en Europa. Ofrece tres tipos de lavado —posterior, frontal y oscilante o masaje—, calentador de flujo continuo, EWATER+ en la varilla, PREMIST, absorbedor de olores, secador y descalcificación automática y manual.",
    image: "/images/marcas/toto/washlet-rg.jpg",
    imageAlt:
      "Asiento electrónico TOTO WASHLET RG instalado sobre un inodoro blanco, con su mando a distancia.",
  },
  {
    id: "washlet-s7a",
    slug: "washlet-s7a",
    name: "WASHLET® S7A",
    range: "WASHLET",
    priceRange: "Gama media · 800€ - 1.500€",
    audience:
      "Renovar el baño sin cambiar el inodoro: se instala como un asiento.",
    summary:
      "Asiento electrónico de perfil fino que se coloca sobre la tapa de un inodoro compatible, tradicional o de una pieza. Suma EWATER+, PREMIST, ducha aerada con oscilación, calentador instantáneo, secador de cinco niveles y memoria para cuatro usuarios.",
    image: "/images/marcas/toto/washlet-s7a.jpg",
    imageAlt:
      "Asiento electrónico TOTO WASHLET S7A en blanco, con la tapa cerrada y el mando a distancia.",
  },
  {
    id: "washlet-rg-lite",
    slug: "washlet-rg-lite",
    name: "WASHLET® RG Lite",
    range: "ENTRADA",
    priceRange: "Gama de entrada · 700€ - 900€",
    audience:
      "Primer Washlet, segunda residencia o reforma con presupuesto contenido.",
    summary:
      "La versión esencial del RG. Conserva el lavado con agua templada, el asiento climatizado, EWATER+, PREMIST, el cierre amortiguado y la descalcificación automática y manual; deja fuera las funciones de la gama alta. La forma más directa de incorporar la higiene con agua en casa.",
    image: "/images/marcas/toto/washlet-rg-lite.jpg",
    imageAlt:
      "Asiento electrónico TOTO WASHLET RG Lite aislado sobre fondo blanco, con la tapa cerrada.",
  },
  {
    id: "washlet-s2",
    slug: "washlet-s2",
    name: "WASHLET® S2",
    range: "ENTRADA",
    priceRange: "Gama de entrada · Menos de 600€",
    audience:
      "Inodoros estándar y presupuestos ajustados, sin renunciar a la electrónica.",
    summary:
      "Asiento de entrada con un perfil un 19 % más fino y calentador instantáneo, para no depender de un depósito de agua caliente. PREMIST, EWATER+ en la varilla, desodorizador automático, luz nocturna y panel de mandos en el brazo: la electrónica básica bien resuelta a precio de entrada.",
    image: "/images/marcas/toto/washlet-s2.jpg",
    imageAlt:
      "Asiento electrónico TOTO WASHLET S2 en blanco, con la tapa cerrada y su panel de mandos.",
  },
  {
    id: "ceramica-cf",
    slug: "ceramica-cf",
    name: "WC CF (CW142Y)",
    range: "ENTRADA",
    priceRange: "Gama de entrada · Menos de 500€",
    audience:
      "Proyectos con cisterna empotrada que resuelven el inodoro con cerámica y eligen el asiento aparte.",
    summary:
      "Cerámica suspendida sin reborde: al desaparecer el borde interior no queda rincón donde se acumule la suciedad, y el esmalte CEFIONTECT mantiene la superficie resbaladiza. La descarga TORNADO FLUSH barre toda la cubeta con un chorro circular y especialmente silencioso.",
    image: "/images/marcas/toto/inodoro-cf.jpg",
    imageAlt:
      "Inodoro suspendido TOTO de la colección CF en cerámica blanca, visto desde el lateral posterior.",
  },
];
