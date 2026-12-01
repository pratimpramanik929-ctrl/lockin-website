import { useEffect, useState } from 'react'
import {
  ArrowUp,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  FolderLock,
  Moon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Timer,
} from 'lucide-react'

const VERSION_ENDPOINT =
  'https://raw.githubusercontent.com/pratimpramanik929-ctrl/version.json/refs/heads/main/version.json'

const FALLBACK_RELEASE = {
  version: '12.5.5',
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
      'Automatic account sync across APK updates and devices—Firebase Auth & Firestore back up your progress while Supabase Storage preserves your PDFs.',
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

function LockInLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} shrink-0 drop-shadow-sm`}
      fill="none"
      aria-label="LockIN logo"
    >
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="28"
        fill="#FFFFFF"
        stroke="rgba(148, 163, 184, 0.25)"
        strokeWidth="2"
      />
      <path d="M29 33h13v43h25v13H29V33z" fill="#1E293B" />
      <rect x="72" y="65" width="9" height="24" rx="4.5" fill="#3B82F6" />
      <rect x="84" y="53" width="9" height="36" rx="4.5" fill="#14B8A6" />
      <rect x="96" y="40" width="9" height="49" rx="4.5" fill="#10B981" />
      <path d="M75 34l6-9.5 7 5.5 7-5.5L101 34H75z" fill="#F59E0B" />
    </svg>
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

export default function App() {
  const [dark, setDark] = useState(true)
  const [release, setRelease] = useState(FALLBACK_RELEASE)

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
      className="relative min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100"
    >
      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 -top-40 z-0 mx-auto h-96 max-w-3xl rounded-full bg-gradient-to-r from-blue-500/15 via-teal-500/10 to-emerald-500/15 blur-3xl dark:from-blue-500/15 dark:via-emerald-500/10 dark:to-teal-500/15"
      />

      {/* Sticky Glass Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <LockInLogo className="h-9 w-9" />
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
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Features
            </a>
            <a
              href="#install"
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              How to Install
            </a>
            <a
              href="#release-notes"
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Release Notes
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-600 transition hover:bg-slate-200/80 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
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
        {/* Hero Section */}
        <section className="mx-auto flex max-w-3xl flex-col items-center pb-16 pt-14 text-center sm:pb-24 sm:pt-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            v{release.version} • Android 8.0+ • Offline-First
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl md:text-6xl">
            Lock In Your JEE Rank.{' '}
            <span className="bg-gradient-to-r from-blue-500 via-teal-400 to-emerald-400 bg-clip-text text-transparent">
              Zero Distractions.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            An offline-first JEE Main &amp; Advanced preparation command center built for serious
            aspirants—combining a timestamp-accurate focus timer, binaural study audio, official
            2027 syllabus &amp; PYQ tracking, mock test analytics, and hybrid cloud backup.
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <a
              href={release.apkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-blue-600/25 transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 sm:w-auto sm:text-base"
            >
              <Download className="h-5 w-5" />
              Download LockIN APK (v{release.version})
            </a>

            <a
              href={release.backupApkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white/80 px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto sm:text-base"
            >
              Direct Mirror APK
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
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

        {/* Core Features 6-Card Grid */}
        <section id="features" className="scroll-mt-24 py-12 sm:py-16">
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
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <article
                  key={feature.title}
                  className="group rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800/90 dark:bg-slate-900/75 dark:hover:border-slate-700"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {feature.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        {/* Live Release Notes & 3-Step Android Install Guide */}
        <section className="py-12 sm:py-16">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Release Notes Card */}
            <div
              id="release-notes"
              className="scroll-mt-24 rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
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
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  v{release.version}
                </span>
              </div>

              {noteLines.length > 0 ? (
                <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {noteLines.map((line, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                  Latest build v{release.version} is ready for download via AppDropper or the direct
                  GitHub mirror.
                </p>
              )}
            </div>

            {/* 3-Step Android Install Guide */}
            <div
              id="install"
              className="scroll-mt-24 rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-sm dark:border-slate-800/90 dark:bg-slate-900/75 sm:p-8"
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
                {INSTALL_STEPS.map((item) => (
                  <li key={item.step} className="flex items-start gap-3.5">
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
      </main>

      {/* Clean Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 py-8 dark:border-slate-800/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
          <p className="font-medium">LockIN • Built by Pratim for JEE Aspirants</p>

          <div className="flex items-center gap-5">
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
