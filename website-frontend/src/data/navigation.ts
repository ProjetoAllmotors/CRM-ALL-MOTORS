import {
  Bike,
  CalendarClock,
  CircleDollarSign,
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
  { label: 'Test-Rides & frota', to: '/test-rides', icon: CalendarClock },
  { label: 'Catálogo All Motors', to: '/catalogo', icon: Bike },
  { label: 'Omnichannel', to: '/omnichannel', icon: MessageSquareText },
  { label: 'Clientes 360°', to: '/clientes', icon: Users },
  { label: 'Automações & relatórios', to: '/automacoes', icon: Zap },
  { label: 'Pedidos', to: '/pedidos', icon: ShoppingBag },
  { label: 'Pós-venda', to: '/pos-venda', icon: MessageSquareText },
  { label: 'Encerramentos', to: '/encerramentos', icon: CircleDollarSign },
  { label: 'Configurações', to: '/configuracoes', icon: Settings },
  { label: 'Usuários e equipe', to: '/usuarios', icon: Users },
  { label: 'Regras de acompanhamento', to: '/regras-acompanhamento', icon: CalendarClock },
]
