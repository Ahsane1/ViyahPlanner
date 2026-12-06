import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Ornament } from '@/components/shared/Ornament';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <Ornament className="absolute inset-0 text-sage-500 opacity-[0.06]" color="currentColor" />
      <div className="relative">
        <p className="eyebrow">404</p>
        <h1 className="mt-2 text-5xl">{t('notFoundPage.title')}</h1>
        <p className="mt-3 text-ink-soft">{t('notFoundPage.body')}</p>
        <Link to="/" className="mt-6 inline-block text-lg text-sage-700 underline underline-offset-4">{t('notFoundPage.home')}</Link>
      </div>
    </div>
  );
}
