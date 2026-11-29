import { Component, lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowCounterClockwise, Cube } from '@phosphor-icons/react';
import { Button, Skeleton } from '@/components/ui';
import { webglAvailable } from '@/lib/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { TableLoad } from '@/lib/seating';

// The whole three.js scene stays out of the main bundle until someone opens the 3D view.
const Hall3D = lazy(() => import('@/components/three/Hall3D'));

function Unavailable({ on2D }: { on2D: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center rounded-(--radius-card) border border-dashed border-sage-300 bg-paper/60 px-6 py-14 text-center">
      <Cube size={32} weight="light" className="text-sage-700" aria-hidden />
      <p className="mt-3 max-w-md text-sm text-ink-soft">{t('seat.no3d')}</p>
      <Button className="mt-5" onClick={on2D}>{t('seat.view2d')}</Button>
    </div>
  );
}

/** A WebGL failure (lost context, old GPU) must never blank the page: fall back to a message and the 2D plan. */
class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const Dot = ({ c }: { c: string }) => <span className={`inline-block h-3 w-3 rounded-[3px] ${c}`} aria-hidden />;

export function Hall3DView({ loads, openId, onOpen, on2D }: { loads: Map<string, TableLoad>; openId: string | null; onOpen: (id: string) => void; on2D: () => void }) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [resetKey, setResetKey] = useState(0);
  const list = useMemo(() => [...loads.values()], [loads]);
  const chairs = list.reduce((n, l) => n + l.table.capacity, 0);
  const filled = list.reduce((n, l) => n + Math.min(l.seated, l.table.capacity), 0);

  if (!webglAvailable()) return <Unavailable on2D={on2D} />;

  return (
    <section aria-label={t('seat.view3d')}>
      <div className="relative overflow-hidden rounded-(--radius-card) border border-line bg-paper shadow-soft">
        <div role="img" aria-label={t('seat.aria3d', { tables: list.length, filled, chairs })} className="h-[19rem] w-full cursor-grab active:cursor-grabbing sm:h-[min(70vh,40rem)] sm:min-h-[22rem]">
          <Boundary fallback={<Unavailable on2D={on2D} />}>
            <Suspense fallback={<Skeleton className="h-full w-full rounded-none" />}>
              <Hall3D loads={list} openId={openId} onOpen={onOpen} stageLabel={t('seat.stage')} reduced={reduced} resetKey={resetKey} />
            </Suspense>
          </Boundary>
        </div>
        <Button variant="secondary" size="sm" className="absolute end-3 top-3 bg-paper/90" onClick={() => setResetKey((k) => k + 1)}>
          <ArrowCounterClockwise size={16} />{t('seat.resetView')}
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-ink-soft">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <li className="inline-flex items-center gap-2"><Dot c="bg-sage-600" />{t('seat.legendSeated')}</li>
          <li className="inline-flex items-center gap-2"><Dot c="bg-sage-300" />{t('seat.legendEmpty')}</li>
          <li className="inline-flex items-center gap-2"><Dot c="bg-terracotta-600" />{t('seat.legendOver')}</li>
        </ul>
        <p className="max-w-xl">{t('seat.hint3d')}</p>
      </div>
    </section>
  );
}
