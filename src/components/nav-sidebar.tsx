'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { LayoutDashboard, Menu, Package, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/lib/use-is-mobile';

const DRAWER_ID = 'nav-drawer';
const DRAWER_WIDTH_PX = 224;

const NavDrawerContext = createContext<{ open: boolean; isMobile: boolean; toggle: () => void; close: () => void } | null>(null);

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

  return (
    <NavDrawerContext.Provider value={{ open, isMobile, toggle: () => setOpen((prev) => !prev), close: () => setOpen(false) }}>
      {children}
    </NavDrawerContext.Provider>
  );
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
  const { open, isMobile, close } = useNavDrawer();

  const items = [
    { href: '/', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/setup', label: t('setup'), icon: Settings },
    { href: '/packages', label: t('packages'), icon: Package },
  ] as const;

  useEffect(() => {
    if (isMobile) close();
  }, [pathname]);

  useEffect(() => {
    if (!isMobile || !open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobile, open]);

  const links = items.map(({ href, label, icon: Icon }) => {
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
  });

  const transition = reduceMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' as const };

  if (isMobile) {
    return (
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="nav-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
              onClick={close}
              className="fixed inset-x-0 top-12 bottom-0 z-30 bg-black/40"
            />
            <motion.nav
              key="nav-drawer"
              id={DRAWER_ID}
              initial={{ x: -DRAWER_WIDTH_PX }}
              animate={{ x: 0 }}
              exit={{ x: -DRAWER_WIDTH_PX }}
              transition={transition}
              className="fixed top-12 bottom-0 left-0 z-40 flex w-56 flex-col gap-1 overflow-y-auto border-r bg-background p-3"
            >
              {links}
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <motion.div
      initial={false}
      animate={{ width: open ? DRAWER_WIDTH_PX : 0 }}
      transition={transition}
      inert={!open}
      className="sticky top-12 h-[calc(100dvh-3rem)] shrink-0 self-start overflow-hidden border-r"
      style={{ borderRightWidth: open ? 1 : 0 }}
    >
      <nav id={DRAWER_ID} className="flex h-full flex-col gap-1 overflow-y-auto p-3" style={{ width: DRAWER_WIDTH_PX }}>
        {links}
      </nav>
    </motion.div>
  );
}
