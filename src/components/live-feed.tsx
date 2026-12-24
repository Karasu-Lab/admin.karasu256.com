'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Package, X } from 'lucide-react';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious, Spinner } from '@karasu-lab/ui';
import { getLiveFeedAction } from '@/app/actions/dashboard';
import type { LiveFeedData, PackageUpdateEvent } from '@/lib/update-events';
import { SettingsItemContainer, SettingsItemGroup } from './settings/settings-item-container';
import { useReportLoading } from './settings/loading-context';

const PAGE_SIZE = 10;

export function LiveFeed({ tenantId, disabled, initialFeed }: { tenantId?: string; disabled?: boolean; initialFeed?: LiveFeedData | null }) {
  const t = useTranslations('LiveFeed');
  const [feed, setFeed] = useState<LiveFeedData | null>(initialFeed ?? null);
  const [page, setPage] = useState(1);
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
  const pageCount = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleEvents = events.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const goTo = (target: number) => (event: React.MouseEvent) => {
    event.preventDefault();
    setPage(Math.min(Math.max(target, 1), pageCount));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <p className="text-sm font-medium">{t('title')}</p>
        <div className="flex-1" />
        <Pagination aria-label={t('pagination')} className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text={t('previous')}
                aria-label={t('previous')}
                aria-disabled={currentPage === 1}
                className={currentPage === 1 ? 'pointer-events-none opacity-50' : undefined}
                onClick={goTo(currentPage - 1)}
              />
            </PaginationItem>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <PaginationItem key={number}>
                <PaginationLink href="#" isActive={number === currentPage} onClick={goTo(number)}>
                  {number}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                text={t('next')}
                aria-label={t('next')}
                aria-disabled={currentPage === pageCount}
                className={currentPage === pageCount ? 'pointer-events-none opacity-50' : undefined}
                onClick={goTo(currentPage + 1)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
      {loaded && events.length === 0 && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
      {events.length > 0 && (
        <SettingsItemGroup>
          {visibleEvents.map((event) => (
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
