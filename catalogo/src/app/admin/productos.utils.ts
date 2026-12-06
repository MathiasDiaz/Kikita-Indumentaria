import type { Producto } from './types';

export const CATEGORIAS =   ['Remeras','Musculosas','Pantalones','Chombas','Buzos','Camisas','Camperas','Mochilas','Tops','Vestidos','Conjuntos','Shorts','Jeans','Palazos','Polleras','Accesorios','Juguetes'];
export const GENEROS = ['Hombre', 'Mujer', 'Unisex'];
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];

export const estaDisponible = (p: Producto) =>
  (p as unknown as { estado?: boolean }).estado !== false;

// Si el valor actual no está en la lista, lo agrega para no perderlo al editar
export const opcionesCon = (base: string[], actual: string) =>
  actual && !base.includes(actual) ? [actual, ...base] : base;

// ---------- Stock ----------
export const STOCK_BAJO = 5;

export type EstadoStock = 'sin' | 'bajo' | 'ok';

export const estadoStock = (stock: number): EstadoStock =>
  stock <= 0 ? 'sin' : stock <= STOCK_BAJO ? 'bajo' : 'ok';

/** URL de la primera imagen (menor "orden") o null si no hay. */
export const primeraImagen = (
  imagenes?: { url: string; orden?: number | null }[] | null
): string | null =>
  imagenes && imagenes.length > 0
    ? [...imagenes].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))[0].url
    : null;
export const METODOS_PAGO = [
  'Efectivo',
  'Transferencia',
];