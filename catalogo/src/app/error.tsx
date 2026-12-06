'use client';

import { titulos } from '@/app/componentes/tienda';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="contenido" className="flex flex-col items-center justify-center px-6 py-28 text-center">
      <h1 className={`${titulos.className} mb-3 text-[44px] font-extrabold uppercase leading-none tracking-tight`}>
        Algo salió mal
      </h1>
      <p className="mb-8 max-w-[380px] text-[#767677]">
        No pudimos cargar esta página. Probá de nuevo en unos minutos.
      </p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex h-12 items-center bg-black px-10 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        Reintentar
      </button>
    </main>
  );
}
