'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Package, X } from 'lucide-react';
import { Spinner } from '@karasu-lab/ui';
import { getLiveFeedAction } from '@/app/actions/dashboard';
import type { LiveFeedData, PackageUpdateEvent } from '@/lib/update-events';
import { SettingsItemContainer, SettingsItemGroup } from './settings/settings-item-container';
import { useReportLoading } from './settings/loading-context';

export function LiveFeed({ tenantId, disabled, initialFeed }: { tenantId?: string; disabled?: boolean; initialFeed?: LiveFeedData | null }) {
  const t = useTranslations('LiveFeed');
  const [feed, setFeed] = useState<LiveFeedData | null>(initialFeed ?? null);
  useReportLoading('live-feed', feed === null);

  useEffect(() => {
    if (!tenantId) {
      setFeed(initialFeed ?? null);
      return;
    }
    setFeed(initialFeed ?? null);
    let cancelled = false;
    getLiveFeedAction(tenantId)
      .then((data) => {
        if (!cancelled) setFeed(data);
      })
      .catch(() => {});
    const source = new EventSource(`/api/live?tenant=${encodeURIComponent(tenantId)}`);
    source.onmessage = (event) => {
      try {
        setFeed(JSON.parse(event.data as string) as LiveFeedData);
      } catch {}
    };
    return () => {
      cancelled = true;
      source.close();
    };
  }, [tenantId, initialFeed]);

  const loaded = feed !== null && !disabled;
  const events = [...(feed?.processing ?? []), ...(feed?.recent ?? [])];

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{t('title')}</p>
      {loaded && events.length === 0 && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
      {events.length > 0 && (
        <SettingsItemGroup>
          {events.map((event) => (
            <SettingsItemContainer
              key={event.id}
              title={event.repositoryFullName}
              description={`${event.toSha.slice(0, 7)} · ${new Date(event.finishedAt ?? event.startedAt).toLocaleString()}`}
              icon={Package}
              trailing={<StatusIcon status={event.status} labels={{ processing: t('processing'), completed: t('completed'), failed: t('failed') }} />}
            />
          ))}
        </SettingsItemGroup>
      )}
    </div>
  );
}

function StatusIcon({ status, labels }: { status: PackageUpdateEvent['status']; labels: Record<PackageUpdateEvent['status'], string> }) {
  return (
    <span role="img" aria-label={labels[status]} className="flex size-6 items-center justify-center">
      {status === 'processing' ? (
        <Spinner className="size-5 text-orange-500" />
      ) : status === 'completed' ? (
        <Check aria-hidden="true" className="size-5 text-green-600" />
      ) : (
        <X aria-hidden="true" className="size-5 text-red-600" />
      )}
    </span>
  );
}
