import { Barlow_Condensed, Archivo } from 'next/font/google';

export const titulos = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], display: 'swap' });
export const cuerpo = Archivo({ subsets: ['latin'], display: 'swap' });

export const WHATSAPP_NUMERO = '5493814957493';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  'Hola Kikita, quería consultar por una prenda.'
)}`;
