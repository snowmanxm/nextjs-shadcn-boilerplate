import type { Metadata } from 'next';
import { Geist, Inter, Space_Grotesk } from 'next/font/google';
import { headers } from 'next/headers';
import { connection } from 'next/server';

import { cn } from '@/utils/cn';

import { Providers } from './providers';

import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const fontInter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const fontSpaceGrotesk = Space_Grotesk({
  variable: '--font-grotesk',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Frontend Skeleton',
  description:
    'Next.js frontend skeleton built with Tailwind CSS, Base UI, and shadcn-style primitives.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  return (
    <html lang="en" className={cn('font-sans', geist.variable)} suppressHydrationWarning>
      <body className={`${fontInter.variable} ${fontSpaceGrotesk.variable} antialiased`}>
        <Providers nonce={nonce}>{children}</Providers>
      </body>
    </html>
  );
}
