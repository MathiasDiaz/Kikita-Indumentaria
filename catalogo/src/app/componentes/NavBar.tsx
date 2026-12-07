"use client";

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { titulos, WHATSAPP_URL } from '@/app/componentes/tienda';
import { leerCarrito, totalUnidades } from '@/lib/carrito';
import { urlFiltro } from '@/lib/rutas';
import { REDES } from '@/lib/sitio';

const SUBCATEGORIAS = [
  { nombre: 'Pantalones', slug: 'pantalones' },
  { nombre: 'Remeras', slug: 'remeras' },
  { nombre: 'Accesorios', slug: 'accesorios' },
];

const LINKS = [
  { nombre: 'Inicio', href: '/' },
  { nombre: 'Mujer', href: urlFiltro({ genero: 'mujer' }), genero: 'mujer' },
  { nombre: 'Hombre', href: urlFiltro({ genero: 'hombre' }), genero: 'hombre' },
  { nombre: 'Accesorios', href: urlFiltro({ categoria: 'accesorios' }) },
];

function Icono({ children, size = 22 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

const IconoBuscar = () => (
  <Icono>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.35-4.35" />
  </Icono>
);
const IconoCarrito = () => (
  <Icono>
    <path d="M6 7h12l-1 13H7L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </Icono>
);
const IconoInicio = () => (
  <Icono>
    <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9z" />
  </Icono>
);

const IconoInstagram = () => (
  <Icono>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </Icono>
);
const IconoFacebook = () => (
  <Icono>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </Icono>
);

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';

export default function Navbar() {
  const [cantidadTotal, setCantidadTotal] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [termino, setTermino] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    function calcularCantidad() {
      setCantidadTotal(totalUnidades(leerCarrito()));
    }

    calcularCantidad();
    window.addEventListener('carritoActualizado', calcularCantidad);
    window.addEventListener('storage', calcularCantidad);
    return () => {
      window.removeEventListener('carritoActualizado', calcularCantidad);
      window.removeEventListener('storage', calcularCantidad);
    };
  }, []);

  useEffect(() => {
    if (!buscando) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setBuscando(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buscando]);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const q = termino.trim().slice(0, 80);
    if (!q) return;
    setBuscando(false);
    router.push(`/filtro?buscar=${encodeURIComponent(q)}`);
  }

  const botonIcono = `relative inline-flex h-11 w-11 items-center justify-center rounded-full text-black transition-colors hover:bg-[#ececec] ${foco}`;

  const Badge = ({ className }: { className: string }) =>
    cantidadTotal > 0 ? (
      <span className={`absolute flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-black bg-white px-1 text-[10px] font-bold text-black ${className}`}>
        {cantidadTotal}
      </span>
    ) : null;

  const claseLink = `block border-b-2 py-6 text-[13px] font-bold uppercase tracking-[0.08em] no-underline transition-colors ${foco}`;

  return (
    <>
      {/* NAVEGACIÓN PRINCIPAL */}
      <header className={`sticky top-0 z-[100] border-b border-[#e5e5e5] bg-white text-black`}>
        <nav aria-label="Principal" className="mx-auto flex min-h-[72px] w-full max-w-[1600px] items-center justify-between gap-6 px-[5%]">
          <Link href="/" className={`${titulos.className} text-[34px] font-extrabold uppercase leading-none tracking-tight no-underline ${foco}`}>
            Kikita
          </Link>

          <div className="hidden flex-1 items-center justify-center gap-9 md:flex">
            {LINKS.map((l) => {
              const activo = l.href === '/' ? pathname === '/' : pathname === l.href || pathname.startsWith(`${l.href}/`);
              const borde = activo ? 'border-black' : 'border-transparent hover:border-black';
              return (
                <div key={l.nombre} className="group relative">
                  <Link href={l.href} aria-current={activo ? 'page' : undefined} className={`${claseLink} ${borde}`}>
                    {l.nombre}
                    {l.genero && (
                      <svg className="ml-1.5 inline transition-transform group-hover:rotate-180" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    )}
                  </Link>

                  {/* Submenú: se abre con hover o con el teclado */}
                  {l.genero && (
                    <div className="invisible absolute left-1/2 top-full z-10 w-[220px] -translate-x-1/2 translate-y-1 border border-[#e5e5e5] bg-white py-2 opacity-0 shadow-xl transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      {SUBCATEGORIAS.map((s) => (
                        <Link
                          key={s.slug}
                          href={urlFiltro({ genero: l.genero, categoria: s.slug })}
                          className="block px-5 py-2.5 text-[14px] font-medium no-underline transition-colors hover:bg-black hover:text-white"
                        >
                          {s.nombre}
                        </Link>
                      ))}
                      <Link href={l.href} className="mt-1 block border-t border-[#e5e5e5] px-5 py-2.5 text-[13px] font-bold underline underline-offset-4 hover:bg-[#f2f2f2]">
                        Ver todo {l.nombre.toLowerCase()}
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <a href={REDES.instagram} target="_blank" rel="noopener noreferrer" className={`${botonIcono} hidden md:inline-flex`}>
              <IconoInstagram />
              <span className="sr-only">Instagram de Kikita (se abre en una pestaña nueva)</span>
            </a>
            <a href={REDES.facebook} target="_blank" rel="noopener noreferrer" className={`${botonIcono} hidden md:inline-flex`}>
              <IconoFacebook />
              <span className="sr-only">Facebook de Kikita (se abre en una pestaña nueva)</span>
            </a>
            <button type="button" onClick={() => setBuscando((v) => !v)} className={botonIcono} aria-label="Buscar prendas" aria-expanded={buscando}>
              <IconoBuscar />
            </button>
          
            <Link
              href="/carrito"
              className={`relative ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black text-white no-underline transition-colors hover:bg-[#333] ${foco}`}
            >
              <IconoCarrito />
              <span className="sr-only">Carrito de compras{cantidadTotal > 0 ? `, ${cantidadTotal} productos` : ''}</span>
              <Badge className="-right-1 -top-1" />
            </Link>
          </div>
        </nav>

        {/* PANEL DE BÚSQUEDA */}
        {buscando && (
          <div className="border-t border-[#e5e5e5] bg-white">
            <form onSubmit={buscar} className="mx-auto flex w-full max-w-[1600px] items-center gap-3 px-[5%] py-3">
              <input
                ref={inputRef}
                type="search"
                maxLength={80}
                value={termino}
                onChange={(e) => setTermino(e.target.value)}
                placeholder="Buscá pantalones, remeras, accesorios…"
                aria-label="Buscar prendas"
                className="h-12 flex-1 border border-[#cfcfcf] bg-[#f7f7f7] px-5 text-[15px] outline-none transition-colors focus:border-black focus:bg-white"
              />
              <button type="submit" className={`h-12 bg-black px-7 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#333] ${foco}`}>
                Buscar
              </button>
            </form>
          </div>
        )}
      </header>

      {/* NAVEGACIÓN MÓVIL */}
      <nav aria-label="Navegación móvil" className={`fixed bottom-0 left-0 right-0 z-[100] flex items-center justify-around border-t border-[#e5e5e5] bg-white pb-[env(safe-area-inset-bottom)] md:hidden`}>
        {[
          { nombre: 'Inicio', href: '/', icono: <IconoInicio /> },
          { nombre: 'Instagram', href: REDES.instagram, icono: <IconoInstagram />, externo: true },
          { nombre: 'Facebook', href: REDES.facebook, icono: <IconoFacebook />, externo: true },
          { nombre: 'Carrito', href: '/carrito', icono: <IconoCarrito />, badge: true },
        ].map((item) => {
          const activo = !item.externo && pathname === item.href;
          const clase = `relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-1 border-t-2 text-[11px] no-underline ${foco} ${
            activo ? 'border-black font-bold text-black' : 'border-transparent font-medium text-[#767677]'
          }`;
          if (item.externo) {
            return (
              <a key={item.nombre} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.nombre} (se abre en una pestaña nueva)`} className={clase}>
                {item.icono}
                {item.nombre}
              </a>
            );
          }
          return (
            <Link
              key={item.nombre}
              href={item.href}
              aria-current={activo ? 'page' : undefined}
              className={clase}
            >
              {item.icono}
              {item.nombre}
              {item.badge && <Badge className="right-[calc(50%-22px)] top-1.5" />}
            </Link>
          );
        })}
      </nav>

      {/* BOTÓN FLOTANTE DE WHATSAPP (todas las páginas) */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`fixed bottom-20 right-4 z-[90] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-lg transition-transform hover:scale-105 md:bottom-6 md:right-6 ${foco}`}
      >
        <Icono size={26}>
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </Icono>
        <span className="sr-only">Consultar por WhatsApp</span>
      </a>
    </>
  );
}