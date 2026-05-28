import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OP Distribuidora',
  description: 'Gestao comercial para distribuicao de paes e salgados congelados.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
