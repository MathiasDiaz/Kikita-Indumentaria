
export type Tab = 'productos' | 'stock' | 'ventas' | 'stats';

export type Estado = 'Entregada' | 'Pendiente';

export interface Imagen {
  id_imagen: number;
  id_producto: number;
  url: string;
  orden: number;
}

export interface Variante {
  id_variante: number;
  id_producto: number;
  talle: string;
  color: string;
  color_hex: string;
  stock: number;
}

export interface Producto {
  id_producto: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  material: string;
  costo_unitario: number;
  precio_venta: number;
  estado: boolean;
  genero: string;
  imagenes: Imagen[];
  variantes: Variante[];
}

export interface Venta {
  id_venta: number;
  fecha: string;
  variante: string;
  cantidad: number;
  total: number;
  estado: Estado;
}

export interface Velocidad {
  producto: string;
  hex: string;
  vendidas: number;
  dias: number | null;
}
