import { createContext } from 'react'
import type { EtapaFunil } from '../../services/crmService'

export interface QuickActions {
  region: string
  openRegionFilter(): void
  openGlobalSearch(): void
  openTriage(): void
  openChecklist(): void
  openQuickReply(onUse: (message: string) => void): void
  selectRegion(region: string): void
  openLead(etapaFunil?: EtapaFunil): void
  openTestRide(): void
  openSimulator(): void
}

export const QuickActionContext = createContext<QuickActions | null>(null)
