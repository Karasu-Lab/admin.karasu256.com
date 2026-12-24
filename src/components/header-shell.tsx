'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Header as UiHeader, type CountryCode } from '@karasu-lab/ui';

export function HeaderShell({
  logo,
  locales,
  currentLocale,
  onLocaleChange,
  children,
}: {
  logo: ReactNode;
  locales: Record<string, { label: string; countryCode: CountryCode }>;
  currentLocale: string;
  onLocaleChange: (locale: string) => Promise<void>;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <UiHeader
      logo={logo}
      locales={locales}
      currentLocale={currentLocale}
      onLocaleChange={async (locale) => {
        await onLocaleChange(locale);
        router.refresh();
      }}
    >
      {children}
    </UiHeader>
  );
}
