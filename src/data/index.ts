import { ev } from './ev.ts'
import { tpc } from './tpc.ts'
import type { System } from './types.ts'

export const SYSTEMS: System[] = [tpc, ev]
/** Systemy w przygotowaniu: widoczne na starcie, jeszcze bez danych. */
export const SOON = [['Helix GM', 'Neodent']]
