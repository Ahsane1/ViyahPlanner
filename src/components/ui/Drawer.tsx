import * as D from '@radix-ui/react-dialog';
import { X } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export const Drawer = D.Root;
export const DrawerTrigger = D.Trigger;

interface Props {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/** Slides in from the inline-end edge (right in English, left in Urdu). */
export function DrawerContent({ title, description, children, className }: Props) {
  const { t } = useTranslation();
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-ink/30 animate-fade-in" />
      <D.Content
        className={cn(
          'drawer-panel surface-ornate fixed inset-y-0 end-0 z-50 flex w-[min(100vw,26rem)] flex-col bg-paper shadow-lift animate-drawer-in',
          className,
        )}
      >
        <header className="drawer-head flex items-start justify-between gap-4 border-b border-line p-5">
          <div>
            <D.Title className="font-display text-2xl">{title}</D.Title>
            {description ? <D.Description className="mt-0.5 text-sm text-ink-soft">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          </div>
          <D.Close aria-label={t('common.close')} className="rounded p-1.5 text-ink-soft hover:bg-sage-100"><X size={18} /></D.Close>
        </header>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </D.Content>
    </D.Portal>
  );
}
