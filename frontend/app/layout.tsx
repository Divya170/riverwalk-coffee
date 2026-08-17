import type { Metadata, Viewport } from 'next';
import './globals.css';
import SiteProvider from '@/components/SiteProvider';
import Header from '@/components/Header';
import Footer, { ClosingCta, StickyCta } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Riverwalk Coffee Roasters — Chattanooga, TN',
  description:
    "A roastery and café on Chattanooga's riverfront — small-batch coffee, brewed slowly and served across the counter.",
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,200..600;1,6..72,200..500&family=Instrument+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteProvider>
          <div style={{ minHeight: '100vh', position: 'relative' }}>
            <Header />
            <main>{children}</main>
            <ClosingCta />
            <Footer />
            <StickyCta />
          </div>
        </SiteProvider>
      </body>
    </html>
  );
}
