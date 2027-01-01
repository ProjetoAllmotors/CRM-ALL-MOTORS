import {
  Bike,
  CalendarClock,
  CircleDollarSign,
  FileText,
  Gauge,
  MessageSquareText,
  Settings,
  ShoppingBag,
  Users,
  Workflow,
  Zap,
} from 'lucide-react'
import type { PermissionModule } from '../auth/permissions'
import type { UserProfile } from '../auth/permissions'

export const navigationItems = [
  { label: 'Dashboard', to: '/dashboard', icon: Gauge, module: 'INDICADORES' },
  { label: 'Pipeline de vendas', to: '/pipeline', icon: Workflow, module: 'COMERCIAL' },
  { label: 'Test-Rides', to: '/test-rides', icon: CalendarClock, module: 'TESTDRIVE' },
  { label: 'Propostas', to: '/propostas', icon: FileText, module: 'COMERCIAL' },
  { label: 'Pedidos', to: '/pedidos', icon: ShoppingBag, module: 'PEDIDOS' },
  { label: 'Pós-venda', to: '/pos-venda', icon: MessageSquareText, module: 'POSVENDA' },
  { label: 'Encerramentos', to: '/encerramentos', icon: CircleDollarSign, module: 'COMERCIAL' },
  { label: 'Catálogo All Motors', to: '/catalogo', icon: Bike, module: 'ESTOQUE' },
  { label: 'Omnichannel', to: '/omnichannel', icon: MessageSquareText, module: 'MARKETING' },
  { label: 'Leads e clientes', to: '/clientes', icon: Users, module: 'CONTATOS' },
  { label: 'Automações & relatórios', to: '/automacoes', icon: Zap, module: 'MARKETING' },
  { label: 'Configurações', to: '/configuracoes', icon: Settings, module: 'ADMIN' },
  { label: 'Usuários e equipe', to: '/usuarios', icon: Users, module: 'ADMIN' },
  { label: 'Regras de acompanhamento', to: '/regras-acompanhamento', icon: CalendarClock, module: 'TAREFAS' },
  { label: 'Registro de atividades', to: '/atividades', icon: CalendarClock, module: 'TAREFAS', profiles: ['ADMIN', 'GERENTE'] },
] satisfies { label: string; to: string; icon: typeof Gauge; module: PermissionModule; profiles?: UserProfile[] }[]
