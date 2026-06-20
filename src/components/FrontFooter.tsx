import { Link } from '@/navigation';
import { useTranslations } from 'next-intl';

export default function FrontFooter() {
  const t = useTranslations('Footer');
  
  return (
    <footer className="bg-black border-t border-white/5 py-12 relative z-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center md:text-left">
        {/* Brand */}
        <div>
          <span className="font-display text-xl font-black tracking-widest text-white">
            HYPNO<span className="text-[#FF1E1E]">.</span>
          </span>
          <p className="text-xs text-gray-500 mt-2 font-sans tracking-wide">
            Premium Electronic Music Community.
          </p>
        </div>

        {/* Contact/Booking */}
        <div className="flex flex-col items-center md:items-start space-y-1">
          <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">
            {t('booking')}
          </span>
          <a
            href="mailto:booking@hypnoevent.com"
            className="text-sm font-semibold hover:text-[#FF1E1E] transition-colors duration-300 font-sans"
          >
            booking@hypnoevent.com
          </a>
          <a
            href="https://instagram.com/hypnoevent"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-400 hover:text-[#FF1E1E] transition-colors duration-300 font-sans mt-2 inline-flex items-center space-x-1"
          >
            <span>Instagram: @hypnoevent</span>
          </a>
        </div>

        {/* Copyright */}
        <div className="text-center md:text-right flex flex-col justify-end h-full">
          <p className="text-xs text-gray-600 font-sans">
            &copy; {new Date().getFullYear()} HYPNO EVENT. {t('rights')}
          </p>
          <div className="mt-2 flex justify-center md:justify-end space-x-4">
            <Link
              href="/admin"
              className="text-[10px] uppercase tracking-widest text-gray-700 hover:text-[#FF1E1E] transition-colors duration-300"
            >
              Staff Access
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
