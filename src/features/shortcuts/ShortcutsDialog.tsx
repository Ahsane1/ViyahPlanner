import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent } from '@/components/ui';
import { useUi } from '@/stores/uiStore';
import { GO } from './shortcuts';

const Kbd = ({ children }: { children: React.ReactNode }) => <kbd dir="ltr" className="rounded border border-line bg-ivory px-1.5 py-0.5 font-sans text-xs">{children}</kbd>;

export function ShortcutsDialog() {
  const { t } = useTranslation();
  const { shortcutsOpen, setShortcutsOpen } = useUi();
  return (
    <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
      <DialogContent title={t('keys.title')} description={t('keys.sub')}>
        <ul className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
          {GO.map((g) => <li key={g.key} className="flex items-center justify-between gap-3"><span>{t(g.label)}</span><span className="flex gap-1"><Kbd>g</Kbd><Kbd>{g.key}</Kbd></span></li>)}
          <li className="flex items-center justify-between gap-3"><span>{t('common.search')}</span><span className="flex gap-1"><Kbd>/</Kbd></span></li>
          <li className="flex items-center justify-between gap-3"><span>{t('keys.help')}</span><Kbd>?</Kbd></li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
