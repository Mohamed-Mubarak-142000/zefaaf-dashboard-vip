import { useOutletContext } from 'react-router'

import type { ClientProfile } from '../model'

export interface ClientOutletContext {
  clientId: string
  /** Undefined while the client is loading — tabs render their own skeletons meanwhile. */
  client: ClientProfile | undefined
}

/**
 * Tabs read the client from the details layout instead of re-fetching it. The id is known from the
 * URL immediately, so tabs can start their own queries while the client itself is still loading.
 */
export const useClientId = () => useOutletContext<ClientOutletContext>().clientId
export const useClient = () => useOutletContext<ClientOutletContext>().client
