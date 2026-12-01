import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Inbox,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react'
import {
  ADMIN_UID,
  auth,
  googleProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from './firebase'

function formatTimestamp(iso) {
  if (!iso) return 'Unknown date'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminInboxView({ supabaseUrl, supabaseAnonKey, onBack }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')

  const [messages, setMessages] = useState([])
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [msgError, setMsgError] = useState('')

  const fetchMessages = useCallback(
    async (firebaseUser) => {
      if (!firebaseUser || firebaseUser.uid !== ADMIN_UID) return
      setLoadingMsgs(true)
      setMsgError('')

      try {
        const idToken = await firebaseUser.getIdToken()
        const res = await fetch(
          `${supabaseUrl}/rest/v1/contact_messages?select=id,name,email,category,message,created_at&order=created_at.desc`,
          {
            method: 'GET',
            headers: {
              apikey: supabaseAnonKey,
              Authorization: `Bearer ${idToken}`,
              Accept: 'application/json',
            },
          },
        )

        if (!res.ok) {
          const text = await res.text()
          throw new Error(text || `HTTP ${res.status}`)
        }

        const rows = await res.json()
        setMessages(Array.isArray(rows) ? rows : [])
      } catch (err) {
        setMsgError(
          err instanceof Error && err.message
            ? `Failed to load messages: ${err.message}`
            : 'Failed to load messages from Supabase.',
        )
      } finally {
        setLoadingMsgs(false)
      }
    },
    [supabaseAnonKey, supabaseUrl],
  )

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setAuthReady(true)
      if (firebaseUser && firebaseUser.uid === ADMIN_UID) {
        fetchMessages(firebaseUser)
      } else {
        setMessages([])
      }
    })
    return () => unsub()
  }, [fetchMessages])

  async function handleEmailSignIn(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthError('')
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      setPassword('')
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message
          ? err.message
          : 'Sign-in failed. Check your credentials.',
      )
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleGoogleSignIn() {
    setAuthBusy(true)
    setAuthError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message ? err.message : 'Google sign-in failed.',
      )
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleSignOut() {
    setAuthError('')
    setMsgError('')
    await signOut(auth)
  }

  const isAuthorized = Boolean(user && user.uid === ADMIN_UID)

  return (
    <section className="mx-auto max-w-3xl py-12 sm:py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to LockIN Home
      </button>

      {!authReady ? (
        <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-8 text-center text-sm text-slate-500 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 dark:text-slate-400">
          Checking authentication...
        </div>
      ) : !user ? (
        <div className="animate-fade-up mx-auto max-w-md rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15 text-blue-600 dark:text-emerald-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Admin Inbox Sign-In
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Restricted to authorized LockIN maintainer
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-800 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleEmailSignIn} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pratimpramanik929@gmail.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
              />
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {authBusy ? 'Signing in...' : 'Sign In with Email'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span>or</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authBusy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Continue with Google
          </button>
        </div>
      ) : !isAuthorized ? (
        <div className="animate-fade-up mx-auto max-w-md rounded-3xl border border-red-500/30 bg-white/90 p-6 text-center shadow-sm dark:bg-slate-900/75 sm:p-8">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Unauthorized account
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
            Signed in as <strong className="text-slate-900 dark:text-white">{user.email || user.uid}</strong>.
            This account does not have permission to view LockIN contact messages.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      ) : (
        <div className="animate-fade-up rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800/80 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Inbox className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Admin Messages Inbox
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Signed in as {user.email || user.uid}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchMessages(user)}
                disabled={loadingMsgs}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200/80 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingMsgs ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200/80 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {msgError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-800 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <span>{msgError}</span>
            </div>
          )}

          {loadingMsgs && messages.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading messages...
            </p>
          ) : messages.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No contact messages yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {messages.map((item) => (
                <article
                  key={item.id ?? `${item.email}-${item.created_at}`}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 dark:border-slate-800/80 dark:bg-slate-950/50 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </span>
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-emerald-400"
                      >
                        <Mail className="h-3 w-3" />
                        {item.email}
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {formatTimestamp(item.created_at)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.message}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
