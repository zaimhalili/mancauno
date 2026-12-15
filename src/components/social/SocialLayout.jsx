import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BottomNavigation from '../fyp/BottomNavigation'
import DesktopNav from '../fyp/DesktopNav'
import { useAuth } from '../../context/useAuth'
import { signOut } from '../../services/authService'

function SocialLayout({ children }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSignOut() {
    setErrorMessage('')
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setErrorMessage(error.message || 'Could not sign out.')
    }
  }

  return (
    <main className="min-h-screen w-full bg-(--bg) text-(--text)">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl justify-center gap-8 px-4 sm:px-6 lg:gap-10 lg:px-8">
        <DesktopNav onSignOut={handleSignOut} user={user} />
        <section className="flex w-full min-w-0 max-w-2xl flex-col gap-5 pb-28 lg:pb-10">
          <header className="flex items-center justify-between gap-4 py-5 sm:py-7">
            <Link className="text-[1.65rem] font-semibold tracking-[-0.07em] text-(--text)" to="/fyp">
              mancauno<span className="text-(--accent)">.</span>
            </Link>
            <span className="hidden max-w-56 truncate text-sm text-(--text)/60 sm:block">{user?.email}</span>
          </header>
          {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
          {children}
        </section>
        <div aria-hidden="true" className="hidden w-44 shrink-0 xl:block" />
      </div>
      <BottomNavigation onSignOut={handleSignOut} />
    </main>
  )
}

export default SocialLayout
