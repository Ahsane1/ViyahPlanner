import { useTranslation } from 'react-i18next';
import type { Icon } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui';

export function PagePlaceholder({ title, icon, phase }: { title: string; icon: Icon; phase: string }) {
  const { t } = useTranslation();
  return (
    <div>
      <p className="eyebrow">{phase}</p>
      <h1 className="mt-1 text-4xl">{title}</h1>
      <div className="gold-rule my-6 max-w-xs" />
      <EmptyState icon={icon} title={title} description={t('common.comingSoon')} />
    </div>
  );
}
