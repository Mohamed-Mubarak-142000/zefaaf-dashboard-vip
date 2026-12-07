/** Single source of truth for URLs — never hand-write a route string in a component. */
export const paths = {
  root: '/',
  support: {
    home: '/support',
    clients: '/support/clients',
    client: (id: string) => `/support/clients/${id}`,
    clientTab: (id: string, tab: ClientTab) => `/support/clients/${id}/${tab}`,
    nominations: '/support/nominations',
    introductions: '/support/introductions',
    editRequests: '/support/edit-requests',
  },
  member: {
    home: '/member',
    profile: '/member/profile',
    verification: '/member/verification',
    nominations: '/member/nominations',
    requests: '/member/requests',
    subscription: '/member/subscription',
    support: '/member/support',
    password: '/member/password',
  },
} as const

export const clientTabs = ['profile', 'preferences', 'search', 'matches', 'sent'] as const
export type ClientTab = (typeof clientTabs)[number]
