import { tpc } from './tpc.ts'
import type { System } from './types.ts'

export const SYSTEMS: System[] = [tpc]
/** Systemy w przygotowaniu: widoczne na starcie, jeszcze bez danych. */
export const SOON = [['PrimeTaper EV', 'Dentsply Sirona'], ['Helix GM', 'Neodent']]
