import { ImageResponse } from 'next/og';

export const alt = 'Kikita Indumentaria — Ropa para hombre y mujer en Tucumán';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
          color: '#fff',
        }}
      >
        <div style={{ fontSize: 200, fontWeight: 800, letterSpacing: -4, textTransform: 'uppercase', display: 'flex' }}>
          Kikita
        </div>
        <div style={{ fontSize: 40, marginTop: 8, opacity: 0.75, display: 'flex' }}>
          Ropa para hombre y mujer · Envíos a Tucumán
        </div>
      </div>
    ),
    size
  );
}
