import { Archivo, Tajawal } from 'next/font/google';
import './site.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-archivo',
  display: 'swap',
});

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['500', '700'],
  variable: '--font-tajawal',
  display: 'swap',
});

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://cleanygenie.com');

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: 'Brand sites',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${archivo.variable} ${tajawal.variable}`}>
      <body>{children}</body>
    </html>
  );
}
