import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Power, Save } from 'lucide-react'
import { useUserRole } from '../auth/userRoleStore'
import {
  MODULE_LABELS,
  PERMISSION_MODULES,
  PROFILE_LABELS,
  USER_PROFILES,
  type ProfilePermissionsDTO,
  type UserProfile,
} from '../auth/permissions'
import { crmService, type UsuarioDTO } from '../services/crmService'

const permissionLabels = ['Sem acesso', 'Ver', 'Editar', 'Gerenciar']

export function UsersPage() {
  const { usuario } = useUserRole()
  const [users, setUsers] = useState<UsuarioDTO[]>([])
  const [profiles, setProfiles] = useState<ProfilePermissionsDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [newProfile, setNewProfile] = useState<UserProfile>('PENDENTE')
  const [savingId, setSavingId] = useState<number | null>(null)
  const [savingProfile, setSavingProfile] = useState<UserProfile | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [usersPage, permissionProfiles] = await Promise.all([
        crmService.listarUsuarios(),
        crmService.listarPermissoesPerfis(),
      ])
      setUsers(usersPage.conteudo)
      setProfiles(permissionProfiles)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar usuários e permissões.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const created = await crmService.criarUsuario({
        nome: name,
        email,
        senha: password,
        perfil: newProfile,
        telefone: phone || undefined,
      })
      setUsers((current) => [...current, created])
      setOpen(false)
      setName('')
      setEmail('')
      setPassword('')
      setPhone('')
      setNewProfile('PENDENTE')
      setNotice('Usuário criado.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível criar o usuário.')
    }
  }

  async function updateProfile(user: UsuarioDTO, perfil: UserProfile) {
    setSavingId(user.id)
    setError('')
    try {
      const updated = await crmService.atualizarUsuario(user.id, {
        nome: user.nome,
        email: user.email,
        perfil,
        telefone: user.telefone,
      })
      setUsers((current) => current.map((item) => item.id === updated.id ? updated : item))
      setNotice(`Perfil de ${user.nome} atualizado.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível atualizar o perfil.')
    } finally {
      setSavingId(null)
    }
  }

  async function toggleActive(user: UsuarioDTO) {
    setSavingId(user.id)
    setError('')
    try {
      const updated = await crmService.alterarStatusUsuario(user.id, !user.ativo)
      setUsers((current) => current.map((item) => item.id === updated.id ? updated : item))
      setNotice(`${user.nome} ${updated.ativo ? 'ativado' : 'desativado'}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível alterar a situação.')
    } finally {
      setSavingId(null)
    }
  }

  function updateMatrix(
    perfil: UserProfile,
    update: (current: ProfilePermissionsDTO) => ProfilePermissionsDTO,
  ) {
    setProfiles((current) => current.map((item) => item.perfil === perfil ? update(item) : item))
  }

  async function saveMatrix(profile: ProfilePermissionsDTO) {
    setSavingProfile(profile.perfil)
    setError('')
    try {
      const saved = await crmService.atualizarPermissoesPerfil(profile.perfil, profile)
      updateMatrix(profile.perfil, () => saved)
      setNotice(`Matriz de ${PROFILE_LABELS[profile.perfil]} atualizada.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar a matriz.')
    } finally {
      setSavingProfile(null)
    }
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Usuários e equipe</h1>
          <p className="mt-1 text-sm text-slate-400">Gerencie contas e permissões por módulo.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" />Novo usuário
        </button>
      </header>

      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-950/60 px-4 py-3 text-xs text-rose-200">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-lg bg-[#12305B] px-4 py-3 text-xs text-[#CFE1FF]">{notice}</p>}

      <section className="mt-7 overflow-hidden rounded-xl bg-elevated">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-border text-[9px] uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Nome</th>
                <th className="px-4 py-3 font-semibold">E-mail</th>
                <th className="px-4 py-3 font-semibold">Perfil</th>
                <th className="px-4 py-3 font-semibold">Situação</th>
                <th className="px-5 py-3 text-right font-semibold">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id} className="text-[11px] hover:bg-raised">
                  <td className="px-5 py-4 font-semibold">{user.nome}</td>
                  <td className="px-4 py-4 text-slate-400">{user.email}</td>
                  <td className="px-4 py-4">
                    <select
                      aria-label={`Perfil de ${user.nome}`}
                      value={user.perfil}
                      disabled={user.perfil === 'ADMIN' || savingId === user.id}
                      onChange={(event) => {
                        const perfil = USER_PROFILES.find((item) => item === event.target.value)
                        if (perfil) void updateProfile(user, perfil)
                      }}
                      className="rounded-md border border-[#26354D] bg-raised px-2 py-1 text-[10px] disabled:opacity-60"
                    >
                      {USER_PROFILES.map((profile) => <option key={profile} value={profile}>{PROFILE_LABELS[profile]}</option>)}
                    </select>
                  </td>
                  <td className={`px-4 py-4 ${user.ativo ? 'text-emerald-300' : 'text-slate-500'}`}>
                    {user.ativo ? 'Ativo' : 'Inativo'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      disabled={user.id === usuario?.id || savingId === user.id}
                      onClick={() => void toggleActive(user)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#26354D] px-2.5 text-[9px] text-slate-300 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Power className="h-3 w-3" />{user.ativo ? 'Desativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && users.length === 0 && <tr><td colSpan={5} className="px-5 py-6 text-center text-xs text-slate-400">Nenhum usuário cadastrado.</td></tr>}
            </tbody>
          </table>
        </div>
        {loading && <p role="status" className="px-5 py-4 text-xs text-slate-400">Carregando usuários...</p>}
      </section>

      <section className="mt-8">
        <header>
          <h2 className="font-heading text-xl font-semibold">Matriz de permissões</h2>
          <p className="mt-1 text-xs text-slate-400">0 sem acesso · 1 ver · 2 editar · 3 gerenciar. ADMIN e PENDENTE são imutáveis.</p>
        </header>
        <div className="mt-4 overflow-x-auto rounded-xl bg-elevated">
          <table className="w-full min-w-[1250px] text-left text-[10px]">
            <thead className="border-b border-border text-[9px] uppercase text-slate-400">
              <tr>
                <th className="sticky left-0 bg-elevated px-4 py-3">Perfil</th>
                {PERMISSION_MODULES.map((module) => <th key={module} className="px-2 py-3 text-center">{MODULE_LABELS[module]}</th>)}
                <th className="px-3 py-3 text-center">Somente próprios</th>
                <th className="px-4 py-3">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {profiles.map((profile) => {
                const immutable = profile.perfil === 'ADMIN' || profile.perfil === 'PENDENTE'
                return (
                  <tr key={profile.perfil}>
                    <th scope="row" className="sticky left-0 bg-elevated px-4 py-3 font-semibold">{PROFILE_LABELS[profile.perfil]}</th>
                    {PERMISSION_MODULES.map((module) => {
                      const fixed = immutable || module === 'ADMIN'
                      return (
                        <td key={module} className="px-2 py-2 text-center">
                          <select
                            aria-label={`${PROFILE_LABELS[profile.perfil]} — ${MODULE_LABELS[module]}`}
                            value={profile.permissoes[module]}
                            disabled={fixed || savingProfile === profile.perfil}
                            onChange={(event) => updateMatrix(profile.perfil, (current) => ({
                              ...current,
                              permissoes: { ...current.permissoes, [module]: Number(event.target.value) },
                            }))}
                            className="max-w-24 rounded-md border border-[#26354D] bg-raised px-1.5 py-1 disabled:opacity-50"
                          >
                            {permissionLabels.map((label, level) => <option key={level} value={level}>{level} · {label}</option>)}
                          </select>
                        </td>
                      )
                    })}
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${PROFILE_LABELS[profile.perfil]} somente próprios`}
                        checked={profile.somenteProprios}
                        disabled={immutable || savingProfile === profile.perfil}
                        onChange={(event) => updateMatrix(profile.perfil, (current) => ({ ...current, somenteProprios: event.target.checked }))}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        disabled={immutable || savingProfile === profile.perfil}
                        onClick={() => void saveMatrix(profile)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-[#26354D] px-2 text-[9px] disabled:opacity-50"
                      >
                        <Save className="h-3 w-3" />Salvar
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <form onSubmit={(event) => void createUser(event)} className="w-full max-w-[430px] rounded-xl border border-border bg-elevated p-5">
            <h2 className="text-base font-semibold">Novo usuário</h2>
            <div className="mt-5 space-y-3">
              <label className="block text-[10px] text-slate-300">Nome *<input required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs" /></label>
              <label className="block text-[10px] text-slate-300">E-mail *<input required type="email" maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs" /></label>
              <label className="block text-[10px] text-slate-300">Senha inicial *<input required type="password" minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs" /></label>
              <label className="block text-[10px] text-slate-300">Telefone<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs" /></label>
              <label className="block text-[10px] text-slate-300">Perfil<select value={newProfile} onChange={(event) => {
                const perfil = USER_PROFILES.find((item) => item === event.target.value)
                if (perfil) setNewProfile(perfil)
              }} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs">{USER_PROFILES.map((profile) => <option key={profile} value={profile}>{PROFILE_LABELS[profile]}</option>)}</select></label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-md border border-[#26354D] px-4 text-[10px] text-slate-300">Cancelar</button>
              <button type="submit" className="h-9 rounded-md bg-brand-500 px-4 text-[10px] font-semibold text-white">Cadastrar usuário</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
