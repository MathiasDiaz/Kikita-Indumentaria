import { Suspense } from 'react';
import type { Metadata } from 'next';

import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import { titulos } from '@/app/componentes/tienda';
import { obtenerCatalogo } from '@/lib/productos';
import { normalizar } from '@/lib/formato';
import { urlFiltro } from '@/lib/rutas';
import { NOMBRE_SITIO, OG_BASE } from '@/lib/sitio';
import type { ProductoPublico } from '@/lib/tipos';
import FiltroCliente from './FiltroCliente';

export type BaseFiltro = { genero?: string; categoria?: string };
type Seleccion = { genero: string; categoria: string };

const GENEROS: Record<string, string> = { mujer: ' de mujer', hombre: ' de hombre', unisex: ' unisex', ambos: ' unisex' };
const CATEGORIA_VALIDA = /^[\p{L}\p{N} -]+$/u;

const capitalizar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const coincide = (a: string, b: string) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));

/** Valida género y categoría que llegan de la URL; lo inválido se descarta. */
export function filtrosDe(generoCrudo: string, categoriaCruda: string): Seleccion {
  const g = generoCrudo.toLowerCase();
  const genero = g in GENEROS ? (g === 'ambos' ? 'unisex' : g) : '';
  const cat = categoriaCruda.slice(0, 40);
  const categoria = CATEGORIA_VALIDA.test(cat) ? normalizar(cat) : '';
  return { genero, categoria };
}

/** Los segmentos de ruta pueden llegar codificados (%C3%B1, %20…). */
export function decodificar(valor: string): string {
  try {
    return decodeURIComponent(valor);
  } catch {
    return '';
  }
}

function tieneProductos(productos: ProductoPublico[], sel: Seleccion) {
  return productos.some((p) => {
    if (sel.categoria && !coincide(normalizar(p.categoria || ''), sel.categoria)) return false;
    const g = normalizar(p.genero || '');
    if (sel.genero === 'hombre' && g !== 'hombre' && g !== 'unisex') return false;
    if (sel.genero === 'mujer' && g !== 'mujer' && g !== 'unisex') return false;
    if (sel.genero === 'unisex' && g !== 'unisex') return false;
    return true;
  });
}

export async function metadataFiltro(sel: Seleccion, esVariante = false): Promise<Metadata> {
  const productos = await obtenerCatalogo();

  const quien = sel.genero ? GENEROS[sel.genero] : '';
  const que = sel.categoria ? capitalizar(sel.categoria) : 'Ropa';
  const titulo = sel.genero || sel.categoria ? `${que}${quien}` : 'Catálogo de ropa para hombre y mujer';
  const descripcion = `${que}${quien} en ${NOMBRE_SITIO}. Mirá todo el catálogo, filtrá por categoría y precio, y recibí tu compra en Tucumán.`;

  // La canónica es siempre la URL limpia: /mujer, /categoria/tops, /hombre/pantalones…
  const canonical = urlFiltro(sel);

  // Búsquedas, rangos de precio, orden y páginas sin productos no se indexan.
  const noIndexar = esVariante || !tieneProductos(productos, sel);

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical },
    openGraph: { ...OG_BASE, title: titulo, description: descripcion, url: canonical },
    ...(noIndexar ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function PaginaFiltro({ base }: { base?: BaseFiltro }) {
  const productos = await obtenerCatalogo();
  const sel = { genero: base?.genero ?? '', categoria: base?.categoria ?? '' };
  const hayBase = Boolean(sel.genero || sel.categoria);
  const inicial = hayBase ? productos.filter((p) => tieneProductos([p], sel)) : productos;
  const tituloInicial = hayBase
    ? [capitalizar(sel.genero), capitalizar(sel.categoria)].filter(Boolean).join(' · ')
    : 'Todos los productos';

  return (
    // Mientras se carga el filtro interactivo se muestra el catálogo ya renderizado (sirve también a buscadores).
    <Suspense
      fallback={
        <main id="contenido" className="mx-auto w-full max-w-[1600px] px-[5%] pb-24 pt-6 md:pb-20 md:pt-8">
          <h1 className={`${titulos.className} mb-6 text-[38px] font-extrabold uppercase leading-none tracking-tight md:text-[56px]`}>
            {tituloInicial}
          </h1>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
            {inicial.slice(0, 12).map((p) => (
              <TarjetaProducto key={p.id_producto} producto={p} />
            ))}
          </div>
        </main>
      }
    >
      <FiltroCliente productos={productos} base={base} />
    </Suspense>
  );
}
