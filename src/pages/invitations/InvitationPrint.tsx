import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Printer, ArrowLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui';
import { InvitationCard } from '@/components/shared/InvitationCard';

/** The invitation on its own page. Print, then choose "Save as PDF" to share the card on WhatsApp. */
export default function InvitationPrint() {
  const { t } = useTranslation();
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/app/invitations" className="inline-flex items-center gap-2 text-sm text-sage-700 underline underline-offset-4"><ArrowLeft size={16} className="rtl:-scale-x-100" />{t('nav.invitations')}</Link>
        <Button onClick={() => window.print()}><Printer size={16} />{t('iprint.print')}</Button>
      </div>
      <p className="mt-3 max-w-xl text-sm text-ink-soft print:hidden">{t('iprint.hint')}</p>
      <div className="mx-auto mt-8 max-w-md print:mt-0 print:max-w-none [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"><InvitationCard /></div>
    </div>
  );
}
