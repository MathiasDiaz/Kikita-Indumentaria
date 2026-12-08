import Link from 'next/link';
import type { Metadata } from 'next';

import BarraAnuncios from '@/app/componentes/BarraAnuncios';
import HeroSlider, { type Slide } from '@/app/componentes/HeroSlider';
import CategoriasCarrusel, { type CategoriaItem } from '@/app/componentes/CategoriasCarrusel';
import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import JsonLd from '@/app/componentes/JsonLd';
import { titulos, WHATSAPP_NUMERO, WHATSAPP_URL } from '@/app/componentes/tienda';
import { obtenerCatalogo } from '@/lib/productos';
import { normalizar } from '@/lib/formato';
import { urlFiltro } from '@/lib/rutas';
import { DESCRIPCION_SITIO, FERIA, LOGO_URL, NOMBRE_SITIO, NOMBRES_ALTERNATIVOS, MAPAS, OG_BASE, REDES, RETIRO, SITE_URL, ZONAS_ENVIO } from '@/lib/sitio';
import type { ProductoPublico } from '@/lib/tipos';

export const revalidate = 60;

const TITULO = `${NOMBRE_SITIO} | Ropa para hombre y mujer en Tucumán`;

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRIPCION_SITIO,
  alternates: { canonical: '/' },
  openGraph: { ...OG_BASE, title: TITULO, description: DESCRIPCION_SITIO, url: '/' },
};

const CATEGORIAS = [
  { nombre: 'Mujer', href: urlFiltro({ genero: 'mujer' }), clave: 'mujer' },
  { nombre: 'Hombre', href: urlFiltro({ genero: 'hombre' }), clave: 'hombre' },
  { nombre: 'Pantalones', href: urlFiltro({ categoria: 'pantalones' }), clave: 'pantalon' },
  { nombre: 'Tops', href: urlFiltro({ categoria: 'tops' }), clave: 'top' },
  { nombre: 'Accesorios', href: urlFiltro({ categoria: 'accesorios' }), clave: 'accesorio' },
];

const SLIDES_BASE: Omit<Slide, 'imagen'>[] = [
  { titulo: 'Vestí tu esencia', texto: 'Prendas elegidas para el día a día, con envío a toda la provincia.', cta: 'Ver colección', href: '#catalogo' },
  { titulo: 'Nuevos ingresos', texto: 'Lo último de la temporada, ya disponible.', cta: 'Comprar ahora', href: '/filtro' },
  { titulo: 'Envíos a Tucumán', texto: 'Elegí tu prenda y te la llevamos hasta tu casa.', cta: 'Ver catálogo', href: '/filtro' },
];

