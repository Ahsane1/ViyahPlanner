import { useTranslation } from 'react-i18next';
import { useUi } from '@/stores/uiStore';
import { cn } from '@/lib/utils';
import type { Language } from '@/types';

const options: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ur', label: 'اردو' },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { language, setLanguage } = useUi();
  return (
    <div role="group" aria-label={t('common.language')} className={cn('inline-flex rounded-full border border-line bg-paper p-0.5', className)}>
      {options.map((o) => (
        <button
          key={o.code}
          onClick={() => setLanguage(o.code)}
          aria-pressed={language === o.code}
          className={cn(
            'rounded-full px-3 py-1 text-sm transition-colors',
            language === o.code ? 'bg-ink text-ivory' : 'text-ink-soft hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
