'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button, Card, CardContent, CardHeader, CardTitle, Spinner, toast } from '@karasu-lab/ui';
import { Check, Settings } from 'lucide-react';
import { getDashboardDataAction } from '@/app/actions/dashboard';
import { markSetupCompletedAction } from '@/app/actions/tenant';
import type { DashboardData } from '@/lib/dashboard-data';
import type { LiveFeedData } from '@/lib/update-events';
import { LiveFeed } from './live-feed';
import { RepositoryImport } from './repository-import';
import { useReportLoading } from './settings/loading-context';

interface Step {
  done: boolean;
  title: string;
  description: string;
  href?: string;
  hrefLabel?: string;
}

export function DashboardClient({
  tenantId,
  initialSetupCompleted,
  initialFeed,
}: {
  tenantId?: string;
  initialSetupCompleted?: boolean;
  initialFeed?: LiveFeedData | null;
}) {
  const t = useTranslations('Dashboard');
  const tOnboarding = useTranslations('Onboarding');
  const [data, setData] = useState<DashboardData | null>(null);
  const [marking, setMarking] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await getDashboardDataAction(tenantId));
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : String(caught));
    }
  }, [tenantId]);

  useEffect(() => {
    setData(null);
    void load();
  }, [load]);

  const loading = !data;
  useReportLoading('dashboard', loading);

  if (data && !data.signedIn) {
    return (
      <main className="flex-1 p-6">
        <p className="text-muted-foreground">{t('signInRequired')}</p>
      </main>
    );
  }

  const tenants = data?.tenants ?? [];
  const selected = data?.selected ?? null;
  const setupCompleted = data?.setupCompleted ?? initialSetupCompleted ?? false;
  const overview = data?.overview ?? null;
  const npmRepository = data?.npmRepository ?? null;
  const repositories = data?.repositories ?? [];
  const settingsHref = selected ? `/tenants/${selected.id}/tenant-settings` : undefined;
  const setupRepositoryFullNames = [npmRepository?.npmRepositoryFullName, npmRepository?.workflowTemplateRepositoryFullName].filter(
    (name): name is string => Boolean(name)
  );
  const steps: Step[] = [
    {
      done: Boolean(selected),
      title: tOnboarding('tenant'),
      description: tOnboarding('tenantDescription'),
    },
    {
      done: Boolean(overview?.installation),
      title: tOnboarding('bot'),
      description: tOnboarding('botDescription'),
      href: settingsHref,
      hrefLabel: tOnboarding('startSetup'),
    },
    {
      done: Boolean(npmRepository?.npmRepositoryFullName),
      title: tOnboarding('npmRepository'),
      description: tOnboarding('npmRepositoryDescription'),
      href: selected ? `/setup?tenant=${selected.id}` : undefined,
      hrefLabel: tOnboarding('startSetup'),
    },
    {
      done: Boolean(npmRepository?.workflowTemplateRepositoryFullName),
      title: tOnboarding('templateRepository'),
      description: tOnboarding('templateRepositoryDescription'),
      href: selected ? `/setup?tenant=${selected.id}` : undefined,
      hrefLabel: tOnboarding('startSetup'),
    },
    {
      done: Boolean(overview?.installation),
      title: tOnboarding('webhook'),
      description: tOnboarding('webhookDescription'),
    },
    {
      done: Boolean(overview && overview.linkedPackages.length > 0),
      title: tOnboarding('package'),
      description: tOnboarding('packageDescription'),
      href: selected ? `/packages?tenant=${selected.id}` : undefined,
      hrefLabel: tOnboarding('openPackagesShort'),
    },
  ];
  const allStepsDone = steps.every((step) => step.done);

  const markCompleted = async () => {
    if (!selected) return;
    setMarking(true);
    try {
      await markSetupCompletedAction(selected.id);
      await load();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setMarking(false);
    }
  };

  return (
    <main className="flex-1 space-y-6 p-6">
      {!loading && tenants.length === 0 && <p className="text-muted-foreground">{t('noTenants')}</p>}
      {!loading && tenants.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {tenants.map((tenant) => (
            <Button key={tenant.id} variant={tenant.id === selected?.id ? 'default' : 'outline'} render={<Link href={`/?tenant=${tenant.id}`} />}>
              {tenant.name}
            </Button>
          ))}
        </div>
      )}
      {(loading || selected) && !setupCompleted && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-3">
              <CardTitle>
                {tOnboarding('title')}
                {selected ? ` (${selected.name})` : ''}
              </CardTitle>
              {!loading && settingsHref && (
                <Button variant="outline" className="ml-auto" render={<Link href={settingsHref} />}>
                  <Settings />
                  {tOnboarding('settingsShort')}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <ol className="divide-y">
              {steps.map((step, index) => (
                <li key={step.title} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                  {!loading && (
                    <span
                      className={
                        step.done
                          ? 'flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground'
                          : 'size-6 shrink-0 rounded-full border-2 border-muted-foreground/40'
                      }
                    >
                      {step.done && <Check aria-hidden="true" className="size-3.5" />}
                      <span className="sr-only">{step.done ? tOnboarding('completed') : tOnboarding('notCompleted')}</span>
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-medium">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                  {!loading && !step.done && step.href && (
                    <Button variant="outline" className="ml-auto" render={<Link href={step.href} />}>
                      {step.hrefLabel}
                    </Button>
                  )}
                  {!loading && index === steps.length - 1 && (
                    <Button className={!step.done && step.href ? undefined : 'ml-auto'} disabled={!allStepsDone || marking} onClick={markCompleted}>
                      {marking ? <Spinner /> : <Check />}
                      {tOnboarding('markCompletedShort')}
                    </Button>
                  )}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}
      {(loading || selected) && <LiveFeed tenantId={selected?.id} disabled={loading} initialFeed={initialFeed} />}
      {loading && (
        <RepositoryImport organizationId={tenantId} repositories={[]} linkedFullNames={[]} disabled excludedFullNames={setupRepositoryFullNames} />
      )}
      {!loading && selected && overview?.installation && (
        <RepositoryImport
          organizationId={selected.id}
          repositories={repositories}
          linkedFullNames={overview.linkedPackages.map((linked) => linked.repositoryFullName)}
          onRefresh={load}
          excludedFullNames={setupRepositoryFullNames}
        />
      )}
    </main>
  );
}
