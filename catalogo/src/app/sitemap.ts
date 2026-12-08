import type { MetadataRoute } from 'next';
import { obtenerCatalogo } from '@/lib/productos';
import { normalizar } from '@/lib/formato';
import { urlFiltro } from '@/lib/rutas';
import { SITE_URL } from '@/lib/sitio';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fijas: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/filtro`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/quienes-somos`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}${urlFiltro({ genero: 'mujer' })}`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}${urlFiltro({ genero: 'hombre' })}`, changeFrequency: 'daily', priority: 0.8 },
  ];

  // Si la base no responde, el sitemap igual sale con las páginas fijas.
  let productos: Awaited<ReturnType<typeof obtenerCatalogo>> = [];
  try {
    productos = await obtenerCatalogo();
  } catch {
    return fijas;
  }

  const categorias = new Set(productos.map((p) => normalizar(p.categoria)).filter(Boolean));

  // Género + categoría (ej. /mujer/pantalones), solo si hay productos que las llenen
  const combos = new Set<string>();
  for (const p of productos) {
    const cat = normalizar(p.categoria);
    const g = normalizar(p.genero);
    if (!cat) continue;
    if (g === 'mujer' || g === 'unisex') combos.add(`mujer|${cat}`);
    if (g === 'hombre' || g === 'unisex') combos.add(`hombre|${cat}`);
  }

  return [
    ...fijas,
    ...[...combos].map((c) => {
      const [genero, categoria] = c.split('|');
      return { url: `${SITE_URL}${urlFiltro({ genero, categoria })}`, changeFrequency: 'weekly' as const, priority: 0.6 };
    }),
    ...[...categorias].map((c) => ({
      url: `${SITE_URL}${urlFiltro({ categoria: c })}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...productos.map((p) => ({
      url: `${SITE_URL}/filtro/${p.id_producto}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
      ...(p.imagenes.length ? { images: p.imagenes.slice(0, 5).map((i) => i.url) } : {}),
    })),
  ];
}
