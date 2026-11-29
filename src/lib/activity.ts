import type { TFunction } from 'i18next';
import type { Activity, Permission } from '@/types';
import { UserPlus, PencilSimple, Trash, GitMerge, EnvelopeSimple, ChatCircleText, PaperPlaneTilt, Bell, Armchair, ArrowUUpLeft, Table, Sliders, UserCirclePlus, UserMinus, ListChecks } from '@phosphor-icons/react';

export type Category = 'guests' | 'invitations' | 'seating' | 'team';

export const CATEGORY_OF: Record<Activity['action'], Category> = {
  added: 'guests', edited: 'guests', removed: 'guests', merged: 'guests', responded: 'guests',
  invited: 'invitations', sent: 'invitations', reminded: 'invitations',
  seated: 'seating', unseated: 'seating', arranged: 'seating',
  changed: 'team', joined: 'team', left: 'team', planned: 'team',
};

export const ACTION_ICON: Record<Activity['action'], typeof Table> = {
  added: UserPlus, edited: PencilSimple, removed: Trash, merged: GitMerge, responded: ChatCircleText,
  invited: EnvelopeSimple, sent: PaperPlaneTilt, reminded: Bell,
  seated: Armchair, unseated: ArrowUUpLeft, arranged: Table,
  changed: Sliders, joined: UserCirclePlus, left: UserMinus, planned: ListChecks,
};

/** Permission changes are stored as `perm:<key>:on|off` so the sentence follows whichever language is showing. */
export const permTarget = (p: Permission, on: boolean) => `perm:${p}:${on ? 'on' : 'off'}`;

export function activityText(a: Activity, t: TFunction) {
  if (a.action === 'changed' && a.target.startsWith('perm:')) {
    const [, key, state] = a.target.split(':');
    return t(state === 'on' ? 'actv.permOn' : 'actv.permOff', { actor: a.actor, what: t(`team.perm.${key}.title`) });
  }
  return t(`actv.${a.action}`, { actor: a.actor, target: a.target });
}
