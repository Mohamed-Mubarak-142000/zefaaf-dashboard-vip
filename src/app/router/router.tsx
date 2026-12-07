import { createBrowserRouter, Navigate } from 'react-router'

import { MemberLayout, SupportLayout } from '@/layouts/dashboard-layout'

import { RouteError } from './route-error'
import { paths } from './paths'

/** Pages are code-split: each `lazy` route ships as its own chunk. */
export const router = createBrowserRouter([
  { path: paths.root, element: <Navigate to={paths.support.home} replace /> },
  {
    path: paths.support.home,
    element: <SupportLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: () => import('@/features/dashboard/dashboard-page') },
      { path: 'clients', lazy: () => import('@/features/clients/list/clients-page') },
      {
        path: 'clients/:clientId',
        lazy: () => import('@/features/clients/details/client-details-layout'),
        children: [
          { index: true, element: <Navigate to="profile" replace /> },
          { path: 'profile', lazy: () => import('@/features/clients/details/profile-tab') },
          { path: 'preferences', lazy: () => import('@/features/clients/details/preferences-tab') },
          { path: 'search', lazy: () => import('@/features/clients/details/candidate-search-tab') },
          { path: 'matches', lazy: () => import('@/features/clients/details/matches-tab') },
          { path: 'sent', lazy: () => import('@/features/clients/details/sent-nominations-tab') },
        ],
      },
      { path: 'nominations', lazy: () => import('@/features/nominations/nominations-page') },
      { path: 'introductions', lazy: () => import('@/features/introductions/introductions-page') },
      { path: 'edit-requests', lazy: () => import('@/features/edit-requests/edit-requests-page') },
    ],
  },
  {
    path: paths.member.home,
    element: <MemberLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: () => import('@/features/member/member-home-page') },
      { path: 'subscription', lazy: () => import('@/features/member/subscription-page') },
      { path: '*', lazy: () => import('@/features/member/coming-soon-page') },
    ],
  },
  { path: '*', element: <RouteError notFound /> },
])
