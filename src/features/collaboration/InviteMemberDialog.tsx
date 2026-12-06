import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, Button, Field, inputCls, toast } from '@/components/ui';
import { useSession } from '@/stores/sessionStore';
import { useActivity } from '@/stores/activityStore';

/** Fake invite: in a real build this would email the person. Here it just adds them to the team so every role can be tried. */
export function InviteMemberDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useTranslation();
  const { people, addMember, user } = useSession();
  const log = useActivity((s) => s.log);
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) return setError(t('form.nameError'));
    if (people.some((p) => p.name.toLowerCase() === n.toLowerCase())) return setError(t('team.alreadyMember'));
    addMember(n);
    log(user.name, 'joined', n);
    toast.success(t('team.toastAdded', { name: n }));
    setName(''); setError(undefined); onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('team.inviteTitle')} description={t('team.inviteBody')}>
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field label={t('form.name')} error={error} htmlFor="m-name">
            <input id="m-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </Field>
          <p className="text-sm text-ink-soft">{t('team.newRoleNote')}</p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('team.invite')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
