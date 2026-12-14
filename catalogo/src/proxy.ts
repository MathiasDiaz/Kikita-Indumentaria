import { NextResponse, type NextRequest } from 'next/server';

/**
 * Cabeceras de seguridad para todas las respuestas.
 * (En Next 15 o anterior, renombrá este archivo a middleware.ts y la función a `middleware`.)
 */
const esDesarrollo = process.env.NODE_ENV === 'development';

const CSP = [
  "default-src 'self'",
  // Next.js + Google Tag Manager / Google Analytics
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://*.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  // Las fotos de productos y píxeles de Google vienen por https:
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // Conexiones de medición hacia Google Analytics y Tag Manager
  `connect-src 'self'${esDesarrollo ? ' ws: wss:' : ''} https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://*.google.com.ar`,
  // Mapa de Google + noscript/Vista previa de Google Tag Manager
  "frame-src https://www.google.com https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(esDesarrollo ? [] : ['upgrade-insecure-requests']),
].join('; ');

const CABECERAS: Record<string, string> = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
};

export function proxy(_request: NextRequest) {
  const respuesta = NextResponse.next();
  for (const [nombre, valor] of Object.entries(CABECERAS)) respuesta.headers.set(nombre, valor);
  return respuesta;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
