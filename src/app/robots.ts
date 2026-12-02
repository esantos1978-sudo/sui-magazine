import type { MetadataRoute } from "next";

/**
 * Reglas de rastreo del sitio.
 *
 * Los recursos de `/_next/` no se bloquean: Googlebot necesita
 * `/_next/static/` (CSS y JavaScript compilados) y `/_next/image` (imágenes
 * optimizadas) para renderizar la página. Bloquearlos deja la captura de
 * renderizado sin estilos y sin imágenes. Como el comodín `*` cubre también a
 * Googlebot-Image, la ruta de imágenes queda accesible sin un user-agent extra.
 *
 * El sitemap apunta al dominio de producción previsto. Si el proyecto se
 * despliega en otro dominio, debe actualizarse esta URL antes de publicar.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Se permiten explícitamente los recursos de renderizado público.
      allow: ["/", "/_next/static/", "/_next/image"],
      // Solo la API queda fuera del rastreo: no aporta contenido público y no
      // interviene en el renderizado.
      disallow: ["/api/"],
    },
    sitemap: "https://suimagazine.com/sitemap.xml",
  };
}
