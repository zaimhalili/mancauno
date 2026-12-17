import { useEffect } from 'react'
import { ArrowRight, Moon, Sun, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import SocialLayout from '../components/social/SocialLayout'
import { useTheme } from '../context/useTheme'
import { notify } from '../lib/notifications'

function Settings() {
  const { theme, setTheme, persistenceError } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    if (persistenceError) notify(persistenceError)
  }, [persistenceError])

  return (
    <SocialLayout>
      <header>
        <p className="text-sm font-medium text-(--accent)">Preferences</p>
        <h1 className="mt-1 text-2xl font-semibold">Settings</h1>
      </header>

      <section aria-labelledby="theme-heading" className="rounded-2xl border border-(--glass-border) p-5">
        <div className="flex items-start gap-4">
          {isDark
            ? <Moon aria-hidden="true" className="mt-1 shrink-0 text-(--accent)" size={22} />
            : <Sun aria-hidden="true" className="mt-1 shrink-0 text-(--accent)" size={22} />}
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold" id="theme-heading">Appearance</h2>
            <p className="mt-1 text-sm text-(--text)/65">
              Choose the color theme used across Mancauno.
            </p>
            <button
              aria-pressed={isDark}
              className="mt-4 rounded-xl bg-(--text) px-4 py-2.5 text-sm font-semibold text-(--bg) transition hover:opacity-80"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              type="button"
            >
              Switch to {isDark ? 'light' : 'dark'} mode
            </button>
            <p className="mt-3 text-xs text-(--text)/55" role="status">
              Current theme: {isDark ? 'Dark' : 'Light'}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="profile-settings-heading" className="rounded-2xl border border-(--glass-border) p-5">
        <Link className="flex items-center gap-4" to="/profile">
          <UserRound aria-hidden="true" className="shrink-0 text-(--accent)" size={22} />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-semibold" id="profile-settings-heading">Profile and account</span>
            <span className="mt-1 block text-sm text-(--text)/65">
              Update your profile photo and manage your followers and following.
            </span>
          </span>
          <ArrowRight aria-hidden="true" className="shrink-0 text-(--text)/55" size={19} />
        </Link>
      </section>
    </SocialLayout>
  )
}

export default Settings
