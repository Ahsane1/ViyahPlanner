import { Outlet, useLocation } from 'react-router-dom';
import { DemoMenu } from '@/components/shared/DemoMenu';
import { Tour } from '@/features/tour/Tour';
import { ShortcutsDialog } from '@/features/shortcuts/ShortcutsDialog';
import { useShortcuts } from '@/features/shortcuts/shortcuts';

/** Wraps every route: demo menu, guided tour and keyboard shortcuts live here so they follow you between layouts. */
export default function RootLayout() {
  const { pathname } = useLocation();
  useShortcuts(pathname.startsWith('/app') || pathname.startsWith('/checkin'));
  return (
    <>
      <Outlet />
      {pathname !== '/' && <DemoMenu />}
      <Tour />
      <ShortcutsDialog />
    </>
  );
}
