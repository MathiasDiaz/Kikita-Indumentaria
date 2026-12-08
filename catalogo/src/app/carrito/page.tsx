"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatearPrecioARS } from "@/lib/formato";
import { guardarCarrito, leerCarrito, MAX_CANTIDAD } from "@/lib/carrito";
import { titulos, WHATSAPP_NUMERO } from "@/app/componentes/tienda";
import type { ItemCarrito } from "@/lib/tipos";

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';

const aGuardado = (items: ItemCarrito[]) => items.map(({ id_variante, cantidad }) => ({ id_variante, cantidad }));

export default function CarritoPage() {
  // Cada línea trae nombre, precio y stock REALES (los consulta el servidor): lo guardado en el navegador
  // son solo ids y cantidades, así que nadie puede cambiar un precio editando el almacenamiento local.
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [cargando, setCargando] = useState(true);
  const [fallo, setFallo] = useState(false);
  const [quitados, setQuitados] = useState(0);
  const [eliminado, setEliminado] = useState<{ item: ItemCarrito; index: number } | null>(null);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargar() {
      const guardado = leerCarrito();
      if (guardado.length === 0) {
        setCargando(false);
        return;
      }
      try {
        const res = await fetch('/api/carrito', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: guardado }),
          signal: controlador.signal,
        });
        if (!res.ok) throw new Error();
        const datos: { items: ItemCarrito[]; noDisponibles: number[] } = await res.json();

        setCarrito(datos.items);
        if (datos.noDisponibles.length > 0) {
          // Productos que ya no existen o se despublicaron: se sacan del carrito guardado.
          setQuitados(datos.noDisponibles.length);
          guardarCarrito(aGuardado(datos.items));
        }
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setFallo(true);
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    }

    cargar();
    return () => controlador.abort();
  }, []);

  // El aviso de "Deshacer" desaparece solo
  useEffect(() => {
    if (!eliminado) return;
    const t = setTimeout(() => setEliminado(null), 7000);
    return () => clearTimeout(t);
  }, [eliminado]);

  const guardar = (nuevo: ItemCarrito[]) => {
    setCarrito(nuevo);
    guardarCarrito(aGuardado(nuevo));
  };

  const eliminarItem = (index: number) => {
    setEliminado({ item: carrito[index], index });
    guardar(carrito.filter((_, i) => i !== index));
  };

  const deshacer = () => {
    if (!eliminado) return;
    const nuevo = [...carrito];
    nuevo.splice(Math.min(eliminado.index, nuevo.length), 0, eliminado.item);
    guardar(nuevo);
    setEliminado(null);
  };

  const vaciar = () => {
    guardar([]);
    setEliminado(null);
  };

  const cambiarCantidad = (index: number, delta: number) => {
    const item = carrito[index];
    const nueva = Math.max(1, item.cantidad + delta);
    if (nueva > Math.min(item.stock, MAX_CANTIDAD)) return;
    guardar(carrito.map((it, i) => (i === index ? { ...it, cantidad: nueva } : it)));
  };

  const total = useMemo(
    () => carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [carrito]
  );
  const unidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  // Ítems que no se pueden comprar tal como están
  const hayProblemas = carrito.some((item) => item.cantidad > item.stock);

  const enviarAWhatsApp = () => {
    if (carrito.length === 0 || hayProblemas) return;

    let mensaje = "¡Hola! 👋 Quiero realizar el siguiente pedido desde la web:\n\n";

    carrito.forEach((item, index) => {
      mensaje += `*${index + 1}. ${item.nombre}*\n`;
      mensaje += `   - Talle: ${item.talle}\n`;
      mensaje += `   - Color: ${item.color}\n`;
      mensaje += `   - Cantidad: ${item.cantidad}\n`;
      mensaje += `   - Precio unitario: ${formatearPrecioARS(item.precio)}\n`;
      mensaje += `   - Subtotal: ${formatearPrecioARS(item.precio * item.cantidad)}\n\n`;
    });

    mensaje += `🛒 *TOTAL A PAGAR: ${formatearPrecioARS(total)}*\n\n`;
    mensaje += "Quedo a la espera de los datos de pago y envío. ¡Gracias!";

    window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener,noreferrer');
  };

  const base = 'min-h-screen bg-white text-black';

  if (cargando) {
    return (
      <main id="contenido" className={base}>
        <div className="mx-auto grid max-w-[1600px] gap-10 px-[5%] py-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <div className="h-12 w-72 animate-pulse bg-[#f2f2f2]" />
            {[0, 1].map((i) => (
              <div key={i} className="h-36 animate-pulse bg-[#f2f2f2]" />
            ))}
          </div>
          <div className="h-72 animate-pulse bg-[#f2f2f2]" />
        </div>
      </main>
    );
  }

  return (
    <main id="contenido" className={base}>
      <div className="mx-auto w-full max-w-[1600px] px-[5%] pb-24 pt-8 md:pb-20 md:pt-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className={`${titulos.className} text-[40px] font-extrabold uppercase leading-none tracking-tight md:text-[60px]`}>
              Tu carrito
            </h1>
            {carrito.length > 0 && (
              <p className="mt-2 text-[14px] text-[#767677]">
                {unidades} {unidades === 1 ? 'artículo' : 'artículos'}
              </p>
            )}
          </div>
          {carrito.length > 0 && (
            <button onClick={vaciar} className={`text-[13px] font-semibold text-[#767677] underline underline-offset-4 hover:text-black ${foco}`}>
              Vaciar carrito
            </button>
          )}
        </header>

        {quitados > 0 && (
          <p role="status" className="mb-6 border border-[#d4d4d4] bg-[#f7f7f7] px-5 py-3 text-[14px]">
            {quitados === 1
              ? 'Sacamos 1 producto de tu carrito porque ya no está disponible.'
              : `Sacamos ${quitados} productos de tu carrito porque ya no están disponibles.`}
          </p>
        )}

        {fallo && (
          <div role="alert" className="mb-6 border border-[#d3262f] bg-[#fdeeee] px-5 py-4 text-[14px] text-[#b3202a]">
            <p className="font-semibold">No pudimos verificar tu carrito. Probá de nuevo en unos minutos.</p>
            <button onClick={() => window.location.reload()} className={`mt-2 font-bold underline underline-offset-4 ${foco}`}>
              Reintentar
            </button>
          </div>
        )}

        {/* Aviso para deshacer */}
        {eliminado && (
          <div role="status" className="mb-6 flex items-center justify-between gap-4 bg-black px-5 py-3 text-[14px] text-white">
            <span className="truncate">Quitaste “{eliminado.item.nombre}”.</span>
            <button onClick={deshacer} className={`shrink-0 font-bold underline underline-offset-4 ${foco} focus-visible:outline-white`}>
              Deshacer
            </button>
          </div>
        )}

        {carrito.length === 0 && fallo ? null : carrito.length === 0 ? (
          <div className="flex flex-col items-center border-y border-[#e5e5e5] py-20 text-center">
            <p className={`${titulos.className} mb-2 text-[36px] font-extrabold uppercase leading-none tracking-tight`}>
              Tu carrito está vacío
            </p>
            <p className="mb-8 text-[#767677]">Todavía no agregaste ninguna prenda.</p>
            <Link
              href="/filtro"
              className={`inline-flex h-12 items-center bg-black px-10 text-[13px] font-bold uppercase tracking-[0.08em] text-white no-underline transition-colors hover:bg-[#333] ${foco}`}
            >
              Ver el catálogo
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            {/* LISTA */}
            <section aria-label="Productos en el carrito">
              <ul className="border-t border-[#e5e5e5]">
                {carrito.map((item, index) => {
                  const s = item.stock;
                  const sinStock = s === 0;
                  const excede = s > 0 && item.cantidad > s;
                  const tope = Math.min(s, MAX_CANTIDAD);

                  return (
                    <li key={item.id_variante} className="flex gap-4 border-b border-[#e5e5e5] py-6 sm:gap-6">
                      <Link
                        href={`/filtro/${item.id_producto}`}
                        className={`relative block h-[120px] w-24 shrink-0 overflow-hidden bg-[#f2f2f2] sm:h-[160px] sm:w-32 ${foco}`}
                        aria-label={`Ver ${item.nombre}`}
                      >
                        {item.imagen ? (
                          <Image src={item.imagen} alt={item.nombre} fill sizes="128px" className="object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center text-[11px] text-[#999]">Sin imagen</span>
                        )}
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <Link href={`/filtro/${item.id_producto}`} className="text-[15px] font-bold leading-snug no-underline hover:underline sm:text-[16px]">
                            {item.nombre}
                          </Link>
                          <p className="shrink-0 text-[15px] font-bold sm:text-[16px]">
                            {formatearPrecioARS(item.precio * item.cantidad)}
                          </p>
                        </div>

                        <p className="mt-1 text-[13px] capitalize text-[#767677]">
                          {item.color} · Talle {item.talle}
                        </p>
                        {item.cantidad > 1 && (
                          <p className="text-[13px] text-[#767677]">{formatearPrecioARS(item.precio)} c/u</p>
                        )}

                        {(sinStock || excede) && (
                          <p role="alert" className="mt-2 text-[13px] font-semibold text-[#d3262f]">
                            {sinStock
                              ? 'Esta variante ya no tiene stock. Quitala para continuar.'
                              : `Solo quedan ${s} unidades. Bajá la cantidad para continuar.`}
                          </p>
                        )}

                        <div className="mt-auto flex items-center justify-between pt-4">
                          <div className="inline-flex h-10 items-center border border-[#cfcfcf]">
                            <button
                              type="button"
                              aria-label="Menos"
                              disabled={item.cantidad <= 1}
                              onClick={() => cambiarCantidad(index, -1)}
                              className={`h-full w-10 text-[17px] transition-colors hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:text-[#ccc] disabled:hover:bg-transparent ${foco}`}
                            >
                              −
                            </button>
                            <span aria-live="polite" className="min-w-[36px] text-center text-[14px] font-bold">{item.cantidad}</span>
                            <button
                              type="button"
                              aria-label="Más"
                              disabled={item.cantidad >= tope}
                              onClick={() => cambiarCantidad(index, 1)}
                              className={`h-full w-10 text-[17px] transition-colors hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:text-[#ccc] disabled:hover:bg-transparent ${foco}`}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => eliminarItem(index)}
                            className={`text-[13px] font-semibold underline underline-offset-4 text-[#555] hover:text-black ${foco}`}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Link href="/filtro" className={`mt-6 inline-block text-[13px] font-bold uppercase tracking-[0.08em] underline underline-offset-[6px] ${foco}`}>
                Seguir comprando
              </Link>
            </section>

            {/* RESUMEN */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="bg-[#f2f2f2] p-6 sm:p-8">
                <h2 className={`${titulos.className} mb-6 border-b border-[#d9d9d9] pb-4 text-[26px] font-extrabold uppercase leading-none tracking-tight`}>
                  Resumen del pedido
                </h2>

                <div className="space-y-3 text-[14px]">
                  <div className="flex justify-between">
                    <span className="text-[#555]">Subtotal</span>
                    <span>{formatearPrecioARS(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#555]">Envío</span>
                    <span className="font-semibold">A coordinar</span>
                  </div>
                </div>

                <div className="my-6 h-px bg-[#d9d9d9]" />

                <div className="mb-7 flex justify-between text-[18px] font-bold">
                  <span>Total</span>
                  <span>{formatearPrecioARS(total)}</span>
                </div>

                <button
                  onClick={enviarAWhatsApp}
                  disabled={hayProblemas}
                  className={`flex h-14 w-full items-center justify-center gap-2 bg-[#1fa855] px-4 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#188a45] disabled:cursor-not-allowed disabled:bg-[#bdbdbd] ${foco}`}
                >
                  Enviar pedido por WhatsApp
                </button>

                {hayProblemas && (
                  <p className="mt-3 text-center text-[13px] font-semibold text-[#d3262f]">
                    Revisá los productos marcados en rojo para continuar.
                  </p>
                )}

                <p className="mt-4 text-center text-[12px] leading-relaxed text-[#767677]">
                  Se abrirá WhatsApp con el detalle de tu compra para coordinar el pago y el envío (solo Tucumán) o el retiro por Warnes 400.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
} 