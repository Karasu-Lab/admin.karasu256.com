import { getTranslations } from 'next-intl/server';
import { Button } from '@karasu-lab/ui';
import { buildUriWithNext } from '@karasu-lab/utils/uri';
import { getClientConfig } from '@/lib/client-config';

export async function SignInGate() {
  const clientConfig = getClientConfig();
  const signInUrl = buildUriWithNext(new URL('/sign-in', clientConfig.authUrl).toString(), new URL('/', clientConfig.appUrl).toString());
  const tMetadata = await getTranslations('Metadata');
  const t = await getTranslations('SignInGate');

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="sign-in-gate-title" className="fixed inset-0 z-50 flex items-center justify-center bg-background p-6">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <h1 id="sign-in-gate-title" className="text-2xl font-semibold">
          {tMetadata('title')}
        </h1>
        <p className="text-muted-foreground">{t('message')}</p>
        <Button render={<a href={signInUrl} />}>{t('button')}</Button>
      </div>
    </div>
  );
}
