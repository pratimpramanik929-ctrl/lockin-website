import { useEffect, useId, useRef, useState } from 'react'
import AdminInboxView from './AdminInboxView'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cloud,
  Download,
  ExternalLink,
  FolderLock,
  Layers,
  ListChecks,
  Mail,
  MessageSquare,
  MonitorCheck,
  Moon,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  Timer,
  WifiOff,
} from 'lucide-react'

const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://rfqwvrvjnxtkhoryvoyn.supabase.co'

const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_yeLw5Wo5l-pwFPIjxtQ42Q_-vLAb4-7'

const CONTACT_CATEGORIES = [
  'Bug Report',
  'NTA Mock / PYQ Feedback',
  'Feature Request',
  'General',
]

const VERSION_ENDPOINT =
  'https://raw.githubusercontent.com/pratimpramanik929-ctrl/version.json/refs/heads/main/version.json'

const FALLBACK_RELEASE = {
  version: '12.5.1',
  apkUrl: 'https://appdropper.io/lockin',
  backupApkUrl:
    'https://github.com/pratimpramanik929-ctrl/lockin-app/releases/latest/download/app-debug.apk',
  notes: '',
}

const FEATURES = [
  {
    title: 'Deep-Work Focus Timer & Binaural Audio',
    description:
      'Timestamp-accurate countdowns (survives backgrounding/screen-off) with built-in 40Hz Gamma focus, Lo-Fi, Rain, and Brown Noise + live lock-screen countdown notification.',
    icon: Timer,
    accent: 'from-blue-500/15 to-cyan-500/15 text-blue-500 dark:text-blue-400',
  },
  {
    title: 'Official JEE (Main) 2027 Syllabus & PYQ Tracker',
    description:
      'Complete chapter-by-chapter syllabus for Physics, Chemistry, and Mathematics built in offline, paired with daily PYQ logs and habit streaks.',
    icon: BookOpenCheck,
    accent: 'from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    title: 'Revision Vault & Exam Schedule Organizer',
    description:
      'Dedicated Physics, Chemistry, Maths, and Exam Schedule PDF folders cached locally in IndexedDB for instant offline viewing.',
    icon: FolderLock,
    accent: 'from-amber-500/15 to-orange-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    title: 'Mock Test Analytics & Mistake Notebook',
    description:
      'Track 300-mark test scores, subject-wise averages, exam countdowns, and a dedicated mistake log so you never repeat errors.',
    icon: BarChart3,
    accent: 'from-indigo-500/15 to-blue-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    title: 'Hybrid Cloud Sync (Firebase + Supabase)',
    description:
      'Study 100% offline with local IndexedDB caching, while Firebase Auth & Firestore sync progress and Supabase Storage backs up PDFs across APK updates.',
    icon: Cloud,
    accent: 'from-sky-500/15 to-emerald-500/15 text-sky-600 dark:text-sky-400',
  },
  {
    title: 'Native Android Home-Screen Widget',
    description:
      "Glanceable Regain-style home-screen widget displaying today's study minutes, daily target ring, and days remaining to JEE.",
    icon: Smartphone,
    accent: 'from-teal-500/15 to-emerald-500/15 text-teal-600 dark:text-teal-400',
  },
]

const EXAM_CORNER_HIGHLIGHTS = [
  {
    title: 'Authentic NTA CBT Interface',
    description:
      'Full 5-state question palette (Not Visited, Not Answered, Answered, Marked for Review, Answered & Marked), live countdown timer, and +4 / -1 marking.',
    icon: MonitorCheck,
    accent: 'from-blue-500/15 to-indigo-500/15 text-blue-600 dark:text-blue-400',
  },
  {
    title: '2022–2026 JEE Main PYQs',
    description:
      'Complete 2022–2026 JEE Main archive cleanly separated by Session 1 and Session 2 so you can target exact shifts and difficulty trends.',
    icon: Layers,
    accent: 'from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    title: 'Flexible Practice Modes',
    description:
      'Switch seamlessly between combined 3-hour full mocks, per-subject practice sessions, and focused per-topic drills.',
    icon: Target,
    accent: 'from-amber-500/15 to-orange-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    title: '1-Tap Mistake Log & Score Tracking',
    description:
      'Send any wrong or tricky question straight to your Mistake Notebook in one tap and track accuracy, speed, and 300-mark score trends.',
    icon: ListChecks,
    accent: 'from-cyan-500/15 to-emerald-500/15 text-cyan-600 dark:text-cyan-400',
  },
]

