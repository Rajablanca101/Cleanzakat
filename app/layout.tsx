import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ZAKATABLE - Zakat Calculator',
  description: 'Calculate your Zakat obligations based on your assets',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
