'use client';

import { useState, useEffect } from 'react';
import { Link, usePathname } from '@/navigation';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from './LanguageSwitcher';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FrontNavbar() {
  const t = useTranslations('Navbar');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: t('home'), path: '/' },
    { name: t('events'), path: '#events' },
    { name: t('artists'), path: '#artists' },
    { name: t('music'), path: '#music' },
    { name: t('gallery'), path: '#gallery' },
    { name: t('about'), path: '#about' }
  ];

  const handleMobileNavClick = (path: string) => {
    setMobileMenuOpen(false);
    
    if (path.startsWith('#')) {
      setTimeout(() => {
        const element = document.getElementById(path.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'bg-black/85 backdrop-blur-md border-b border-white/5 py-4'
            : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 group">
            <span className="font-display text-xl md:text-2xl font-black tracking-widest text-white group-hover:text-[#FF1E1E] transition-colors duration-300">
              HYPNO<span className="text-[#FF1E1E] group-hover:text-white transition-colors duration-300">.</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => {
              const isAnchor = item.path.startsWith('#');
              return isAnchor ? (
                <a
                  key={item.path}
                  href={item.path}
                  className="font-sans text-xs tracking-widest uppercase font-semibold text-gray-300 hover:text-white transition-colors duration-300 relative py-1 group"
                >
                  {item.name}
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FF1E1E] transition-all duration-300 group-hover:w-full" />
                </a>
              ) : (
                <Link
                  key={item.path}
                  href={item.path}
                  className="font-sans text-xs tracking-widest uppercase font-semibold text-gray-300 hover:text-white transition-colors duration-300 relative py-1 group"
                >
                  {item.name}
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FF1E1E] transition-all duration-300 group-hover:w-full" />
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center space-x-4">
            <LanguageSwitcher />
            
            <Link
              href="/whitelist"
              className="bg-[#FF1E1E] hover:bg-red-700 text-white font-semibold text-xs tracking-wider uppercase px-5 py-2.5 rounded-full shadow-[0_0_15px_rgba(255,30,30,0.3)] hover:shadow-[0_0_25px_rgba(255,30,30,0.6)] transition-all duration-300 border border-transparent hover:border-white/20"
            >
              {t('whitelist')}
            </Link>
            
            <Link
              href="/whitelist/status"
              className="border border-white/20 hover:border-[#FF1E1E] text-white font-semibold text-xs tracking-wider uppercase px-4 py-2.5 rounded-full hover:bg-[#FF1E1E]/10 transition-all duration-300"
            >
              {t('checkStatus')}
            </Link>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-white hover:text-[#FF1E1E] p-2 transition-colors duration-300"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-30 bg-black/98 backdrop-blur-lg flex flex-col justify-center px-8 lg:hidden"
          >
            <nav className="flex flex-col space-y-6 text-center my-auto">
              {navItems.map((item, idx) => {
                const isAnchor = item.path.startsWith('#');
                return isAnchor ? (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={() => handleMobileNavClick(item.path)}
                    className="font-display text-2xl tracking-widest uppercase font-bold text-gray-300 hover:text-[#FF1E1E] transition-colors duration-300"
                  >
                    {item.name}
                  </a>
                ) : (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => handleMobileNavClick(item.path)}
                    className="font-display text-2xl tracking-widest uppercase font-bold text-gray-300 hover:text-[#FF1E1E] transition-colors duration-300"
                  >
                    {item.name}
                  </Link>
                );
              })}

              <div className="h-[1px] bg-white/10 w-24 mx-auto my-4" />

              <div className="flex flex-col space-y-4 items-center">
                <LanguageSwitcher />

                <Link
                  href="/whitelist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-64 bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-sm tracking-widest uppercase py-3 rounded-full text-center shadow-[0_0_15px_rgba(255,30,30,0.3)]"
                >
                  {t('whitelist')}
                </Link>

                <Link
                  href="/whitelist/status"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-64 border border-white/20 hover:border-[#FF1E1E] text-white font-bold text-sm tracking-widest uppercase py-3 rounded-full text-center hover:bg-[#FF1E1E]/10"
                >
                  {t('checkStatus')}
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