const ARCHITECTURE_OVERVIEW = [
  {
    badge: '100% Offline-First Core',
    title: 'Zero-Distraction Daily Study Engine',
    icon: WifiOff,
    accent: 'from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-400',
    points: [
      'Local study tracking & timestamp-accurate focus timers that survive screen-off',
      'Built-in official JEE syllabus, daily PYQ logs, and habit streaks',
      'Revision materials & PDF folders cached locally for instant offline access',
    ],
  },
  {
    badge: '100% Online Exam Corner',
    title: 'NTA-Style CBT & 2022–2026 PYQ Arena',
    icon: MonitorCheck,
    accent: 'from-blue-500/15 to-cyan-500/15 text-blue-600 dark:text-blue-400',
    points: [
      'NTA CBT interface with live countdown timer, +4 / -1 marking, 5-state question palette, and subject switcher',
      '2022–2026 JEE Main PYQs cleanly separated by Session 1 & Session 2',
      'Combined 3-hour mocks, per-subject practice, and per-topic drills with instant review & 1-tap Mistake Log push',
    ],
  },
]

const INSTALL_STEPS = [
  {
    step: '1',
    title: 'Tap Download on AppDropper',
    detail: 'Use the primary Download button above to grab the latest signed LockIN APK.',
  },
  {
    step: '2',
    title: 'Allow "Install unknown apps" if Android prompts',
    detail: 'Grant permission once in Android settings to sideload the APK safely.',
  },
  {
    step: '3',
    title: 'Open LockIN & start studying offline',
    detail: 'Launch the app, set your JEE target, and lock in with zero distractions.',
  },
]

function useInView(options = { threshold: 0.12 }) {
  const ref = useRef(null)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        observer.disconnect()
      }
    }, options)

    observer.observe(node)
    return () => observer.disconnect()
  }, [options])

  return [ref, inView]
}

function LockInLogo({ className = 'h-9 w-9', animated = false }) {
  const uid = useId().replace(/:/g, '')
  const tileId = `lockin-tile-${uid}`
  const bar1Id = `lockin-bar1-${uid}`
  const bar2Id = `lockin-bar2-${uid}`
  const bar3Id = `lockin-bar3-${uid}`

  return (
    <svg
      viewBox="0 0 512 512"
      className={`${className} shrink-0 drop-shadow-sm`}
      fill="none"
      aria-label="LockIN logo"
    >
      <defs>
        <linearGradient id={tileId} x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
        <linearGradient id={bar1Id} x1="214" y1="226" x2="214" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id={bar2Id} x1="266" y1="180" x2="266" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id={bar3Id} x1="318" y1="132" x2="318" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      <rect
        x="16"
        y="16"
        width="480"
        height="480"
        rx="116"
        fill={`url(#${tileId})`}
        stroke="#e2e8f0"
        strokeWidth="6"
      />

      <path
        d="M 154 138 V 364 H 356"
        stroke="#0f172a"
        strokeWidth="34"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <rect
        x="214"
        y="226"
        width="34"
        height="94"
        rx="13"
        fill={`url(#${bar1Id})`}
        className={animated ? 'animate-bar-1' : undefined}
      />
      <rect
        x="266"
        y="180"
        width="34"
        height="140"
        rx="13"
        fill={`url(#${bar2Id})`}
        className={animated ? 'animate-bar-2' : undefined}
      />
      <rect
        x="318"
        y="132"
        width="34"
        height="188"
        rx="13"
        fill={`url(#${bar3Id})`}
        className={animated ? 'animate-bar-3' : undefined}
      />

      <g className={animated ? 'animate-crown' : undefined}>
        <path
          d="M 308 110 L 314 76 L 328 91 L 335 68 L 342 91 L 356 76 L 362 110 Z"
          fill="#f59e0b"
          stroke="#b45309"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="311" y="110" width="48" height="6" rx="3" fill="#f59e0b" />
      </g>
    </svg>
  )
}

