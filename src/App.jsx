import { useEffect, useState } from 'react'
import {
  ChevronDown,
  Download,
  ExternalLink,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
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

function LockInLogo() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-16 w-16 shrink-0 drop-shadow-md"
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
      {/* Deep slate "L" */}
      <path d="M29 33h13v43h25v13H29V33z" fill="#1E293B" />
      {/* Ascending blue-to-emerald bars */}
      <rect x="72" y="65" width="9" height="24" rx="4.5" fill="#3B82F6" />
      <rect x="84" y="53" width="9" height="36" rx="4.5" fill="#14B8A6" />
      <rect x="96" y="40" width="9" height="49" rx="4.5" fill="#10B981" />
      {/* Gold crown */}
      <path
        d="M75 34l6-9.5 7 5.5 7-5.5L101 34H75z"
        fill="#F59E0B"
      />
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
  const [notesOpen, setNotesOpen] = useState(false)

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
        // Silently retain fallback values when offline or aborted
      }
    }

    fetchRelease()
    return () => controller.abort()
  }, [])

  const noteLines = formatNotes(release.notes)

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-blue-500/15 blur-3xl dark:bg-emerald-500/15"
      />

      <section className="relative w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/90 p-7 shadow-xl shadow-slate-900/5 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/90 dark:bg-slate-900/85 dark:shadow-black/50 sm:p-8">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={() => setDark((prev) => !prev)}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-600 transition hover:bg-slate-200/80 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <LockInLogo />

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              LockIN
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              v{release.version} • Android APK
            </span>
          </div>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Offline-first JEE focus &amp; preparation tracker.
          </p>
        </div>

        {/* Download actions */}
        <div className="mt-7 flex flex-col items-center gap-3">
          <a
            href={release.apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <Download className="h-4 w-4" />
            Download APK (v{release.version})
          </a>

          <a
            href={release.backupApkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Direct Mirror APK
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Collapsible release notes */}
        {noteLines.length > 0 && (
          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/50">
            <button
              type="button"
              onClick={() => setNotesOpen((prev) => !prev)}
              aria-expanded={notesOpen}
              className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-slate-700 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Release Notes (v{release.version})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  notesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {notesOpen && (
              <ul className="space-y-1.5 border-t border-slate-200/80 px-4 py-3 text-left text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                {noteLines.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Install hint */}
        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
          Enable &apos;Install unknown apps&apos; on Android if prompted.
        </p>

        {/* Minimal footer */}
        <footer className="mt-6 border-t border-slate-200/70 pt-4 text-center text-xs text-slate-400 dark:border-slate-800/80 dark:text-slate-500">
          LockIN • Built by Pratim
        </footer>
      </section>
    </main>
  )
}
