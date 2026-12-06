import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Crown, UserCircle, Trash, Lock } from '@phosphor-icons/react';
import { Button, ConfirmDialog, toast } from '@/components/ui';
import { PermissionMatrix } from '@/features/collaboration/PermissionMatrix';
import { ActivityLog } from '@/features/collaboration/ActivityLog';
import { InviteMemberDialog } from '@/features/collaboration/InviteMemberDialog';
import { useSession, roleKey } from '@/stores/sessionStore';
import { useGuests } from '@/stores/guestStore';
import { useActivity } from '@/stores/activityStore';
import { useUi } from '@/stores/uiStore';
import { timeAgo } from '@/lib/format';
import type { Person } from '@/types';

export default function Team() {
  const { t } = useTranslation();
  const lang = useUi((s) => s.language);
  const { people, user, removeMember } = useSession();
  const guests = useGuests((s) => s.guests);
  const items = useActivity((s) => s.items);
  const log = useActivity((s) => s.log);
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<Person | null>(null);
  const isOwner = user.role === 'owner';

  const lastSeen = (name: string) => items.find((a) => a.actor === name)?.at;

  return (
    <div className="space-y-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('nav.team')}</p>
          <h1 className="mt-1 text-4xl sm:text-5xl">{t('team.title')}</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('team.sub')}</p>
        </div>
        {isOwner
          ? <Button onClick={() => setInviting(true)}><Plus size={16} weight="bold" />{t('team.invite')}</Button>
          : <p className="flex items-center gap-1.5 text-xs text-ink-soft"><Lock size={14} weight="bold" />{t('team.readOnly')}</p>}
      </header>

      <section aria-labelledby="mem-h">
        <h2 id="mem-h" className="text-3xl">{t('team.members')}</h2>
        <div className="gold-rule my-4 max-w-xs" />
        <ul className="divide-y divide-line border-y border-line">
          {people.map((p) => {
            const added = guests.filter((g) => g.addedBy === p.name).length;
            const seen = lastSeen(p.name);
            const RoleIcon = p.role === 'owner' ? Crown : UserCircle;
            return (
              <li key={p.name} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-sage-100 font-display text-xl text-sage-700" aria-hidden>{p.name[0]}</span>
                  <div>
                    <p className="font-medium">{p.name}{p.name === user.name && <span className="ms-2 text-xs font-normal text-gold-700">{t('team.you')}</span>}</p>
                    <p className="text-sm text-ink-soft">{t('team.addedCount', { count: added })}{seen ? `. ${t('team.lastActive', { when: timeAgo(seen, lang) })}` : ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-sm"><RoleIcon size={16} weight={p.role === 'owner' ? 'fill' : 'regular'} className={p.role === 'owner' ? 'text-gold-700' : 'text-ink-soft'} />{t(roleKey(p.role))}</span>
                  {isOwner && p.role !== 'owner' && (
                    <Button variant="ghost" size="sm" aria-label={t('team.remove', { name: p.name })} onClick={() => setRemoving(p)}><Trash size={16} />{t('team.removeShort')}</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section data-tour="team-perms" aria-labelledby="perm-h">
        <h2 id="perm-h" className="text-3xl">{t('team.permissions')}</h2>
        <div className="gold-rule my-4 max-w-xs" />
        <p className="mb-4 max-w-prose text-sm text-ink-soft">{isOwner ? t('team.permBodyOwner') : t('team.permBodyCo')}</p>
        <PermissionMatrix />
      </section>

      <section aria-labelledby="log-h">
        <h2 id="log-h" className="text-3xl">{t('team.log')}</h2>
        <div className="gold-rule my-4 max-w-xs" />
        <ActivityLog />
      </section>

      <InviteMemberDialog open={inviting} onOpenChange={setInviting} />
      <ConfirmDialog
        open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}
        title={t('team.removeTitle', { name: removing?.name ?? '' })} description={t('team.removeBody')} confirmLabel={t('team.removeShort')}
        onConfirm={() => { if (!removing) return; removeMember(removing.name); log(user.name, 'left', removing.name); toast(t('team.toastRemoved', { name: removing.name })); }}
      />
    </div>
  );
}
