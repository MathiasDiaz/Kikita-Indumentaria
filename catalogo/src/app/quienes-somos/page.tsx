import Link from 'next/link';
import type { Metadata } from 'next';

import JsonLd from '@/app/componentes/JsonLd';
import MapaBajoDemanda from '@/app/componentes/MapaBajoDemanda';
import { titulos, WHATSAPP_URL } from '@/app/componentes/tienda';
import { urlFiltro } from '@/lib/rutas';
import { FERIA, MAPAS, NOMBRE_SITIO, OG_BASE, REDES, RETIRO, SITE_URL } from '@/lib/sitio';

const TITULO = '¿Quiénes somos?';
const DESCRIPCION = `Conocé ${NOMBRE_SITIO}: tienda de ropa para hombre y mujer de San Miguel de Tucumán. Cómo comprar, envíos, retiro, feria y medios de pago.`;

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: '/quienes-somos' },
  openGraph: { ...OG_BASE, title: `${TITULO} | ${NOMBRE_SITIO}`, description: DESCRIPCION, url: '/quienes-somos' },
};

const enlace = 'font-semibold underline underline-offset-4';

export default function QuienesSomos() {
  const datos = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${SITE_URL}/quienes-somos#pagina`,
    url: `${SITE_URL}/quienes-somos`,
    name: `${TITULO} | ${NOMBRE_SITIO}`,
    description: DESCRIPCION,
    inLanguage: 'es-AR',
    about: { '@id': `${SITE_URL}/#tienda` },
    isPartOf: { '@id': `${SITE_URL}/#sitio` },
  };

  return (
    <main id="contenido" className="mx-auto w-full max-w-[900px] px-[5%] pb-24 pt-6 md:pb-24 md:pt-8">
      <JsonLd datos={datos} />

      <nav aria-label="Ruta" className="mb-4 text-[13px] text-[#767677]">
        <Link href="/" className="hover:text-black hover:underline">Inicio</Link>
        <span className="mx-2">/</span>
        <span className="text-black">{TITULO}</span>
      </nav>

      <h1 className={`${titulos.className} mb-6 text-[38px] font-extrabold uppercase leading-none tracking-tight md:text-[56px]`}>
        {TITULO}
      </h1>

      <div className="space-y-4 text-[15px] leading-relaxed text-[#333] md:text-[16px]">
        <p>
          {NOMBRE_SITIO} es una tienda de ropa para hombre y mujer de San Miguel de Tucumán. Armamos nuestro catálogo con prendas pensadas
          para el día a día: pantalones, tops, remeras y accesorios que se combinan fácil y te permiten renovar tu estilo sin complicarte.
        </p>

        <h2 className={`${titulos.className} !mt-8 text-[28px] font-extrabold uppercase leading-none tracking-tight md:text-[34px]`}>
          Cómo comprar
        </h2>
        <p>
          Podés recorrer todo el catálogo desde el celular, ver la <Link href={urlFiltro({ genero: 'mujer' })} className={enlace}>ropa de mujer</Link> o
          la <Link href={urlFiltro({ genero: 'hombre' })} className={enlace}>ropa de hombre</Link>, filtrar por categoría y por precio, y
          sumar tus favoritos al carrito. Cuando termines, enviás el pedido por WhatsApp y te confirmamos talles, stock y la forma de entrega.
        </p>

        <h2 className={`${titulos.className} !mt-8 text-[28px] font-extrabold uppercase leading-none tracking-tight md:text-[34px]`}>
          Envíos, retiro y feria
        </h2>
        <p>
          Hacemos envíos a todo Tucumán, y también podés retirar tu compra en {RETIRO.texto}. Además, {NOMBRE_SITIO} tiene su puesto en la feria
          de {FERIA.lugar}: {FERIA.dias.toLowerCase()}, de {FERIA.horario}, donde podés ver las prendas en persona y conocer las novedades.
        </p>

        <h2 className={`${titulos.className} !mt-8 text-[28px] font-extrabold uppercase leading-none tracking-tight md:text-[34px]`}>
          Dónde encontrarnos
        </h2>
        <div className="grid gap-x-8 gap-y-8 !mt-5 md:grid-cols-2 md:gap-y-0">
          <MapaBajoDemanda
            titulo="Punto de retiro"
            direccion={RETIRO.texto}
            incrustado={MAPAS.retiro.incrustado}
            enlace={MAPAS.retiro.enlace}
          />
          <MapaBajoDemanda
            titulo="Feria"
            direccion={`${FERIA.lugar} · ${FERIA.dias}, ${FERIA.horario}`}
            incrustado={MAPAS.feria.incrustado}
            enlace={MAPAS.feria.enlace}
          />
        </div>

        <h2 className={`${titulos.className} !mt-8 text-[28px] font-extrabold uppercase leading-none tracking-tight md:text-[34px]`}>
          Medios de pago y contacto
        </h2>
        <p>
          Aceptamos pagos en efectivo y por transferencia. Si tenés dudas sobre un talle o querés saber si una prenda está disponible,{' '}
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={enlace}>escribinos por WhatsApp</a>. Y para ver los nuevos
          ingresos de ropa para mujer y para hombre, seguinos en{' '}
          <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className={enlace}>Instagram</a> y{' '}
          <a href={REDES.facebook} target="_blank" rel="noopener noreferrer" className={enlace}>Facebook</a> como Kikita Ind.
        </p>
      </div>

      <Link
        href="/filtro"
        className="mt-10 inline-flex h-12 items-center border border-black px-10 text-[13px] font-bold uppercase tracking-[0.08em] transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        Ver el catálogo
      </Link>
    </main>
  );
}
