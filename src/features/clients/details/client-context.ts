import { useOutletContext } from 'react-router'

import type { ClientProfile } from '../model'

export interface ClientOutletContext {
  client: ClientProfile
}

/** Tabs read the loaded client from the details layout instead of re-fetching it. */
export const useClient = () => useOutletContext<ClientOutletContext>().client
