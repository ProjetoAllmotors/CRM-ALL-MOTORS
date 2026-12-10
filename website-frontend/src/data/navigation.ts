import {
  Bike,
  CalendarClock,
  FileText,
  Gauge,
  MessageSquareText,
  Settings,
  ShoppingBag,
  Users,
  Workflow,
  Zap,
} from 'lucide-react'

export const navigationItems = [
  { label: 'Dashboard', to: '/dashboard', icon: Gauge },
  { label: 'Pipeline de vendas', to: '/pipeline', icon: Workflow },
  { label: 'Test-Rides', to: '/test-rides', icon: CalendarClock },
  { label: 'Propostas', to: '/propostas', icon: FileText },
  { label: 'Pedidos', to: '/pedidos', icon: ShoppingBag },
  { label: 'Pós-venda', to: '/pos-venda', icon: MessageSquareText },
  { label: 'Catálogo All Motors', to: '/catalogo', icon: Bike },
  { label: 'Omnichannel', to: '/omnichannel', icon: MessageSquareText },
  { label: 'Leads e clientes', to: '/clientes', icon: Users },
  { label: 'Automações & relatórios', to: '/automacoes', icon: Zap },
  { label: 'Configurações', to: '/configuracoes', icon: Settings },
  { label: 'Usuários e equipe', to: '/usuarios', icon: Users },
  { label: 'Regras de acompanhamento', to: '/regras-acompanhamento', icon: CalendarClock },
]
