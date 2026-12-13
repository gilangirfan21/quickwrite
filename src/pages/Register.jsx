import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

export default function Register() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const signUp = useAuthStore((state) => state.signUp)
  const error = useAuthStore((state) => state.error)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmSent, setConfirmSent] = useState(false)

  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [user, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    try {
      const data = await signUp(email, password)
      if (data.session) {
        navigate('/', { replace: true })
      } else {
        setConfirmSent(true)
      }
    } catch {
      // error surfaced via auth.error
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col justify-center px-6 py-10 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">QuickWrite</h1>
        <p className="mt-1 text-sm text-neutral-500">Create an account to start writing notes.</p>
      </div>

      {confirmSent ? (
        <p className="text-center text-sm text-neutral-600 dark:text-neutral-300">
          Check your email to confirm your account, then sign in.
        </p>
      ) : (
        <form className="space-y-3.5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="field-label">Email</span>
            <input
              type="email"
            placeholder="you@example.com"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
          </label>

          <label className="block">
            <span className="field-label">Password</span>
            <input
              type="password"
            placeholder="••••••••"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
            />
          </label>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-2 w-full"
          >
            {submitting ? 'Processing...' : 'Sign up'}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-neutral-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-indigo-500 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
