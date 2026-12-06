import { Suspense } from 'react';
import type { Metadata } from 'next';

import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import { titulos } from '@/app/componentes/tienda';
import { obtenerCatalogo } from '@/lib/productos';
import { normalizar } from '@/lib/formato';
import { NOMBRE_SITIO, OG_BASE } from '@/lib/sitio';
import FiltroCliente from './FiltroCliente';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const GENEROS: Record<string, string> = { mujer: ' de mujer', hombre: ' de hombre', unisex: ' unisex', ambos: ' unisex' };

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const capitalizar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Lee los filtros de la URL y descarta todo lo que no sea válido. */
function leerFiltros(sp: Awaited<Props['searchParams']>) {
  const generoCrudo = primero(sp.genero).toLowerCase();
  const genero = generoCrudo in GENEROS ? (generoCrudo === 'ambos' ? 'unisex' : generoCrudo) : '';

  const categoriaCruda = primero(sp.categoria).slice(0, 40);
  const categoria = /^[\p{L}\p{N} -]+$/u.test(categoriaCruda) ? normalizar(categoriaCruda) : '';

  // Búsquedas, rangos de precio y orden generan páginas casi duplicadas: no se indexan.
  const esVariante = Boolean(primero(sp.buscar) || primero(sp.min) || primero(sp.max) || primero(sp.orden));
  return { genero, categoria, esVariante };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { genero, categoria, esVariante } = leerFiltros(await searchParams);

  const quien = genero ? GENEROS[genero] : '';
  const que = categoria ? capitalizar(categoria) : 'Ropa';
  const titulo = genero || categoria ? `${que}${quien}` : 'Catálogo de ropa para hombre y mujer';
  const descripcion = `${que}${quien} en ${NOMBRE_SITIO}. Mirá todo el catálogo, filtrá por categoría y precio, y recibí tu compra en Tucumán.`;

  // La URL canónica conserva solo los filtros que definen una página con contenido propio.
  const canonicalParams = new URLSearchParams();
  if (genero) canonicalParams.set('genero', genero);
  if (categoria) canonicalParams.set('categoria', categoria);
  const qs = canonicalParams.toString();
  const canonical = qs ? `/filtro?${qs}` : '/filtro';

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical },
    openGraph: { ...OG_BASE, title: titulo, description: descripcion, url: canonical },
    ...(esVariante ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function FiltroPage() {
  const productos = await obtenerCatalogo();

  return (
    // Mientras se carga el filtro interactivo se muestra el catálogo ya renderizado (sirve también a buscadores).
    <Suspense
      fallback={
        <main id="contenido" className="mx-auto w-full max-w-[1600px] px-[5%] pb-28 pt-6 md:pb-20 md:pt-8">
          <h1 className={`${titulos.className} mb-6 text-[38px] font-extrabold uppercase leading-none tracking-tight md:text-[56px]`}>
            Todos los productos
          </h1>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
            {productos.slice(0, 12).map((p) => (
              <TarjetaProducto key={p.id_producto} producto={p} />
            ))}
          </div>
        </main>
      }
    >
      <FiltroCliente productos={productos} />
    </Suspense>
  );
}
