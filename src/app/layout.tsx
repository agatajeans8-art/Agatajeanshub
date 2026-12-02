import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/ui';
import { ServiceWorker } from '@/components/shell/service-worker';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'AgataHub Jeans', template: '%s · AgataHub' },
  description:
    'Gestão do atacado Agata Jeans Wear: vendas, pedidos do WhatsApp, PDV, estoque, clientes e metas.',
  applicationName: 'AgataHub',
  appleWebApp: { capable: true, title: 'AgataHub', statusBarStyle: 'default' },
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32' },
      { url: '/brand/agata-icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#1F2442',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <ToastProvider>{children}</ToastProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
