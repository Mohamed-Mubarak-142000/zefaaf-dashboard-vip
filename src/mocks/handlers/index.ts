import { clientHandlers } from './clients'
import { memberHandlers, supportHandlers } from './support'

export const handlers = [...clientHandlers, ...supportHandlers, ...memberHandlers]
