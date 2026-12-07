"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import GaleriaProducto from '@/app/componentes/GaleriaProducto';
import TarjetaProducto from '@/app/componentes/TarjetaProducto';
import { titulos, WHATSAPP_NUMERO } from '@/app/componentes/tienda';
import { guardarCarrito, leerCarrito, MAX_ITEMS_CARRITO } from '@/lib/carrito';
import { formatearPrecioARS, precioFinal } from '@/lib/formato';
import { urlFiltro } from '@/lib/rutas';
import type { ProductoPublico, VariantePublica } from '@/lib/tipos';

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';

function Acordeon({ titulo, abiertoInicial = false, children }: { titulo: string; abiertoInicial?: boolean; children: ReactNode }) {
  const [abierto, setAbierto] = useState(abiertoInicial);
  return (
    <div className="border-b border-[#e5e5e5]">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className={`flex w-full items-center justify-between py-5 text-left text-[13px] font-bold uppercase tracking-[0.08em] ${foco}`}
      >
        {titulo}
        <svg className={`transition-transform ${abierto ? 'rotate-180' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div hidden={!abierto} className="pb-5 text-[14px] leading-7 text-[#555]">{children}</div>
    </div>
  );
}

export default function ProductoDetalle({
  producto,
  variantes,
  relacionados,
}: {
  producto: ProductoPublico;
  variantes: VariantePublica[];
  relacionados: ProductoPublico[];
}) {
  const [colorSeleccionado, setColorSeleccionado] = useState('');
  const [talleSeleccionado, setTalleSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState(1);

  // Avisos dentro de la página (reemplazan a los alert)
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [campoError, setCampoError] = useState<'' | 'color' | 'talle'>('');

  // Si hay un solo color o un solo talle, se elige solo
  useEffect(() => {
    const colores = Array.from(new Set(variantes.map((v) => v.color)));
    const talles = Array.from(new Set(variantes.map((v) => v.talle)));
    if (colores.length === 1) setColorSeleccionado(colores[0]);
    if (talles.length === 1) setTalleSeleccionado(talles[0]);
  }, [variantes]);

  // Al cambiar color o talle: cantidad vuelve a 1 y se limpian los avisos
  useEffect(() => {
    setCantidad(1);
    setAviso(null);
    setCampoError('');
  }, [colorSeleccionado, talleSeleccionado]);

  const todosLosColores = Array.from(new Set(variantes.map((v) => v.color)));

  const todosLosTalles = Array.from(new Set(variantes.map((v) => v.talle))).sort((a, b) => {
    const ordenLetras: { [key: string]: number } = { XS: 1, S: 2, M: 3, L: 4, XL: 5, XXL: 6, '3XL': 7 };
    const esNumA = !isNaN(Number(a));
    const esNumB = !isNaN(Number(b));
    if (esNumA && esNumB) return Number(a) - Number(b);
    if (!esNumA && !esNumB) return (ordenLetras[a] || 99) - (ordenLetras[b] || 99);
    return esNumA ? 1 : -1;
  });

  const varianteEncontrada = variantes.find(
    (v) => v.color === colorSeleccionado && v.talle === talleSeleccionado
  );
  const stockMaximo = varianteEncontrada ? varianteEncontrada.stock : 1;
  const sinStock = variantes.length === 0;

  const precio = precioFinal(producto);
  const precioOriginal = producto.precio_venta;
  const enOferta = precio < precioOriginal;

  const consultaTalle = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
    `Hola Kikita, tengo una consulta de talle sobre: ${producto.nombre}`
  )}`;

  const consultaStock = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  `Hola Kikita, quería consultar el stock de: ${producto.nombre}`
)}`;

  const agregarAlCarrito = () => {
    if (!colorSeleccionado) {
      setCampoError('color');
      setAviso({ tipo: 'error', texto: 'Elegí un color para continuar.' });
      return;
    }
    if (!talleSeleccionado) {
      setCampoError('talle');
      setAviso({ tipo: 'error', texto: 'Elegí un talle para continuar.' });
      return;
    }
    if (!varianteEncontrada) {
      setAviso({ tipo: 'error', texto: 'La combinación elegida no está disponible.' });
      return;
    }

    const carritoActual = leerCarrito();
    const existente = carritoActual.find((item) => item.id_variante === varianteEncontrada.id_variante);
    const cantidadYaEnCarrito = existente?.cantidad ?? 0;

    if (!existente && carritoActual.length >= MAX_ITEMS_CARRITO) {
      setAviso({ tipo: 'error', texto: 'Tu carrito alcanzó el máximo de productos distintos.' });
      return;
    }

    // La suma de lo que ya está en el carrito + lo nuevo no puede superar el stock
    if (cantidadYaEnCarrito + cantidad > varianteEncontrada.stock) {
      const restante = varianteEncontrada.stock - cantidadYaEnCarrito;
      setAviso({
        tipo: 'error',
        texto:
          restante > 0
            ? `Ya tenés ${cantidadYaEnCarrito} en el carrito. Solo podés agregar ${restante} más.`
            : `Ya agregaste todo el stock disponible (${varianteEncontrada.stock}) de esta variante.`,
      });
      return;
    }

    // En el navegador solo se guarda qué variante y cuántas unidades: nombre, precio y stock
    // se vuelven a consultar al abrir el carrito.
    const nuevo = existente
      ? carritoActual.map((item) => (item === existente ? { ...item, cantidad: item.cantidad + cantidad } : item))
      : [...carritoActual, { id_variante: varianteEncontrada.id_variante, cantidad }];

    if (!guardarCarrito(nuevo)) {
      setAviso({ tipo: 'error', texto: 'No pudimos guardar el carrito en este navegador.' });
      return;
    }

    setAviso({
      tipo: 'ok',
      texto: `Agregaste ${cantidad} × ${producto.nombre} (${colorSeleccionado} / ${talleSeleccionado}).`,
    });
  };

  const categoriaSlug = (producto.categoria || '').toLowerCase();

  return (
    <main id="contenido" className="min-h-screen bg-white text-black">
      <div className="mx-auto w-full max-w-[1600px] px-[5%] pb-28 pt-6 md:pb-20 md:pt-8">
        {/* Ruta */}
        <nav aria-label="Ruta" className="mb-5 flex flex-wrap items-center gap-x-2 text-[13px] text-[#767677]">
          <Link href="/" className="hover:text-black hover:underline">Inicio</Link>
          <span>/</span>
          {producto.categoria && (
            <>
              <Link href={urlFiltro({ categoria: categoriaSlug })} className="capitalize hover:text-black hover:underline">
                {producto.categoria}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="truncate text-black">{producto.nombre}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
          {/* Galería */}
          <section aria-label="Fotos del producto">
            <GaleriaProducto producto={producto} />
          </section>

          {/* Información */}
          <section className="flex flex-col lg:sticky lg:top-24 lg:self-start">
            {producto.categoria && (
              <p className="mb-2 text-[13px] font-semibold capitalize text-[#767677]">{producto.categoria}</p>
            )}

            <h1 className={`${titulos.className} text-[40px] font-extrabold uppercase leading-[0.95] tracking-tight md:text-[60px]`}>
              {producto.nombre}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {enOferta ? (
                <>
                  <span className="text-[24px] font-bold text-[#d3262f]">{formatearPrecioARS(precio)}</span>
                  <span className="text-[16px] text-[#767677] line-through">{formatearPrecioARS(precioOriginal)}</span>
                  <span className="bg-black px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-white">Oferta</span>
                </>
              ) : (
                <span className="text-[24px] font-bold">{formatearPrecioARS(precio)}</span>
              )}
            </div>

            <div className="my-6 h-px bg-[#e5e5e5]" />

            {sinStock ? (
                <div className="border border-[#d4d4d4] bg-[#f7f7f7] p-5">
                  <p className="text-[15px] font-bold">Stock no cargado en la página</p>
                  <p className="mt-1 text-[14px] text-[#555]">
                    Por el momento no tenemos el stock de este producto cargado en la web.
                    Para consultar la disponibilidad,{' '}
                    <a href={consultaStock} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
                      escribinos por WhatsApp
                    </a>.
                  </p>
                </div>
              ) : (
              <>
                {/* COLOR */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className={`text-[13px] font-bold uppercase tracking-[0.08em] ${campoError === 'color' ? 'text-[#d3262f]' : ''}`}>
                      Color
                    </h2>
                    <span className="text-[14px] capitalize text-[#767677]">{colorSeleccionado}</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {todosLosColores.map((color) => {
                      const hexColor = variantes.find((v) => v.color === color)?.color_hex || '#cccccc';
                      const disponible = variantes.some(
                        (v) => v.color === color && (!talleSeleccionado || v.talle === talleSeleccionado) && v.stock > 0
                      );
                      const activo = colorSeleccionado === color;

                      return (
                        <button
                          key={color}
                          type="button"
                          disabled={!disponible}
                          aria-pressed={activo}
                          onClick={() => setColorSeleccionado(activo ? '' : color)}
                          className={`flex h-12 items-center gap-2.5 border px-4 text-[14px] capitalize transition-colors ${foco} ${
                            !disponible
                              ? 'cursor-not-allowed border-[#eee] bg-[#fafafa] text-[#bbb] line-through'
                              : activo
                              ? 'border-black bg-black text-white'
                              : 'border-[#cfcfcf] hover:border-black'
                          }`}
                        >
                          <span className="inline-block h-4 w-4 shrink-0 rounded-full border border-[#bbb]" style={{ backgroundColor: hexColor }} />
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* TALLE */}
                <div className="mt-7">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className={`text-[13px] font-bold uppercase tracking-[0.08em] ${campoError === 'talle' ? 'text-[#d3262f]' : ''}`}>
                      Talle
                    </h2>
                    <a href={consultaTalle} target="_blank" rel="noopener noreferrer" className="text-[13px] font-semibold underline underline-offset-4">
                      ¿Dudas con el talle?
                    </a>
                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {todosLosTalles.map((talle) => {
                      const disponible = variantes.some(
                        (v) => v.talle === talle && (!colorSeleccionado || v.color === colorSeleccionado) && v.stock > 0
                      );
                      const activo = talleSeleccionado === talle;

                      return (
                        <button
                          key={talle}
                          type="button"
                          disabled={!disponible}
                          aria-pressed={activo}
                          onClick={() => setTalleSeleccionado(activo ? '' : talle)}
                          className={`h-12 border text-[14px] font-medium transition-colors ${foco} ${
                            !disponible
                              ? 'cursor-not-allowed border-[#eee] bg-[#fafafa] text-[#bbb] line-through'
                              : activo
                              ? 'border-black bg-black text-white'
                              : 'border-[#cfcfcf] hover:border-black'
                          }`}
                        >
                          {talle}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CANTIDAD */}
                <div className="mt-7">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[13px] font-bold uppercase tracking-[0.08em]">Cantidad</h2>
                    <span className="text-[13px] text-[#767677]">
                      {varianteEncontrada
                        ? `${varianteEncontrada.stock} ${varianteEncontrada.stock === 1 ? 'disponible' : 'disponibles'}`
                        : 'Elegí color y talle'}
                    </span>
                  </div>

                  <div className="inline-flex h-12 items-center border border-[#cfcfcf]">
                    <button
                      type="button"
                      aria-label="Menos"
                      disabled={!varianteEncontrada || cantidad <= 1}
                      onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
                      className={`h-full w-12 text-[18px] transition-colors hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:text-[#ccc] disabled:hover:bg-transparent ${foco}`}
                    >
                      −
                    </button>
                    <span aria-live="polite" className="min-w-[52px] text-center text-[15px] font-bold">{cantidad}</span>
                    <button
                      type="button"
                      aria-label="Más"
                      disabled={!varianteEncontrada || cantidad >= stockMaximo}
                      onClick={() => setCantidad((prev) => Math.min(stockMaximo, prev + 1))}
                      className={`h-full w-12 text-[18px] transition-colors hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:text-[#ccc] disabled:hover:bg-transparent ${foco}`}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* COMPRAR */}
                <button
                  type="button"
                  onClick={agregarAlCarrito}
                  className={`group mt-8 flex h-14 w-full items-center justify-between bg-black px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#333] ${foco}`}
                >
                  Agregar al carrito
                  <svg className="transition-transform group-hover:translate-x-1" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>

                {/* Aviso en la página (reemplaza a los alert) */}
                <div aria-live="polite">
                  {aviso && (
                    <div
                      role={aviso.tipo === 'error' ? 'alert' : 'status'}
                      className={`mt-4 border p-4 text-[14px] ${
                        aviso.tipo === 'ok'
                          ? 'border-black bg-[#f2f2f2]'
                          : 'border-[#d3262f] bg-[#fdeeee] text-[#b3202a]'
                      }`}
                    >
                      <p className="font-semibold">{aviso.texto}</p>
                      {aviso.tipo === 'ok' && (
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                          <Link href="/carrito" className="font-bold underline underline-offset-4">Ver carrito</Link>
                          <Link href="/filtro" className="font-bold underline underline-offset-4">Seguir comprando</Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* BENEFICIOS */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-[#e5e5e5] py-6">
              <div>
                <p className="text-[14px] font-bold">Envíos a todo Tucumán</p>
                <p className="mt-1 text-[13px] text-[#767677]">Recibí tu compra en tu casa</p>
              </div>
              <div>
                <p className="text-[14px] font-bold">Medios de pago</p>
                <p className="mt-1 text-[13px] text-[#767677]">Efectivo y Transferencia </p>
              </div>
            </div>

            {/* DETALLES (solo aparecen si el producto tiene el dato) */}
            {producto.descripcion && (
              <Acordeon titulo="Descripción" abiertoInicial>
                {producto.descripcion}
              </Acordeon>
            )}
            {producto.material && (
              <Acordeon titulo="Material y cuidados">{producto.material}</Acordeon>
            )}
          </section>
        </div>

        {/* RELACIONADOS */}
        {relacionados.length > 0 && (
          <section className="mt-16 md:mt-24">
            <div className="mb-5 flex items-end justify-between gap-4 md:mb-7">
              <h2 className={`${titulos.className} text-[34px] font-extrabold uppercase leading-none tracking-tight md:text-[48px]`}>
                También te puede gustar
              </h2>
              <Link
                href={urlFiltro({ categoria: categoriaSlug })}
                className={`whitespace-nowrap text-[13px] font-bold uppercase tracking-[0.08em] underline underline-offset-[6px] ${foco}`}
              >
                Ver todo<span className="sr-only"> en {producto.categoria || 'el catálogo'}</span>
              </Link>
            </div>

            <div className="-mx-[5%] flex snap-x gap-3 overflow-x-auto px-[5%] pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
              {relacionados.map((prod) => (
                <div key={prod.id_producto} className="w-[46%] shrink-0 snap-start sm:w-[32%] lg:w-auto">
                  <TarjetaProducto producto={prod} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}