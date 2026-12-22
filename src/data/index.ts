import { ev } from './ev.ts'
import { neo } from './neo.ts'
import { tpc } from './tpc.ts'
import type { System } from './types.ts'

export const SYSTEMS: System[] = [tpc, ev, neo]
