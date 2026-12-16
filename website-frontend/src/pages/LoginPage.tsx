import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { loginRequest } from '../auth/authService'
import { useUserRole } from '../auth/userRoleStore'
import { ApiError } from '../services/api'
import { asset } from '../utils/asset'

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido'),
  password: z.string().min(1, 'Informe sua senha'),
})

type LoginData = z.infer<typeof loginSchema>

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { login } = useUserRole()
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light')
  }, [])
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (data: LoginData) => {
    setLoginError(null)
    try {
      const usuario = await loginRequest(data.email, data.password)
      login(usuario)
      navigate(usuario.perfil === 'ADMIN' ? '/dashboard' : '/pipeline')
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401 || error.status === 403 || error.status === 409) {
          setLoginError('Senha incorreta.')
        } else if (error.status === 429) {
          setLoginError('Muitas tentativas. Aguarde alguns minutos e tente novamente.')
        } else {
          setLoginError('Não foi possível entrar. Tente novamente em alguns instantes.')
        }
      } else {
        setLoginError('Não foi possível entrar. Verifique a conexão e tente novamente.')
      }
    }
  }

  return (
    <main className="relative grid min-h-screen bg-[#F8FAFC] text-slate-900 lg:grid-cols-2">
      <section className="hidden min-h-screen items-center justify-center bg-white lg:flex">
        <div className="text-center">
          <img
          src={asset('aima-motors-logo.png')}            alt="AIMA Motors Brasil"
            className="mx-auto h-[220px] w-[220px] rounded-full object-cover"
          />
          <p className="mt-4 font-heading text-xs font-semibold tracking-[0.22em] text-slate-200">ALL MOTORS</p>
          <p className="mt-2 text-[9px] tracking-[0.28em] text-[#66A5FF]">BRASIL</p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6 py-8">
        <div className="w-full max-w-[360px]">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#3978CF]">Gestão comercial</p>
          <h1 className="mt-1 font-heading text-[24px] font-bold text-[#102E61]">Acesso ao CRM</h1>
          <p className="mt-1 text-[10px] text-slate-600">Acompanhe clientes, oportunidades e resultados.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[9px] font-semibold text-slate-700">E-mail profissional</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-[10px] text-slate-900 placeholder:text-slate-400 focus:border-brand-500"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-[10px] text-rose-300">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[9px] font-semibold text-slate-700">Senha</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 pr-12 text-[10px] text-slate-900 placeholder:text-slate-400 focus:border-brand-500"
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 rounded-r-md px-2 text-[9px] text-slate-500 hover:bg-slate-100"
                >
                  {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-[10px] text-rose-300">{errors.password.message}</p>}
            </div>
            {loginError && <p role="alert" className="rounded-md bg-rose-950/60 px-3 py-2 text-[10px] text-rose-200">{loginError}</p>}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-[9px] text-slate-600">
                <input type="checkbox" className="h-3 w-3 rounded border-[#26354D] accent-brand-500" />
                Lembrar de mim
              </label>
              <Link to="/recuperar-senha" className="text-[9px] text-[#66A5FF] hover:text-brand-100">Esqueci minha senha</Link>
            </div>
            <button type="submit" disabled={isSubmitting} className="h-9 w-full rounded-md bg-brand-500 text-[10px] font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="mt-4 text-center text-[8px] text-slate-500">© 2026 ALL MOTORS Brasil. Todos os direitos reservados.</p>
        </div>
      </section>
    </main>
  )
}
