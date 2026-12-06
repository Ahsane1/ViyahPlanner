import * as D from '@radix-ui/react-dialog';
import { X } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

interface ContentProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function DialogContent({ title, description, children, footer, className }: ContentProps) {
  const { t } = useTranslation();
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] animate-fade-in" />
      <D.Content
        className={cn(
          'surface-ornate fixed left-1/2 top-1/2 z-50 max-h-[92dvh] w-[min(92vw,30rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-(--radius-card) bg-paper p-6 shadow-lift animate-dialog-in',
          className,
        )}
      >
        <D.Title className="font-display text-2xl">{title}</D.Title>
        {description ? <D.Description className="mt-1 text-sm text-ink-soft">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
        <div className="diamond-rule my-4" aria-hidden />
        {children}
        {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
        <D.Close aria-label={t('common.close')} className="absolute end-3 top-3 rounded p-1.5 text-ink-soft hover:bg-sage-100 hover:text-ink">
          <X size={18} />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
