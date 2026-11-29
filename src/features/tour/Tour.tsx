import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, X } from '@phosphor-icons/react';
import { Button } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { demoGuestPath } from '@/lib/demo';
import { STEPS } from './steps';

/** Floating guided-demo card. Moves between real screens so a presenter never has to hunt for the next one. */
export function Tour() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tour, setTour } = useUi();

  useEffect(() => {
    if (tour === null) return;
    const step = STEPS[tour];
    if (step) navigate(step.to === '@guest' ? demoGuestPath() : step.to);
  }, [tour, navigate]);

  useEffect(() => {
    if (tour === null) return;
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') setTour(null); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [tour, setTour]);

  if (tour === null || !STEPS[tour]) return null;
  const id = STEPS[tour].id;
  const last = tour === STEPS.length - 1;

  return (
    <aside role="region" aria-label={t('tour.label')} className="fixed bottom-4 end-4 z-40 w-[min(92vw,22rem)] rounded-(--radius-card) bg-ink p-5 text-ivory shadow-lift ring-1 ring-gold-500/60 print:hidden">
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow !text-gold-100">{t('tour.step', { n: tour + 1, total: STEPS.length })}</p>
        <button onClick={() => setTour(null)} aria-label={t('common.close')} className="-m-1 rounded p-1 text-ivory/80 hover:bg-ivory/10"><X size={18} /></button>
      </div>
      <h2 className="mt-1 font-display text-2xl text-ivory" aria-live="polite">{t(`tour.${id}.title`)}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ivory/90">{t(`tour.${id}.body`)}</p>
      <div className="mt-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" className="text-ivory hover:bg-ivory/10" disabled={tour === 0} onClick={() => setTour(tour - 1)}><ArrowLeft size={16} className="rtl:-scale-x-100" />{t('tour.back')}</Button>
        <Button size="sm" className="bg-ivory text-ink hover:bg-white" onClick={() => setTour(last ? null : tour + 1)}>{last ? t('tour.finish') : t('tour.next')}{!last && <ArrowRight size={16} className="rtl:-scale-x-100" />}</Button>
      </div>
    </aside>
  );
}
