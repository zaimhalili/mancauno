import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Pitch from '../assets/pitch.jpg'

function AuthPage({ isSignup = false }) {
  const [isLeaving, setIsLeaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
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
    <main className={`auth-page ${isLeaving ? 'auth-page--leaving' : ''}`}>
      <div className={`auth-layout ${isSignup ? 'auth-layout--signup' : ''}`}>
        <section className="auth-image-panel" aria-label="Football pitch">
          <img src={Pitch} alt="A football pitch" className="auth-image" />
        </section>
        <section className="auth-card">
          <header className="auth-header">
            <h1>{isSignup ? 'Create your account.' : 'Welcome back.'}</h1>
            <p>
              {isSignup
                ? 'Post a match and find the player your team needs.'
                : 'Find matches and join teams looking for one more player.'}
            </p>
          </header>

          <form className="auth-form">
            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-name">Name</label>
                <div className="auth-input-wrap">
                  <UserRound aria-hidden="true" />
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="John"
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email</label>
              <div className="auth-input-wrap">
                <Mail aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  placeholder="johndoe@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="auth-password">Password</label>
                {!isSignup && (
                  <a href="#forgot-password" className="auth-muted-link">
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>
            </div>

            {isSignup && (
              <label className="auth-terms">
                <input type="checkbox" defaultChecked />
                <span>
                  Accetto i <a href="#terms-of-service">Termini di servizio</a> e la{' '}
                  <a href="#privacy-policy">Privacy Policy</a>
                </span>
              </label>
            )}

            <Link to="/fyp" className="auth-submit">
              {isSignup ? 'Signup' : 'Login'}
              <ArrowRight aria-hidden="true" />
            </Link>
          </form>

          <div className="auth-switch">
            <p>
              {isSignup ? 'Already have an account? ' : "Don't have an account? "}
              <Link to={destination} onClick={transitionToPage}>
                {isSignup ? 'Login' : 'Signup'}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default AuthPage
