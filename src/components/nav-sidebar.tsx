'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { LayoutDashboard, Menu, Package, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/lib/use-is-mobile';

const DRAWER_ID = 'nav-drawer';

const NavDrawerContext = createContext<{ open: boolean; toggle: () => void } | null>(null);

function useNavDrawer() {
  const context = useContext(NavDrawerContext);
  if (!context) throw new Error('NavDrawerProvider is missing');
  return context;
}

export function NavDrawerProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (isMobile) setOpen(false);
  }, [isMobile]);

  return <NavDrawerContext.Provider value={{ open, toggle: () => setOpen((prev) => !prev) }}>{children}</NavDrawerContext.Provider>;
}

export function NavDrawerToggle() {
  const t = useTranslations('Navigation');
  const { open, toggle } = useNavDrawer();

  return (
    <button
      type="button"
      aria-label={t('toggleMenu')}
      aria-expanded={open}
      aria-controls={DRAWER_ID}
      onClick={toggle}
      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Menu aria-hidden="true" className="size-5" />
    </button>
  );
}

export function NavSidebar() {
  const t = useTranslations('Navigation');
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { open } = useNavDrawer();

  const items = [
    { href: '/', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/setup', label: t('setup'), icon: Settings },
    { href: '/packages', label: t('packages'), icon: Package },
  ] as const;

  if (!open) return null;

  return (
    <nav id={DRAWER_ID} className="sticky top-12 flex h-[calc(100dvh-3rem)] w-56 shrink-0 flex-col gap-1 self-start overflow-y-auto border-r p-3">
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200',
              'hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active && 'text-foreground'
            )}
          >
            {active && (
              <motion.span
                layoutId="nav-highlight"
                className="absolute inset-0 rounded-full bg-muted"
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 35 }}
              />
            )}
            <Icon aria-hidden="true" className="relative z-10 size-4" />
            <span className="relative z-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
