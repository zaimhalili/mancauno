import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Pitch from '../assets/pitch.jpg'

function AuthPage({ isSignup = false }) {
  const [isLeaving, setIsLeaving] = useState(false)
  const navigate = useNavigate()
  const destination = isSignup ? '/login' : '/signup'

  function transitionToPage(event) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    event.preventDefault()
    setIsLeaving(true)
    window.setTimeout(() => navigate(destination), 180)
  }

  return (
    <main className={`auth-page ${isLeaving ? 'auth-page--leaving' : ''} flex h-svh min-h-screen min-h-svh items-center justify-center gap-6 overflow-hidden bg-(--bg) text-(--text)`}>
      <div className={`mx-auto flex w-full max-w-375 gap-10 px-10 ${isSignup ? 'flex-row-reverse' : ''}`}>
        <section className="h-svh min-h-svh max-w-1/2 flex-1 py-10">
          <img
            src={Pitch}
            alt="A football pitch"
            className="h-full min-h-full w-full flex-1 rounded-2xl object-cover"
          />
        </section>
        <section className="flex h-full min-h-svh max-w-1/2 flex-1 flex-col justify-center gap-4 py-10">
          <h1 className="pb-2 text-3xl font-bold! text-(--text)">
            {isSignup ? 'Join mancauno.' : 'Welcome back.'}
          </h1>
          <p className="text-lg text-(--text)">
            {isSignup ? 'Create your account to get started' : 'Sign in to your account to continue'}
          </p>
          <form className="flex flex-col gap-4">
            {isSignup && (
              <input
                type="text"
                placeholder="Name"
                aria-label="Name"
                autoComplete="name"
                className="rounded-lg border border-(--text)/80 bg-(--bg) p-3 font-medium text-(--text) outline-none focus:outline-2! outline-(--text)"
              />
            )}
            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              className="rounded-lg border border-(--text)/80 bg-(--bg) p-3 font-medium text-(--text) outline-none focus:outline-2! outline-(--text)"
            />
            <input
              type="password"
              placeholder="Password"
              aria-label="Password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              className="rounded-lg border border-(--text)/80 bg-(--bg) p-3 font-medium text-(--text) outline-none focus:outline-2! outline-(--text)"
            />
            <Link
              to="/fyp"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-(--text) p-3 text-center font-bold text-(--bg) transition-all duration-300 hover:bg-(--text)/80 hover:text-(--bg)/80 active:scale-99"
            >
              {isSignup ? 'Create account' : 'Log In'}
            </Link>
          </form>
          <p className="w-full pt-4 text-center text-sm font-medium text-(--text)/80">
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <Link
              to={destination}
              onClick={transitionToPage}
              className="text-(--accent) hover:underline"
            >
              {isSignup ? 'Log in' : 'Sign up'}
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default AuthPage
