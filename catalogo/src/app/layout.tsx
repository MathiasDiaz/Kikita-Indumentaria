import type { Metadata, Viewport } from 'next';
import { GoogleTagManager } from '@next/third-parties/google';
import './globals.css';
import NavBar from '@/app/componentes/NavBar';
import { cuerpo } from '@/app/componentes/tienda';
import { DESCRIPCION_SITIO, IMAGEN_OG, NOMBRE_SITIO, OG_BASE, SITE_URL } from '@/lib/sitio';

const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${NOMBRE_SITIO} | Ropa para hombre y mujer en Tucumán`,
    template: `%s | ${NOMBRE_SITIO}`,
  },
  description: DESCRIPCION_SITIO,
  applicationName: NOMBRE_SITIO,
  category: 'fashion',
  openGraph: {
    ...OG_BASE,
    title: `${NOMBRE_SITIO} | Ropa para hombre y mujer en Tucumán`,
    description: DESCRIPCION_SITIO,
  },
  twitter: { card: 'summary_large_image', images: [IMAGEN_OG.url] },
  formatDetection: { telephone: false },
  // Código de verificación de Google Search Console (opcional, se carga por variable de entorno)
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-AR" className="h-full antialiased">
      <body className={`${cuerpo.className} flex min-h-full flex-col bg-white text-black`}>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Saltar al contenido
        </a>
        <NavBar />
        {children}
        {process.env.NODE_ENV === 'production' && gtmId ? (
          <GoogleTagManager gtmId={gtmId} />
        ) : null}
      </body>
    </html>
  );
}
