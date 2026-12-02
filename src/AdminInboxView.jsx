import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Flag,
  Inbox,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import {
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  googleProvider,
  isAuthorizedAdmin,
  onAuthStateChanged,
  setDoc,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from './firebase'

function formatTimestamp(value) {
  if (!value) return 'Unknown date'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getReportTimestampMs(rep) {
  if (typeof rep.createdAtMs === 'number') return rep.createdAtMs
  if (typeof rep.reportedAtMs === 'number') return rep.reportedAtMs
  const raw = rep.reportedAt || rep.createdAt
  if (!raw) return 0
  const parsed = Date.parse(raw)
  return Number.isNaN(parsed) ? 0 : parsed
}

function getReasonBadgeClass(reason) {
  switch (reason) {
    case 'Misprint / Garbled Text':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
    case 'Missing Value / Figure':
      return 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300'
    case 'Broken / Placeholder Options':
      return 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
    case 'Wrong Answer / Solution':
      return 'border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300'
    default:
      return 'border-slate-400/30 bg-slate-500/10 text-slate-700 dark:text-slate-300'
  }
}

export default function AdminInboxView({ supabaseUrl, supabaseAnonKey, onBack }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')

  const [activeTab, setActiveTab] = useState('messages') // 'messages' | 'reports'

  const [messages, setMessages] = useState([])
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [msgError, setMsgError] = useState('')
  const [busyMsgId, setBusyMsgId] = useState(null)

  const [reports, setReports] = useState([])
  const [loadingReports, setLoadingReports] = useState(false)
  const [reportError, setReportError] = useState('')
  const [statusFilter, setStatusFilter] = useState('open') // 'open' | 'resolved' | 'all'
  const [searchQuery, setSearchQuery] = useState('')
  const [busyReportId, setBusyReportId] = useState('')

  const fetchMessages = useCallback(
    async (firebaseUser) => {
      if (!isAuthorizedAdmin(firebaseUser)) return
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

  const fetchReports = useCallback(async (firebaseUser) => {
    if (!isAuthorizedAdmin(firebaseUser)) return
    setLoadingReports(true)
    setReportError('')

    try {
      const snap = await getDocs(collection(db, 'exam', 'question_reports', 'items'))
      const list = snap.docs
        .map((d) => ({
          ...d.data(),
          docId: d.id,
          reportId: d.data()?.reportId || d.id,
        }))
        .sort((a, b) => getReportTimestampMs(b) - getReportTimestampMs(a))
      setReports(list)
    } catch (err) {
      setReportError(
        err instanceof Error && err.message
          ? `Failed to load question reports: ${err.message}`
          : 'Failed to load question reports from Firestore.',
      )
    } finally {
      setLoadingReports(false)
    }
  }, [])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setAuthReady(true)
      if (isAuthorizedAdmin(firebaseUser)) {
        fetchMessages(firebaseUser)
        fetchReports(firebaseUser)
      } else {
        setMessages([])
        setReports([])
      }
    })
    return () => unsub()
  }, [fetchMessages, fetchReports])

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
    setReportError('')
    await signOut(auth)
  }

  async function handleDeleteMessage(id) {
    if (!isAuthorizedAdmin(user) || id == null) return
    if (!window.confirm('Delete this message permanently?')) return

    setBusyMsgId(id)
    setMsgError('')

    try {
      const idToken = await user.getIdToken()
      const res = await fetch(
        `${supabaseUrl}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${idToken}`,
            Accept: 'application/json',
            Prefer: 'return=representation',
          },
        },
      )

      const bodyText = await res.text()
      if (!res.ok) {
        throw new Error(bodyText || `HTTP ${res.status}`)
      }

      if (bodyText) {
        const deleted = JSON.parse(bodyText)
        if (Array.isArray(deleted) && deleted.length === 0) {
          throw new Error('Delete was blocked by Supabase RLS policy (no rows deleted).')
        }
      }

      setMessages((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setMsgError(
        err instanceof Error && err.message
          ? `Could not delete message: ${err.message}`
          : 'Could not delete message from Supabase.',
      )
    } finally {
      setBusyMsgId(null)
    }
  }

  async function handleResolveReport(docId) {
    if (!isAuthorizedAdmin(user) || !docId) return
    setBusyReportId(docId)
    setReportError('')
    const resolvedAt = new Date().toISOString()

    try {
      await setDoc(
        doc(db, 'exam', 'question_reports', 'items', docId),
        { status: 'resolved', resolvedAt },
        { merge: true },
      )
      setReports((prev) =>
        prev.map((r) => (r.docId === docId ? { ...r, status: 'resolved', resolvedAt } : r)),
      )
    } catch (err) {
      setReportError(
        err instanceof Error && err.message
          ? `Could not mark report resolved: ${err.message}`
          : 'Could not mark report resolved.',
      )
    } finally {
      setBusyReportId('')
    }
  }

  async function handleDeleteReport(docId) {
    if (!isAuthorizedAdmin(user) || !docId) return
    setBusyReportId(docId)
    setReportError('')

    try {
      await deleteDoc(doc(db, 'exam', 'question_reports', 'items', docId))
      setReports((prev) => prev.filter((r) => r.docId !== docId))
    } catch (err) {
      setReportError(
        err instanceof Error && err.message
          ? `Could not delete report: ${err.message}`
          : 'Could not delete report.',
      )
    } finally {
      setBusyReportId('')
    }
  }

  const reportCounts = useMemo(() => {
    let open = 0
    let resolved = 0
    for (const r of reports) {
      if (r.status === 'resolved') resolved += 1
      else open += 1
    }
    return { open, resolved, all: reports.length }
  }, [reports])

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return reports.filter((rep) => {
      const isResolved = rep.status === 'resolved'
      if (statusFilter === 'open' && isResolved) return false
      if (statusFilter === 'resolved' && !isResolved) return false

      if (!q) return true
      const haystack = [
        rep.examTitle,
        rep.shift,
        rep.shiftId,
        rep.year,
        rep.session,
        rep.subject,
        rep.topic,
        rep.questionId,
        rep.questionIndex != null ? `q${rep.questionIndex}` : '',
        rep.reason,
        rep.note,
        rep.prompt,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [reports, searchQuery, statusFilter])

  const isAuthorized = isAuthorizedAdmin(user)
  const isRefreshing = activeTab === 'messages' ? loadingMsgs : loadingReports

  return (
    <section className="mx-auto max-w-4xl py-12 sm:py-16">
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
            Signed in as{' '}
            <strong className="text-slate-900 dark:text-white">{user.email || user.uid}</strong>.
            This account does not have permission to view the LockIN Admin panel.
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
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800/80 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                {activeTab === 'messages' ? (
                  <Inbox className="h-5 w-5" />
                ) : (
                  <Flag className="h-5 w-5" />
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  LockIN Admin
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Signed in as {user.email || user.uid}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  activeTab === 'messages' ? fetchMessages(user) : fetchReports(user)
                }
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200/80 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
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

          {/* Admin Section Tabs */}
          <div
            role="tablist"
            aria-label="Admin sections"
            className="mt-5 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'messages'}
              onClick={() => setActiveTab('messages')}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                activeTab === 'messages'
                  ? 'bg-gradient-to-r from-blue-600 to-emerald-500 text-white shadow-md shadow-blue-600/20'
                  : 'border border-slate-200 bg-slate-100/70 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Inbox className="h-4 w-4" />
              Admin Messages
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === 'messages'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {messages.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reports'}
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                activeTab === 'reports'
                  ? 'bg-gradient-to-r from-blue-600 to-emerald-500 text-white shadow-md shadow-blue-600/20'
                  : 'border border-slate-200 bg-slate-100/70 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Flag className="h-4 w-4" />
              Question Reports
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === 'reports'
                    ? 'bg-white/20 text-white'
                    : reportCounts.open > 0
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {reportCounts.open} open
              </span>
            </button>
          </div>

          {activeTab === 'messages' ? (
            <>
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
                  {messages.map((item) => {
                    const isDeleting = busyMsgId === item.id
                    return (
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

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300">
                              {item.category}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {formatTimestamp(item.created_at)}
                            </span>
                            <button
                              type="button"
                              disabled={isDeleting || item.id == null}
                              onClick={() => handleDeleteMessage(item.id)}
                              aria-label={`Delete message from ${item.name || 'sender'}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-500/25 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-500/20 disabled:opacity-50 dark:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {item.message}
                        </p>
                      </article>
                    )
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="mt-6">
              {/* Filter Pills & Search */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: 'open', label: `Open (${reportCounts.open})` },
                    { key: 'resolved', label: `Resolved (${reportCounts.resolved})` },
                    { key: 'all', label: `All (${reportCounts.all})` },
                  ].map((pill) => (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setStatusFilter(pill.key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        statusFilter === pill.key
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'border border-slate-200 bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter subject, exam, ID..."
                    aria-label="Filter question reports by subject or exam"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
                  />
                </div>
              </div>

              {reportError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-800 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{reportError}</span>
                </div>
              )}

              {loadingReports && reports.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading question reports...
                </p>
              ) : filteredReports.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {reports.length === 0
                    ? 'No question reports found in exam/question_reports/items.'
                    : 'No question reports match the current filter.'}
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {filteredReports.map((rep) => {
                    const isResolved = rep.status === 'resolved'
                    const isBusy = busyReportId === rep.docId
                    const examLabel = rep.shift || rep.examTitle || rep.shiftId || 'CBT Shift'
                    const pyqMeta = [rep.year, rep.session].filter(Boolean).join(' ')
                    const timestampValue = rep.reportedAt || rep.createdAt || rep.createdAtMs

                    return (
                      <article
                        key={rep.docId}
                        className={`rounded-2xl border bg-slate-50/75 p-4 transition dark:bg-slate-950/50 sm:p-5 ${
                          isResolved
                            ? 'border-emerald-500/30'
                            : 'border-amber-500/35'
                        }`}
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                                isResolved
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {isResolved ? 'Resolved' : 'Open'}
                            </span>

                            <span className="rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300">
                              {rep.subject || 'Subject'}
                            </span>

                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              Q{rep.questionIndex ?? '?'}
                            </span>

                            {rep.questionId && (
                              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {rep.questionId}
                              </code>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {!isResolved && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleResolveReport(rep.docId)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-300"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark Resolved
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteReport(rep.docId)}
                              aria-label={`Delete report ${rep.docId}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-500/25 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-500/20 disabled:opacity-50 dark:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {pyqMeta ? `${pyqMeta} • ` : ''}
                            {examLabel}
                          </span>
                          {rep.topic && (
                            <span className="text-slate-500 dark:text-slate-400">
                              Topic: {rep.topic}
                            </span>
                          )}
                          <span className="text-slate-500 dark:text-slate-400">
                            {formatTimestamp(timestampValue)}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getReasonBadgeClass(rep.reason)}`}
                          >
                            {rep.reason || 'Other'}
                          </span>
                          {isResolved && rep.resolvedAt && (
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                              Resolved {formatTimestamp(rep.resolvedAt)}
                            </span>
                          )}
                        </div>

                        {rep.note && (
                          <p className="mt-2.5 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                            <strong className="font-semibold text-slate-900 dark:text-white">
                              Note:{' '}
                            </strong>
                            {rep.note}
                          </p>
                        )}

                        {rep.prompt && (
                          <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {rep.prompt}
                          </p>
                        )}
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
