'use client';

import { useState, useMemo, useRef } from 'react';

interface CarruselProductoProps {
  producto?: any;
  /** Llena todo el contenedor padre (que debe ser `relative`) en vez de usar proporción 4/5. */
  fill?: boolean;
  /** Carga la imagen de inmediato. Usalo solo para lo que se ve al abrir la página. */
  priority?: boolean;
}

export default function CarruselProducto({ producto, fill = false, priority = false }: CarruselProductoProps) {
  const [imagenActual, setImagenActual] = useState(0);
  const inicioX = useRef<number | null>(null);

  const imagenes = useMemo(() => {
    if (!producto || !producto.imagenes || (producto.imagenes as any[]).length === 0) {
      return ['/placeholder.webp'];
    }

    return (producto.imagenes as any[]).map((img) => {
      if (typeof img === 'string') return img;
      return img.url || '/placeholder.webp';
    });
  }, [producto]);

  const ir = (delta: number) =>
    setImagenActual((actual) => (actual + delta + imagenes.length) % imagenes.length);

  const siguiente = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    ir(1);
  };

  const anterior = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    ir(-1);
  };

  // Swipe en celular
  const onTouchStart = (e: React.TouchEvent) => {
    inicioX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (inicioX.current === null || imagenes.length < 2) return;
    const dx = e.changedTouches[0].clientX - inicioX.current;
    inicioX.current = null;
    if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
  };

  const botonFlecha =
    'absolute top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#14213d] shadow-md opacity-0 transition-opacity hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 md:flex';

  return (
    <div
      className={`group overflow-hidden bg-[#e6e9f0] ${
        fill ? 'absolute inset-0' : 'relative aspect-[4/5] w-full'
      }`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Nota: ya no hay stopPropagation en el contenedor. Con eso, el <Link> padre
          hacía una recarga completa de la página en vez de navegar de forma instantánea. */}
      <img
        src={imagenes[imagenActual]}
        alt={`${producto?.nombre || 'Producto'} - imagen ${imagenActual + 1}`}
        loading={priority ? 'eager' : 'lazy'}
        draggable={false}
        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
      />

      {imagenes.length > 1 && (
        <>
          <button className={`${botonFlecha} left-3`} onClick={anterior} aria-label="Imagen anterior">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button className={`${botonFlecha} right-3`} onClick={siguiente} aria-label="Imagen siguiente">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* En modo fill los puntos van arriba, para no chocar con la tarjeta flotante */}
          <div
            className={`absolute left-0 right-0 z-10 flex items-center justify-center gap-1.5 ${
              fill ? 'top-4' : 'bottom-3'
            }`}
          >
            {imagenes.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Ver imagen ${index + 1}`}
                aria-current={index === imagenActual}
                className={`h-1.5 rounded-full transition-all ${
                  index === imagenActual ? 'w-5 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/90'
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setImagenActual(index);
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export const formatearPrecioARS = (precio: number) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(precio || 0);
};