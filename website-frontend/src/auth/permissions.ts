export const USER_PROFILES = [
  'ADMIN',
  'GERENTE',
  'CONSULTOR',
  'TECNICO',
  'ADMINISTRATIVO',
  'MARKETING',
  'PENDENTE',
] as const

export type UserProfile = typeof USER_PROFILES[number]

export const PERMISSION_MODULES = [
  'MARKETING',
  'CONTATOS',
  'COMERCIAL',
  'TESTDRIVE',
  'PEDIDOS',
  'POSVENDA',
  'ESTOQUE',
  'TAREFAS',
  'INDICADORES',
  'ADMIN',
] as const

export type PermissionModule = typeof PERMISSION_MODULES[number]
export type PermissionMatrix = Record<PermissionModule, number>

export interface ProfilePermissionsDTO {
  perfil: UserProfile
  somenteProprios: boolean
  permissoes: PermissionMatrix
}

export const PROFILE_LABELS: Record<UserProfile, string> = {
  ADMIN: 'Administrador',
  GERENTE: 'Gerente',
  CONSULTOR: 'Consultor',
  TECNICO: 'Técnico',
  ADMINISTRATIVO: 'Administrativo',
  MARKETING: 'Marketing',
  PENDENTE: 'Pendente',
}

export const MODULE_LABELS: Record<PermissionModule, string> = {
  MARKETING: 'Marketing',
  CONTATOS: 'Contatos',
  COMERCIAL: 'Comercial',
  TESTDRIVE: 'Test-drive',
  PEDIDOS: 'Pedidos',
  POSVENDA: 'Pós-venda',
  ESTOQUE: 'Estoque',
  TAREFAS: 'Tarefas',
  INDICADORES: 'Indicadores',
  ADMIN: 'Administração',
}

export const DEFAULT_PROFILE_PERMISSIONS: ProfilePermissionsDTO[] = [
  { perfil: 'ADMIN', somenteProprios: false, permissoes: { MARKETING: 3, CONTATOS: 3, COMERCIAL: 3, TESTDRIVE: 3, PEDIDOS: 3, POSVENDA: 3, ESTOQUE: 3, TAREFAS: 3, INDICADORES: 3, ADMIN: 3 } },
  { perfil: 'GERENTE', somenteProprios: false, permissoes: { MARKETING: 3, CONTATOS: 3, COMERCIAL: 3, TESTDRIVE: 3, PEDIDOS: 3, POSVENDA: 3, ESTOQUE: 3, TAREFAS: 3, INDICADORES: 3, ADMIN: 0 } },
  { perfil: 'CONSULTOR', somenteProprios: true, permissoes: { MARKETING: 1, CONTATOS: 2, COMERCIAL: 2, TESTDRIVE: 2, PEDIDOS: 1, POSVENDA: 1, ESTOQUE: 1, TAREFAS: 2, INDICADORES: 1, ADMIN: 0 } },
  { perfil: 'TECNICO', somenteProprios: false, permissoes: { MARKETING: 0, CONTATOS: 1, COMERCIAL: 0, TESTDRIVE: 2, PEDIDOS: 2, POSVENDA: 3, ESTOQUE: 2, TAREFAS: 2, INDICADORES: 1, ADMIN: 0 } },
  { perfil: 'ADMINISTRATIVO', somenteProprios: false, permissoes: { MARKETING: 0, CONTATOS: 1, COMERCIAL: 1, TESTDRIVE: 1, PEDIDOS: 3, POSVENDA: 1, ESTOQUE: 3, TAREFAS: 2, INDICADORES: 1, ADMIN: 0 } },
  { perfil: 'MARKETING', somenteProprios: false, permissoes: { MARKETING: 3, CONTATOS: 1, COMERCIAL: 1, TESTDRIVE: 0, PEDIDOS: 0, POSVENDA: 0, ESTOQUE: 1, TAREFAS: 2, INDICADORES: 2, ADMIN: 0 } },
  { perfil: 'PENDENTE', somenteProprios: true, permissoes: { MARKETING: 0, CONTATOS: 0, COMERCIAL: 0, TESTDRIVE: 0, PEDIDOS: 0, POSVENDA: 0, ESTOQUE: 0, TAREFAS: 0, INDICADORES: 0, ADMIN: 0 } },
]
