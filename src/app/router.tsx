import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import MarketingLayout from '@/layouts/MarketingLayout';
import OrganizerLayout from '@/layouts/OrganizerLayout';
import GuestLayout from '@/layouts/GuestLayout';
import CheckInLayout from '@/layouts/CheckInLayout';
import RootLayout from '@/layouts/RootLayout';
import { PageFallback } from '@/components/shared/PageFallback';

// Every page is its own chunk, so the landing page does not pay for seating, QR scanning or the tables library.
const Login = lazy(() => import('@/pages/login/Login'));
const Landing = lazy(() => import('@/pages/landing/Landing'));
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'));
const Guests = lazy(() => import('@/pages/guests/Guests'));
const Events = lazy(() => import('@/pages/events/Events'));
const EventDetail = lazy(() => import('@/pages/events/EventDetail'));
const Invitations = lazy(() => import('@/pages/invitations/Invitations'));
const Seating = lazy(() => import('@/pages/seating/Seating'));
const Team = lazy(() => import('@/pages/collaboration/Team'));
const Settings = lazy(() => import('@/pages/settings/Settings'));
const CheckIn = lazy(() => import('@/pages/checkin/CheckIn'));
const Rsvp = lazy(() => import('@/pages/rsvp/Rsvp'));
const Vendor = lazy(() => import('@/pages/vendor/Vendor'));
const Budget = lazy(() => import('@/pages/budget/Budget'));
const Checklist = lazy(() => import('@/pages/checklist/Checklist'));
const PhotoWall = lazy(() => import('@/pages/photos/PhotoWall'));
const GuestPhotos = lazy(() => import('@/pages/photos/GuestPhotos'));
const SeatingPrint = lazy(() => import('@/pages/seating/SeatingPrint'));
const InvitationPrint = lazy(() => import('@/pages/invitations/InvitationPrint'));
const Styleguide = lazy(() => import('@/pages/styleguide/Styleguide'));
const Help = lazy(() => import('@/pages/help/Help'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const page = (C: LazyExoticComponent<ComponentType>) => <Suspense fallback={<PageFallback />}><C /></Suspense>;

/** Landing page and organizer app need a signed-in account; RSVP, check-in and the styleguide stay public. */
function RequireAuth() {
  const signedIn = useAuth((s) => !!s.currentId);
  const { pathname } = useLocation();
  return signedIn ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />;
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
  { path: '/login', element: page(Login) },
  { element: <RequireAuth />, children: [
  { element: <MarketingLayout />, children: [{ path: '/', element: page(Landing) }, { path: '/help', element: page(Help) }] },
  {
    path: '/app',
    element: <OrganizerLayout />,
    children: [
      { index: true, element: page(Dashboard) },
      { path: 'guests', element: page(Guests) },
      { path: 'events', element: page(Events) },
      { path: 'events/:eventId', element: page(EventDetail) },
      { path: 'invitations', element: page(Invitations) },
      { path: 'invitations/print', element: page(InvitationPrint) },
      { path: 'seating', element: page(Seating) },
      { path: 'seating/print', element: page(SeatingPrint) },
      { path: 'vendor', element: page(Vendor) },
      { path: 'budget', element: page(Budget) },
      { path: 'checklist', element: page(Checklist) },
      { path: 'photos', element: page(PhotoWall) },
      { path: 'team', element: page(Team) },
      { path: 'settings', element: page(Settings) },
      { path: 'help', element: page(Help) },
    ],
  },
  ] },
  { element: <GuestLayout />, children: [{ path: '/rsvp/:token', element: page(Rsvp) }, { path: '/rsvp/:token/photos', element: page(GuestPhotos) }] },
  { element: <CheckInLayout />, children: [{ path: '/checkin', element: page(CheckIn) }] },
  { path: '/styleguide', element: page(Styleguide) },
  { path: '*', element: page(NotFound) },
    ],
  },
]);
