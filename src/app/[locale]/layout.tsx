import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/navigation';
import { Inter, Outfit } from 'next/font/google';
import FrontNavbar from '@/components/FrontNavbar';
import FrontFooter from '@/components/FrontFooter';
import '@/app/globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap'
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${outfit.variable} dark`}>
      <body className="bg-black text-white min-h-screen antialiased selection:bg-[#FF1E1E] selection:text-white">
        <NextIntlClientProvider messages={messages}>
          <div className="flex flex-col min-h-screen relative">
            {/* Film Grain Effect */}
            <div className="grain-overlay" />
            
            {/* Ambient Background Glows */}
            <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-950/15 via-black to-black pointer-events-none" />
            <div className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-red-950/10 via-transparent to-transparent pointer-events-none" />
            
            <FrontNavbar />
            <main className="flex-grow z-10">{children}</main>
            <FrontFooter />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
