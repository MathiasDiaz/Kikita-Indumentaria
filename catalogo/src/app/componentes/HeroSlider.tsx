'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { titulos } from '@/app/componentes/tienda';

export interface Slide {
  titulo: string;
  texto: string;
  cta: string;
  href: string;
  imagen?: string;
}

const Flecha = ({ dir }: { dir: 'izq' | 'der' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={dir === 'izq' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
  </svg>
);

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);
  const n = slides.length;

  // Autoplay: se pausa con el mouse encima y se desactiva si la persona prefiere menos movimiento
  useEffect(() => {
    if (pausa || n < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setActual((v) => (v + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [pausa, n, actual]);

  const ir = (delta: number) => setActual((v) => (v + delta + n) % n);

  const botonFlecha =
    'flex h-11 w-11 items-center justify-center bg-white text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Destacados"
      className="relative overflow-hidden bg-black"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
        style={{ transform: `translateX(-${actual * 100}%)` }}
      >
        {slides.map((s, i) => (
          <article
            key={s.titulo}
            aria-hidden={i !== actual}
            className="relative h-[460px] w-full shrink-0 text-white md:h-[580px]"
          >
            {s.imagen && (
              <div className="absolute inset-0 md:left-[42%] md:w-[58%]">
                <Image
                  src={s.imagen}
                  alt={`${s.titulo}: ropa para hombre y mujer`}
                  fill
                  sizes="(min-width: 768px) 58vw, 100vw"
                  quality={85}
                  priority={i === 0}
                  draggable={false}
                  className="object-cover"
                />
              </div>
            )}
            {/* Degradé para que el texto se lea sobre la foto en celular */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent md:hidden" />

            <div className="relative z-10 mx-auto flex h-full w-full max-w-[1600px] flex-col justify-end px-[5%] pb-20 md:justify-center md:pb-0">
              <div className="max-w-[520px]">
                <h2 className={`${titulos.className} mb-4 text-[52px] font-extrabold uppercase leading-[0.92] tracking-tight md:text-[96px]`}>
                  {s.titulo}
                </h2>
                <p className="mb-7 max-w-[380px] text-[15px] leading-relaxed text-white/80 md:text-[17px]">
                  {s.texto}
                </p>
                <Link
                  href={s.href}
                  tabIndex={i === actual ? 0 : -1}
                  className="group/cta inline-flex h-12 items-center gap-3 bg-white px-7 text-[13px] font-bold uppercase tracking-[0.08em] text-black no-underline transition-colors hover:bg-[#ececec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {s.cta}
                  <svg className="transition-transform group-hover/cta:translate-x-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {n > 1 && (
        <>
          {/* Barras de posición */}
          <div className="absolute bottom-6 left-[5%] z-20 flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.titulo}
                type="button"
                onClick={() => setActual(i)}
                aria-label={`Ir a: ${s.titulo}`}
                aria-current={i === actual}
                className="group/barra flex h-6 items-center"
              >
                <span className={`block h-[3px] transition-all duration-500 ${i === actual ? 'w-12 bg-white' : 'w-8 bg-white/40 group-hover/barra:bg-white/70'}`} />
              </button>
            ))}
          </div>

          {/* Flechas */}
          <div className="absolute bottom-5 right-[5%] z-20 flex gap-px">
            <button type="button" onClick={() => ir(-1)} className={botonFlecha} aria-label="Anterior">
              <Flecha dir="izq" />
            </button>
            <button type="button" onClick={() => ir(1)} className={botonFlecha} aria-label="Siguiente">
              <Flecha dir="der" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
