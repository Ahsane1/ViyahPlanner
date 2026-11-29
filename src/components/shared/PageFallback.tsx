import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui';

/** Shown while a lazily loaded page downloads. Matches the shape of a typical organizer page. */
export function PageFallback() {
  const { t } = useTranslation();
  return (
    <div role="status" aria-busy="true" className="space-y-6 p-1">
      <span className="sr-only">{t('common.loading')}</span>
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
