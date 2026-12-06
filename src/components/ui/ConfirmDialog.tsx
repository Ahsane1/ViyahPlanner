import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogClose } from './Dialog';
import { Button } from './Button';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

/** Use for every destructive action so nothing is deleted by accident. */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, onConfirm }: Props) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={title}
        description={description}
        footer={
          <>
            <DialogClose asChild><Button variant="secondary">{t('common.cancel')}</Button></DialogClose>
            <Button variant="danger" onClick={() => { onConfirm(); onOpenChange(false); }}>{confirmLabel ?? t('common.delete')}</Button>
          </>
        }
      />
    </Dialog>
  );
}
