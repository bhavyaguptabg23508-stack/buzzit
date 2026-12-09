import type {Metadata} from 'next';
import './globals.css';
import { BuzzitProvider } from '@/lib/store';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Buzzit · AI Assistant | Smart Micro-Investing',
  description: 'Effortless wealth building with round-ups and AI guidance.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <BuzzitProvider>
          {children}
          <Toaster />
        </BuzzitProvider>
      </body>
    </html>
  );
}
