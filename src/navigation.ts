import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['tr', 'en', 'ru'],
  defaultLocale: 'tr',
  localeCookie: {
    name: 'NEXT_LOCALE',
    maxAge: 31536000 // 1 year
  }
});

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