// Textos de la franja de confianza: ajustalos a lo que realmente ofrece la tienda
const CONFIANZA = [
  { titulo: 'Envíos a todo Tucumán', detalle: 'Recibí tu compra en tu casa o retirala por Warnes 400.', icono: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.6 1.6 0 1 0 0-.01M17 19a1.6 1.6 0 1 0 0-.01" /> },
  { titulo: 'Atención personalizada', detalle: 'Consultá por talles y stock.', icono: <path d="M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5" /> },
  { titulo: 'Medios de pago', detalle: 'Efectivo y Transferencia.', icono: <path d="M3 6h18v12H3zM3 10h18M7 15h4" /> },
];

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';

const mezclar = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function Seccion({ id, titulo, href, items }: { id?: string; titulo: string; href: string; items: ProductoPublico[] }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-7">
        <h2 className={`${titulos.className} text-[34px] font-extrabold uppercase leading-none tracking-tight md:text-[48px]`}>
          {titulo}
        </h2>
        <Link href={href} className={`whitespace-nowrap text-[13px] font-bold uppercase tracking-[0.08em] underline underline-offset-[6px] ${foco}`}>
          Ver todo<span className="sr-only"> {titulo.toLowerCase()}</span>
        </Link>
      </div>

      {/* Celular: fila con swipe. Escritorio: grilla de 5 */}
      <div className="-mx-[5%] flex snap-x gap-3 overflow-x-auto px-[5%] pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((prod) => (
          <div key={prod.id_producto} className="w-[46%] shrink-0 snap-start sm:w-[32%] lg:w-auto">
            <TarjetaProducto producto={prod} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const productos = await obtenerCatalogo();

  const todos = mezclar(productos);

  // Ningún producto (ni nombre) se repite entre secciones: así no hay títulos duplicados en la página.
  const usados = new Set<string>();
  const clave = (p: ProductoPublico) => normalizar(p.nombre || '') || String(p.id_producto);
  const tomar = (lista: ProductoPublico[], cantidad: number) => {
    const vistos = new Set<string>();
    const libres = lista.filter((p) => {
      const k = clave(p);
      if (usados.has(k) || vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
    const elegidos = libres.slice(0, cantidad);
    elegidos.forEach((p) => usados.add(clave(p)));
    return elegidos;
  };

  const delGenero = (g: string) => mezclar(productos.filter((p) => normalizar(p.genero) === g));
  const destacados = tomar(todos, 5);
  const mujer = tomar(delGenero('mujer'), 5);
  const hombre = tomar(delGenero('hombre'), 5);

  // Cada slide toma la foto de un producto real
  const slides: Slide[] = SLIDES_BASE.map((s, i) => ({ ...s, imagen: todos[i]?.imagenes[0]?.url }));

  // Círculos de categorías: usan la foto de un producto de esa categoría, si existe
  const categorias: CategoriaItem[] = CATEGORIAS.map((c) => {
    const prod = productos.find((p) => [normalizar(p.genero), normalizar(p.categoria)].some((v) => v && v.includes(c.clave)));
    return { nombre: c.nombre, href: c.href, imagen: prod?.imagenes[0]?.url };
  });

  const secciones = [
    { id: 'catalogo', titulo: 'Lo más buscado', href: '/filtro', items: destacados },
    { titulo: 'Mujer', href: urlFiltro({ genero: 'mujer' }), items: mujer },
    { titulo: 'Hombre', href: urlFiltro({ genero: 'hombre' }), items: hombre },
  ].filter((s) => s.items.length > 0);

  const datosEstructurados = [
    {
      '@context': 'https://schema.org',
      '@type': 'ClothingStore',
      '@id': `${SITE_URL}/#tienda`,
      name: NOMBRE_SITIO,
      alternateName: NOMBRES_ALTERNATIVOS,
      url: SITE_URL,
      description: DESCRIPCION_SITIO,
      telephone: `+${WHATSAPP_NUMERO}`,
      logo: `${SITE_URL}${LOGO_URL}`,
      hasMap: MAPAS.retiro.enlace,
      image: [`${SITE_URL}/og.jpg`, `${SITE_URL}${LOGO_URL}`],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: `+${WHATSAPP_NUMERO}`,
        availableLanguage: 'es',
        areaServed: 'AR-T',
      },
      areaServed: [
        { '@type': 'AdministrativeArea', name: 'Tucumán, Argentina' },
        ...ZONAS_ENVIO.map((z) => ({ '@type': 'City', name: z })),
      ],
      address: {
        '@type': 'PostalAddress',
        streetAddress: RETIRO.calle,
        addressLocality: RETIRO.localidad,
        addressRegion: RETIRO.provincia,
        addressCountry: 'AR',
      },
      sameAs: [REDES.instagram, REDES.facebook],
      paymentAccepted: 'Efectivo, Transferencia bancaria',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#sitio`,
      name: NOMBRE_SITIO,
      alternateName: NOMBRES_ALTERNATIVOS,
      url: SITE_URL,
      inLanguage: 'es-AR',
      publisher: { '@id': `${SITE_URL}/#tienda` },
    },
  ];

  return (
    <main id="contenido" className="min-h-screen bg-white text-black">
      <JsonLd datos={datosEstructurados} />
      <h1 className="sr-only">{TITULO}</h1>

      <BarraAnuncios />

      <HeroSlider slides={slides} />

      {/* CONFIANZA */}
      <section aria-label="Beneficios" className="mx-auto grid w-full max-w-[1600px] gap-6 px-[5%] py-8 md:grid-cols-3 md:gap-0 md:py-10">
        {CONFIANZA.map((c, i) => (
          <div key={c.titulo} className={`flex flex-col items-center text-center md:px-6 ${i > 0 ? 'md:border-l md:border-[#d9d9d9]' : ''}`}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {c.icono}
            </svg>
            <p className="mt-2 text-[15px] font-bold">{c.titulo}</p>
            <p className="mt-0.5 text-[13px] text-[#767677]">{c.detalle}</p>
          </div>
        ))}
      </section>

      <div className="mx-auto w-full max-w-[1600px] space-y-14 px-[5%] pb-16 md:space-y-20">
        <CategoriasCarrusel items={categorias} />

        {productos.length === 0 && (
          <div className="py-10 text-center">
            <p className="mb-3 text-[#767677]">Todavía no hay productos publicados.</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-[13px] font-bold underline underline-offset-[5px]">
              Consultanos por WhatsApp
            </a>
          </div>
        )}

        {secciones.map((s) => (
          <Seccion key={s.titulo} id={s.id} titulo={s.titulo} href={s.href} items={s.items} />
        ))}

        {productos.length > 0 && (
          <div className="text-center">
            <Link
              href="/filtro"
              className={`inline-flex h-12 items-center border border-black px-10 text-[13px] font-bold uppercase tracking-[0.08em] transition-colors hover:bg-black hover:text-white ${foco}`}
            >
              Ver todo el catálogo
            </Link>
          </div>
        )}
      </div>

      {/* TEXTO DE PRESENTACIÓN: marca, zonas de envío, retiro y redes */}
      <section aria-labelledby="sobre-kikita" className="mx-auto w-full max-w-[900px] px-[5%] pb-16 md:pb-24">
        <h2 id="sobre-kikita" className={`${titulos.className} mb-5 text-[30px] font-extrabold uppercase leading-none tracking-tight md:text-[40px]`}>
          Ropa para hombre y mujer en Tucumán
        </h2>
        <div className="space-y-4 text-[15px] leading-relaxed text-[#333] md:text-[16px]">
          <p>
            {NOMBRE_SITIO} es una tienda de ropa para hombre y mujer de San Miguel de Tucumán. Nuestro catálogo reúne prendas para el día a día,
            como pantalones, tops, remeras y accesorios, pensadas para renovar tu estilo sin complicarte. Mirá la{' '}
            <Link href={urlFiltro({ genero: 'mujer' })} className="font-semibold underline underline-offset-4">ropa de mujer</Link>, la{' '}
            <Link href={urlFiltro({ genero: 'hombre' })} className="font-semibold underline underline-offset-4">ropa de hombre</Link> o
            nuestros <Link href={urlFiltro({ categoria: 'accesorios' })} className="font-semibold underline underline-offset-4">accesorios</Link>.
          </p>
          <p>
            Hacemos envíos en Tucumán: {ZONAS_ENVIO.slice(0, -1).join(', ')} y {ZONAS_ENVIO[ZONAS_ENVIO.length - 1]}, además del resto de la provincia.
            Si tu zona no figura, consultanos por WhatsApp. También podés retirar tu compra en {RETIRO.texto}.
          </p>
          <p>
            Además, {NOMBRE_SITIO} tiene su puesto en la feria de {FERIA.lugar}, {FERIA.dias.toLowerCase()} de {FERIA.horario}, donde podés ver las
            prendas en persona. Conocé más sobre nosotros en <Link href="/quienes-somos" className="font-semibold underline underline-offset-4">¿Quiénes somos?</Link>
          </p>
          <p>
            Seguinos en <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">Instagram</a> y{' '}
            <a href={REDES.facebook} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">Facebook</a> como
            Kikita Ind. para ver los nuevos ingresos de ropa para mujer y para hombre. Para consultar talles, stock o medios de pago (efectivo y transferencia),{' '}
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">escribinos por WhatsApp</a>.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black text-white">
        <div className="mx-auto grid max-w-[1600px] gap-8 px-[5%] pb-24 pt-10 md:grid-cols-[2fr_1fr_1fr_1.6fr] md:pb-14 md:pt-14">
          <div>
            <div className={`${titulos.className} mb-2 text-[40px] font-extrabold uppercase leading-none tracking-tight`}>Kikita</div>
            <p className="max-w-[320px] text-[14px] leading-relaxed text-white/60">
              {NOMBRE_SITIO}: tienda online de ropa para hombre y mujer en Tucumán. Envíos a todo Tucumán y retiro en Warnes 400.
            </p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-[14px] font-semibold underline underline-offset-[5px]">
              Escribinos por WhatsApp
            </a>
          </div>
          <nav aria-label="Comprar" className="flex flex-col gap-2 text-[14px]">
            <span className="mb-1 text-[12px] font-bold uppercase tracking-[0.1em]">Comprar</span>
            {CATEGORIAS.slice(0, 3).map((c) => (
              <Link key={c.nombre} href={c.href} className="text-white/60 transition-colors hover:text-white">{c.nombre}</Link>
            ))}
          </nav>
          <nav aria-label="Más categorías" className="flex flex-col gap-2 text-[14px]">
            <span className="mb-1 text-[12px] font-bold uppercase tracking-[0.1em]">Más</span>
            {CATEGORIAS.slice(3).map((c) => (
              <Link key={c.nombre} href={c.href} className="text-white/60 transition-colors hover:text-white">{c.nombre}</Link>
            ))}
            <Link href="/filtro" className="text-white/60 transition-colors hover:text-white">Todo el catálogo</Link>
            <Link href="/quienes-somos" className="text-white/60 transition-colors hover:text-white">¿Quiénes somos?</Link>
          </nav>
          <div className="flex flex-col gap-2 text-[14px]">
            <span className="mb-1 text-[12px] font-bold uppercase tracking-[0.1em]">Encontranos</span>
            <p className="text-white/60">
              <span className="font-semibold text-white">Retiro:</span> {RETIRO.texto}{' '}
              <a href={MAPAS.retiro.enlace} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline underline-offset-4 hover:text-white">
                Cómo llegar al retiro<span className="sr-only"> (se abre en Google Maps)</span>
              </a>
            </p>
            <p className="text-white/60">
              <span className="font-semibold text-white">Feria:</span> {FERIA.lugar}. {FERIA.dias}, de {FERIA.horario}.{' '}
              <a href={MAPAS.feria.enlace} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline underline-offset-4 hover:text-white">
                Cómo llegar a la feria<span className="sr-only"> (se abre en Google Maps)</span>
              </a>
            </p>
            <div className="mt-1 flex gap-5">
              <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className="text-white/60 underline underline-offset-[5px] transition-colors hover:text-white">
                Instagram
              </a>
              <a href={REDES.facebook} target="_blank" rel="noopener noreferrer" className="text-white/60 underline underline-offset-[5px] transition-colors hover:text-white">
                Facebook
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}