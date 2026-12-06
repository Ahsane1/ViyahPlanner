import { useTranslation } from 'react-i18next';
import { Check, X, Lock, UserPlus } from '@phosphor-icons/react';
import { Switch, toast } from '@/components/ui';
import { PERMISSIONS } from '@/lib/permissions';
import { permTarget } from '@/lib/activity';
import { useSession } from '@/stores/sessionStore';
import { useActivity } from '@/stores/activityStore';
import type { Permission } from '@/types';

function Allowed({ yes }: { yes: boolean }) {
  const { t } = useTranslation();
  return (
    <span className={yes ? 'inline-flex items-center gap-1 text-sm font-medium text-sage-700' : 'inline-flex items-center gap-1 text-sm text-ink-soft'}>
      {yes ? <Check size={16} weight="bold" /> : <X size={16} weight="bold" />}{yes ? t('team.allowed') : t('team.notAllowed')}
    </span>
  );
}

/** What each role can do. The owner flips the co-organizer column; the owner column is fixed. */
export function PermissionMatrix() {
  const { t } = useTranslation();
  const { coPermissions, setCoPermission, user } = useSession();
  const log = useActivity((s) => s.log);
  const isOwner = user.role === 'owner';

  const flip = (key: Permission, on: boolean) => {
    setCoPermission(key, on);
    log(user.name, 'changed', permTarget(key, on));
    toast(t(on ? 'team.toastOn' : 'team.toastOff', { what: t(`team.perm.${key}.title`) }));
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-start">
        <caption className="sr-only">{t('team.matrixCaption')}</caption>
        <thead>
          <tr className="border-b border-line text-sm text-ink-soft">
            <th scope="col" className="py-2 pe-4 text-start font-medium">{t('team.can')}</th>
            <th scope="col" className="w-36 px-3 py-2 text-start font-medium">{t('common.owner')}</th>
            <th scope="col" className="w-44 px-3 py-2 text-start font-medium">{t('common.coOrganizer')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          <tr>
            <th scope="row" className="py-4 pe-4 text-start font-normal">
              <span className="flex items-start gap-3"><UserPlus size={22} weight="light" className="mt-0.5 shrink-0 text-ink-soft" />
                <span><span className="block font-medium">{t('team.perm.guests.title')}</span><span className="block text-sm text-ink-soft">{t('team.perm.guests.body')}</span></span></span>
            </th>
            <td className="px-3"><Allowed yes /></td>
            <td className="px-3"><span className="inline-flex items-center gap-1.5"><Allowed yes /><Lock size={14} className="text-ink-soft" aria-label={t('team.alwaysOn')} /></span></td>
          </tr>
          {PERMISSIONS.map(({ key, Icon }) => (
            <tr key={key}>
              <th scope="row" className="py-4 pe-4 text-start font-normal">
                <span className="flex items-start gap-3"><Icon size={22} weight="light" className="mt-0.5 shrink-0 text-ink-soft" />
                  <span><span className="block font-medium">{t(`team.perm.${key}.title`)}</span><span className="block text-sm text-ink-soft">{t(`team.perm.${key}.body`)}</span></span></span>
              </th>
              <td className="px-3"><Allowed yes /></td>
              <td className="px-3">
                {isOwner ? (
                  <span className="inline-flex items-center gap-2">
                    <Switch checked={coPermissions[key]} onChange={(v) => flip(key, v)} label={t(`team.perm.${key}.title`)} />
                    <span className="text-sm">{coPermissions[key] ? t('team.allowed') : t('team.notAllowed')}</span>
                  </span>
                ) : <Allowed yes={coPermissions[key]} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
