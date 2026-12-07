'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef } from 'react';
import { titulos } from '@/app/componentes/tienda';

export interface CategoriaItem {
  nombre: string;
  href: string;
  imagen?: string;
}

export default function CategoriasCarrusel({ items }: { items: CategoriaItem[] }) {
  const pista = useRef<HTMLDivElement>(null);

  const mover = (dir: number) =>
    pista.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });

  const flecha =
    'absolute top-[52px] z-10 hidden h-10 w-10 items-center justify-center bg-white text-black shadow-md transition-colors hover:bg-black hover:text-white md:flex md:top-[62px]';

  return (
    <section aria-label="Categorías" className="relative">
      <button type="button" onClick={() => mover(-1)} className={`${flecha} -left-3`} aria-label="Categorías anteriores">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button type="button" onClick={() => mover(1)} className={`${flecha} -right-3`} aria-label="Categorías siguientes">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <div
        ref={pista}
        className="-mx-[5%] flex snap-x gap-5 overflow-x-auto px-[5%] pb-2 [scrollbar-width:none] md:mx-0 md:justify-center md:gap-8 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((c) => (
          <Link
            key={c.nombre}
            href={c.href}
            className="group flex w-[104px] shrink-0 snap-start flex-col items-center gap-3 text-black no-underline md:w-[124px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
          >
            <span className="relative block h-[104px] w-[104px] overflow-hidden rounded-full bg-[#e5e5e5] ring-2 ring-transparent ring-offset-2 transition-all duration-300 group-hover:ring-black md:h-[124px] md:w-[124px]">
              {c.imagen ? (
                <Image
                  src={c.imagen}
                  alt={`Categoría ${c.nombre}`}
                  fill
                  sizes="124px"
                  draggable={false}
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <span className={`${titulos.className} flex h-full w-full items-center justify-center bg-black text-[48px] font-extrabold uppercase text-white`}>
                  {c.nombre.charAt(0)}
                </span>
              )}
            </span>
            <span className="text-center text-[13px] font-semibold uppercase tracking-[0.06em]">{c.nombre}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}