function FeatureCard({ feature, index, visible }) {
  const cardRef = useRef(null)
  const Icon = feature.icon

  function handleMouseMove(e) {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      style={{ transitionDelay: `${index * 80}ms` }}
      className={`group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/5 dark:border-slate-800/90 dark:bg-slate-900/75 dark:hover:border-emerald-400/40 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      {/* Interactive cursor spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(16, 185, 129, 0.12), transparent 70%)',
        }}
      />

      <div className="relative z-10">
        <div
          className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br transition-transform duration-300 ease-out group-hover:rotate-3 group-hover:scale-110 ${feature.accent}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
          {feature.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {feature.description}
        </p>
      </div>
    </article>
  )
}

function formatNotes(notes) {
  if (!notes) return []
  if (Array.isArray(notes)) {
    return notes.map((item) => String(item).trim()).filter(Boolean)
  }
  return String(notes)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
}

function ContactUsView({ onBack }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [category, setCategory] = useState(CONTACT_CATEGORIES[0])
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error')
      setErrorMsg('Please fill out your name, email, and message.')
      return
    }

    setStatus('submitting')
    setErrorMsg('')

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          category,
          message: message.trim(),
        }),
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || `Request failed (${res.status})`)
      }

      setStatus('success')
      setName('')
      setEmail('')
      setCategory(CONTACT_CATEGORIES[0])
      setMessage('')
    } catch (err) {
      setStatus('error')
      setErrorMsg(
        err instanceof Error && err.message
          ? `Could not send message: ${err.message}`
          : 'Could not send message. Please check your connection and try again.',
      )
    }
  }

  return (
    <section className="mx-auto max-w-2xl py-12 sm:py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to LockIN Home
      </button>

      <div className="animate-fade-up rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15 text-blue-600 dark:text-emerald-400">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Contact Us
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Report bugs, share NTA Mock / PYQ feedback, or request features.
            </p>
          </div>
        </div>

        {status === 'success' && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
            <div>
              <p className="font-semibold">Message sent!</p>
              <p className="mt-0.5 text-xs opacity-90">
                Thanks for reaching out. Your feedback has been saved and will be reviewed shortly.
              </p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-800 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            <div>
              <p className="font-semibold">Submission failed</p>
              <p className="mt-0.5 text-xs opacity-90">{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-category"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Category
            </label>
            <select
              id="contact-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
            >
              {CONTACT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your question, bug, or PYQ/mock feedback..."
              className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {status === 'submitting' ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  )
}

function resolvePageFromHash() {
  if (typeof window === 'undefined') return 'home'
  if (window.location.hash === '#contact') return 'contact'
  if (window.location.hash === '#admin') return 'admin'
  return 'home'
}

export default function App() {
  const [dark, setDark] = useState(true)
  const [page, setPage] = useState(resolvePageFromHash)
  const [release, setRelease] = useState(FALLBACK_RELEASE)
  const [notesOpen, setNotesOpen] = useState(true)

  const [featuresRef, featuresVisible] = useInView()
  const [examRef, examVisible] = useInView()
  const [overviewRef, overviewVisible] = useInView()
  const [bottomRef, bottomVisible] = useInView()

  useEffect(() => {
    function handleHashChange() {
      setPage(resolvePageFromHash())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function openContactPage() {
    setPage('contact')
    window.history.pushState(null, '', '#contact')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openAdminPage() {
    setPage('admin')
    window.history.pushState(null, '', '#admin')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function navigateHomeSection(sectionId) {
    setPage('home')
    window.history.pushState(null, '', sectionId ? `#${sectionId}` : '#top')
    if (!sectionId || sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchRelease() {
      try {
        const res = await fetch(`${VERSION_ENDPOINT}?nocache=${Date.now()}`, {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!res.ok) return
        const data = await res.json()
        setRelease({
          version: data.version || FALLBACK_RELEASE.version,
          apkUrl: data.apkUrl || FALLBACK_RELEASE.apkUrl,
          backupApkUrl: data.backupApkUrl || FALLBACK_RELEASE.backupApkUrl,
          notes: data.notes ?? FALLBACK_RELEASE.notes,
        })
      } catch {
        // Retain fallback values if offline or aborted
      }
    }

    fetchRelease()
    return () => controller.abort()
  }, [])

  const noteLines = formatNotes(release.notes)

  return (
    <div
      id="top"
      className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100"
    >
      {/* 1. Ambient Floating Focus Orbs & Precision Reticle Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[680px] overflow-hidden"
      >
        <div className="focus-grid-bg absolute inset-0" />
        <div className="animate-orb-a absolute left-1/4 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-500/15 blur-3xl dark:bg-cyan-500/15" />
        <div className="animate-orb-b absolute right-1/4 top-24 h-80 w-80 translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-500/15" />

        {/* Orbital precision reticle rings */}
        <div className="animate-reticle-slow absolute left-1/2 top-[44%] h-[520px] w-[520px] rounded-full border border-dashed border-slate-400/20 dark:border-slate-700/35" />
        <div className="animate-reticle-reverse absolute left-1/2 top-[44%] h-[360px] w-[360px] rounded-full border border-slate-400/15 dark:border-emerald-500/15" />
      </div>

      {/* Sticky Glass Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              navigateHomeSection('top')
            }}
            className="flex items-center gap-2.5"
          >
            <LockInLogo className="h-9 w-9" animated />
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              LockIN
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex"
          >
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault()
                navigateHomeSection('features')
              }}
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Features
            </a>
            <a
              href="#exam-corner"
              onClick={(e) => {
                e.preventDefault()
                navigateHomeSection('exam-corner')
              }}
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Exam Corner
            </a>
            <a
              href="#install"
              onClick={(e) => {
                e.preventDefault()
                navigateHomeSection('install')
              }}
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              How to Install
            </a>
            <a
              href="#release-notes"
              onClick={(e) => {
                e.preventDefault()
                navigateHomeSection('release-notes')
              }}
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Release Notes
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                openContactPage()
              }}
              className={`transition hover:text-slate-900 dark:hover:text-white ${
                page === 'contact' ? 'font-semibold text-blue-600 dark:text-emerald-400' : ''
              }`}
            >
              Contact Us
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                openContactPage()
              }}
              aria-label="Contact Us"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-600 transition hover:bg-slate-200/80 hover:text-slate-900 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white md:hidden"
            >
              <Mail className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-600 transition hover:bg-slate-200/80 hover:text-slate-900 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href={release.apkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 transition hover:brightness-110 active:scale-[0.98] sm:text-sm"
            >
              <Download className="h-3.5 w-3.5" />
              Get APK (v{release.version})
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {page === 'contact' ? (
          <ContactUsView onBack={() => navigateHomeSection('top')} />
        ) : page === 'admin' ? (
          <AdminInboxView
            supabaseUrl={SUPABASE_URL}
            supabaseAnonKey={SUPABASE_ANON_KEY}
            onBack={() => navigateHomeSection('top')}
          />
        ) : (
          <>
        {/* Hero Section with Staggered Entrance */}
        <section className="mx-auto flex max-w-3xl flex-col items-center pb-16 pt-12 text-center sm:pb-24 sm:pt-18">
          <div
            style={{ animationDelay: '40ms' }}
            className="animate-fade-up mb-5"
          >
            <LockInLogo className="h-16 w-16" animated />
          </div>

          {/* 5. Animated Live Status Sonar Pulse */}
          <div
            style={{ animationDelay: '100ms' }}
            className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-700 backdrop-blur-sm dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            v{release.version} • Android 8.0+ • Offline-First
          </div>

          <h1
            style={{ animationDelay: '180ms' }}
            className="animate-fade-up mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl md:text-6xl"
          >
            Lock In Your JEE Rank.{' '}
            <span className="bg-gradient-to-r from-blue-500 via-teal-400 to-emerald-400 bg-clip-text text-transparent">
              Zero Distractions.
            </span>
          </h1>

          <p
            style={{ animationDelay: '260ms' }}
            className="animate-fade-up mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg"
          >
            An offline-first JEE Main &amp; Advanced preparation command center built for serious
            aspirants—combining a timestamp-accurate focus timer, binaural study audio, official
            2027 syllabus &amp; PYQ tracking, mock test analytics, and hybrid cloud backup.
          </p>

          {/* 3. Interactive CTA Shimmer & Magnetic Hover Micro-Interactions */}
          <div
            style={{ animationDelay: '340ms' }}
            className="animate-fade-up mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          >
            <a
              href={release.apkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-blue-600/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-emerald-500/25 hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 sm:w-auto sm:text-base"
            >
              {/* Continuous light-sweep shimmer */}
              <span
                aria-hidden="true"
                className="animate-cta-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              />
              <Download className="relative z-10 h-5 w-5 transition-transform duration-200 group-hover:translate-y-0.5" />
              <span className="relative z-10">Download LockIN APK (v{release.version})</span>
            </a>

            <a
              href={release.backupApkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white/80 px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:bg-slate-100 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto sm:text-base"
            >
              Direct Mirror APK
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>
          </div>

          <div
            style={{ animationDelay: '420ms' }}
            className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              100% Free
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Offline-First
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              No Ads
            </span>
          </div>
        </section>

        {/* 4. Scroll-Triggered Core Features 6-Card Grid */}
        <section id="features" ref={featuresRef} className="scroll-mt-24 py-12 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-emerald-400">
              Built for Deep JEE Preparation
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              What is LockIN &amp; Core Features
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
              Everything you need to plan, focus, revise, and analyze mocks—engineered to work
              reliably without an internet connection.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                feature={feature}
                index={index}
                visible={featuresVisible}
              />
            ))}
          </div>
        </section>

        {/* Exam Corner Section (NTA CBT & 2022–2026 PYQs) */}
        <section id="exam-corner" ref={examRef} className="scroll-mt-24 py-12 sm:py-16">
          <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-slate-800/80 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300">
                  <Clock className="h-3.5 w-3.5" />
                  100% Online Exam Corner • NTA CBT Simulator
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Exam Corner: NTA CBT &amp; 2022–2026 PYQs
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                  Practice in a realistic NTA Computer-Based Test environment with 2022–2026 JEE
                  Main PYQs separated by <strong className="font-semibold text-slate-800 dark:text-slate-200">Session 1</strong> and{' '}
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">Session 2</strong>, plus instant Mistake Log integration.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs font-medium">
                <span className="rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
                  +4 / -1 Marking
                </span>
                <span className="rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
                  5-State Palette
                </span>
                <span className="rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
                  3h Mocks &amp; Topic Drills
                </span>
              </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {EXAM_CORNER_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    style={{ transitionDelay: `${idx * 80}ms` }}
                    className={`group rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 transition-all duration-500 ease-out hover:border-blue-500/35 dark:border-slate-800/80 dark:bg-slate-950/50 dark:hover:border-emerald-400/35 ${
                      examVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br transition-transform duration-300 group-hover:scale-110 ${item.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Offline-First Core + Online Exam Corner Overview */}
        <section ref={overviewRef} className="py-6 sm:py-10">
          <div
            className={`grid gap-6 md:grid-cols-2 transition-all duration-500 ease-out ${
              overviewVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            }`}
          >
            {ARCHITECTURE_OVERVIEW.map((block) => {
              const Icon = block.icon
              return (
                <div
                  key={block.title}
                  className="rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${block.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {block.badge}
                      </span>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {block.title}
                      </h2>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {block.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>

        {/* Live Release Notes (Smooth Accordion) & 3-Step Android Install Guide */}
        <section ref={bottomRef} className="py-12 sm:py-16">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* 5. Release Notes Card with Smooth Accordion Transition */}
            <div
              id="release-notes"
              className={`scroll-mt-24 rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm transition-all duration-500 ease-out dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8 ${
                bottomVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              <button
                type="button"
                onClick={() => setNotesOpen((prev) => !prev)}
                aria-expanded={notesOpen}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Live Release Notes
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Fetched directly from version.json
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    v{release.version}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
                      notesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              <div
                className={`grid transition-all duration-300 ease-out ${
                  notesOpen ? 'mt-5 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  {noteLines.length > 0 ? (
                    <ul className="space-y-2.5 border-t border-slate-200/70 pt-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800/80 dark:text-slate-300">
                      {noteLines.map((line, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="border-t border-slate-200/70 pt-4 text-sm text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                      Latest build v{release.version} is ready for download via AppDropper or the
                      direct GitHub mirror.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 3-Step Android Install Guide with Staggered Reveal */}
            <div
              id="install"
              style={{ transitionDelay: '120ms' }}
              className={`scroll-mt-24 rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm transition-all duration-500 ease-out dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8 ${
                bottomVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    3-Step Android Install Guide
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Quick sideload setup on Android 8.0+
                  </p>
                </div>
              </div>

              <ol className="mt-6 space-y-4">
                {INSTALL_STEPS.map((item, idx) => (
                  <li
                    key={item.step}
                    style={{ transitionDelay: `${(idx + 2) * 90}ms` }}
                    className={`flex items-start gap-3.5 transition-all duration-500 ease-out ${
                      bottomVisible ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 text-xs font-bold text-white">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.step}. {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 py-8 dark:border-slate-800/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
          <p className="font-medium">LockIN • Built by Pratim for JEE Aspirants</p>

          <div className="flex items-center gap-5">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                openContactPage()
              }}
              className="inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
            >
              Contact Us
            </a>
            <a
              href="#admin"
              onClick={(e) => {
                e.preventDefault()
                openAdminPage()
              }}
              className="inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
            >
              Admin
            </a>
            <a
              href="https://github.com/pratimpramanik929-ctrl/lockin-app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
            >
              GitHub
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault()
                navigateHomeSection('top')
              }}
              className="inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
            >
              Back to top
              <ArrowUp className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
