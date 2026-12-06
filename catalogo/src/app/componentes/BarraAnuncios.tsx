'use client';

import { useEffect, useState } from 'react';

const MENSAJES = ['Envíos a todo Tucumán', 'Consultanos por WhatsApp', 'Nueva temporada ya disponible'];

export default function BarraAnuncios() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % MENSAJES.length), 4500);
    return () => clearTimeout(t);
  }, [i]);

  const mover = (d: number) => setI((v) => (v + d + MENSAJES.length) % MENSAJES.length);
  const btn = 'flex h-8 w-8 items-center justify-center text-white/70 transition-colors hover:text-white';

  return (
    <div className="flex items-center justify-between bg-black px-[3%] text-white md:px-[5%]">
      <button type="button" onClick={() => mover(-1)} className={btn} aria-label="Aviso anterior">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 18l-6-6 6-6" /></svg>
      </button>
      <p key={i} aria-live="polite" className="animate-[fadein_.5s_ease] py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] md:text-[12px]">
        {MENSAJES[i]}
      </p>
      <button type="button" onClick={() => mover(1)} className={btn} aria-label="Aviso siguiente">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 18l6-6-6-6" /></svg>
      </button>
    </div>
  );
}
