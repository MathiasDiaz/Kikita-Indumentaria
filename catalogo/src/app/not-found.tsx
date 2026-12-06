import Link from 'next/link';
import { titulos } from '@/app/componentes/tienda';

export default function NotFound() {
  return (
    <main id="contenido" className="flex flex-col items-center justify-center px-6 py-28 text-center">
      <h1 className={`${titulos.className} mb-3 text-[44px] font-extrabold uppercase leading-none tracking-tight`}>
        Página no encontrada
      </h1>
      <p className="mb-8 max-w-[380px] text-[#767677]">
        Puede que el producto ya no esté disponible o que el link sea incorrecto.
      </p>
      <Link
        href="/filtro"
        className="inline-flex h-12 items-center bg-black px-10 text-[13px] font-bold uppercase tracking-[0.08em] text-white no-underline transition-colors hover:bg-[#333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        Ver el catálogo
      </Link>
    </main>
  );
}
