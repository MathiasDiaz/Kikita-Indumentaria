/** Nombre oficial. Las otras formas con las que la gente te busca van como nombre alternativo. */
export const NOMBRE_SITIO = 'Kikita Indumentaria';
export const NOMBRES_ALTERNATIVOS = ['Kikita', 'Kikita Ind.', 'kikita.ind'];

export const DESCRIPCION_SITIO =
  'Tienda online de ropa para hombre y mujer en Tucumán. Descubrí nuestra colección de prendas de calidad y estilo único, con envíos a toda la provincia.';

/**
 * URL pública del sitio (sin barra final). Definila en producción con NEXT_PUBLIC_SITE_URL,
 * por ejemplo https://www.tudominio.com.ar. Se usa en canonical, sitemap, robots y datos estructurados.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/+$/, '');

// Si en producción quedó localhost, sitemap, canonical y datos estructurados salen mal: avisar fuerte en el build.
if (typeof window === 'undefined' && process.env.NODE_ENV === 'production') {
  if (SITE_URL.includes('localhost')) {
    console.warn('[SEO] Falta NEXT_PUBLIC_SITE_URL: el sitio se está generando con http://localhost:3000.');
  } else if (!process.env.NEXT_PUBLIC_SITE_URL && SITE_URL.endsWith('.vercel.app')) {
    console.warn(`[SEO] Falta NEXT_PUBLIC_SITE_URL: el canonical apunta a ${SITE_URL} en vez de tu dominio propio.`);
  }
}

/** Imagen que se ve al compartir el link (WhatsApp, Facebook, etc.): 1200x630, liviana. */
export const IMAGEN_OG = { url: '/og.jpg', width: 1200, height: 630, alt: `${NOMBRE_SITIO} — Ropa para hombre y mujer en Tucumán` };
export const LOGO_URL = '/logo.png';

export const OG_BASE = {
  type: 'website' as const,
  locale: 'es_AR',
  siteName: NOMBRE_SITIO,
  images: [IMAGEN_OG],
};

export const REDES = {
  instagram: 'https://www.instagram.com/kikita.ind',
  facebook: 'https://www.facebook.com/profile.php?id=61576989782649',
} as const;

/** Zonas a las que se envía (se muestran en el home y van en los datos estructurados). Ajustalas a lo que realmente cubrís. */
export const ZONAS_ENVIO = [
  'San Miguel de Tucumán',
  'Yerba Buena',
  'Tafí Viejo',
  'Las Talitas',
  'Banda del Río Salí',
  'Alderetes',
] as const;

/** Punto de retiro de pedidos. */
export const RETIRO = {
  calle: 'Warnes 400',
  localidad: 'San Miguel de Tucumán',
  provincia: 'Tucumán',
  texto: 'Warnes 400, San Miguel de Tucumán, Tucumán',
} as const;

/** Puesto en feria: sábados y domingos de 17:00 a 00:00. */
export const FERIA = {
  lugar: 'Parque Avellaneda, Tucumán',
  dias: 'Sábados y domingos',
  horario: '17:00 a 00:00',
} as const;

/** Enlaces a Google Maps (sin API key): abrir la ubicación y mapa para incrustar. */
const mapa = (consulta: string) => ({
  consulta,
  enlace: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`,
  incrustado: `https://www.google.com/maps?q=${encodeURIComponent(consulta)}&output=embed`,
});
export const MAPAS = {
  retiro: mapa('Warnes 400, San Miguel de Tucumán, Tucumán, Argentina'),
  feria: mapa('Parque Avellaneda, San Miguel de Tucumán, Tucumán, Argentina'),
} as const;
