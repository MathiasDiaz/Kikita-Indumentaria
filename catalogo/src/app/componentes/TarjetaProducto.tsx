import Link from 'next/link';
import Image from 'next/image';
import { formatearPrecioARS } from '@/lib/formato';
import type { ProductoPublico } from '@/lib/tipos';

// Ancho real aproximado de la tarjeta según el diseño (carrusel en celular, grilla en escritorio)
const SIZES = '(min-width: 1024px) 20vw, (min-width: 640px) 32vw, 46vw';

export default function TarjetaProducto({ producto }: { producto: ProductoPublico }) {
  const urls = producto.imagenes.map((img) => img.url);
  const imagenes = urls.length ? urls : ['/placeholder.webp'];
  const precio = producto.precio_venta;
  // `precio_oferta` es opcional: si la tabla no lo tiene, simplemente no se muestra la oferta
  const oferta = producto.precio_oferta ?? 0;
  const enOferta = oferta > 0 && oferta < precio;
  const tieneSegunda = imagenes.length > 1;

  return (
    <Link
      href={`/filtro/${producto.id_producto}`}
      className="group flex h-full min-w-0 flex-col text-black no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f2f2f2]">
        <Image
          src={imagenes[0]}
          alt={producto.nombre || 'Producto'}
          fill
          sizes={SIZES}
          quality={85}
          draggable={false}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
            tieneSegunda ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
          }`}
        />
        {tieneSegunda && (
          <Image
            src={imagenes[1]}
            alt={`${producto.nombre || 'Producto'} - otra vista`}
            fill
            sizes={SIZES}
          quality={85}
            draggable={false}
            className="absolute inset-0 h-full w-full scale-[1.03] object-cover opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"
          />
        )}
        {enOferta && (
          <span className="absolute left-0 top-3 bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-white">
            Oferta
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="line-clamp-2 min-h-[2.7em] text-[14px] leading-snug">{producto.nombre}</h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-[15px] md:text-[16px]">
          {enOferta ? (
            <>
              <span className="font-bold text-[#d3262f]">{formatearPrecioARS(oferta)}</span>
              <span className="text-[13px] text-[#767677] line-through">{formatearPrecioARS(precio)}</span>
            </>
          ) : (
            <span className="font-bold">{formatearPrecioARS(precio)}</span>
          )}
        </div>

        <span className="mt-4 flex h-11 items-center justify-between bg-black px-4 text-[12px] font-bold uppercase tracking-[0.08em] text-white transition-colors group-hover:bg-[#333]">
          Ver opciones
          <svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}