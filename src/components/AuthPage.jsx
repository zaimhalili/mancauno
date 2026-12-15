import { useEffect, useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Pitch from '../assets/pitch.jpg'
import { useAuth } from '../context/useAuth'
import { sendPasswordReset, signIn, signUp, updatePassword } from '../services/authService'

function AuthPage({ isSignup = false, isResetPassword = false }) {
  const [isLeaving, setIsLeaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const navigate = useNavigate()
  const { isConfigured, loading, recoveryMode, user } = useAuth()
  const destination = isSignup ? '/login' : '/signup'

  useEffect(() => {
    if (!loading && user && !(isResetPassword && recoveryMode)) navigate('/fyp', { replace: true })
  }, [isResetPassword, loading, navigate, recoveryMode, user])

  async function submitForm(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    try {
      if (isResetPassword) {
        const confirmation = String(formData.get('password-confirmation') ?? '')
        if (password !== confirmation) {
          setErrorMessage('The passwords do not match.')
          return
        }
        await updatePassword(password)
        navigate('/fyp', { replace: true })
      } else if (isSignup) {
        const { session } = await signUp({
          email,
          password,
          profile: {
            codice_fiscale: String(formData.get('codice_fiscale')).trim().toUpperCase(),
            nome: String(formData.get('nome')).trim(),
            cognome: String(formData.get('cognome')).trim(),
            username: String(formData.get('username')).trim(),
            data_nascita: String(formData.get('data_nascita')) || null,
            instagram_username: String(formData.get('instagram_username')).trim() || null,
            numero_di_telefono: String(formData.get('numero_di_telefono')).trim() || null,
            livello_gioco: String(formData.get('livello_gioco')) || null,
          },
        })

        if (session) {
          navigate('/fyp', { replace: true })
        } else {
          setSuccessMessage('Account created. Check your email to confirm your registration, then sign in.')
        }
      } else {
        await signIn(email, password)
        navigate('/fyp', { replace: true })
      }
    } catch (error) {
      setErrorMessage(error.message || 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function requestPasswordReset() {
    const email = document.getElementById('auth-email')?.value.trim()
    if (!email) {
      setErrorMessage('Enter your email to receive a password reset link.')
      return
    }

    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)
    try {
      await sendPasswordReset(email)
      setSuccessMessage('If an account exists for this email, you will receive a password reset link.')
    } catch (error) {
      setErrorMessage(error.message || 'Could not send the link. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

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
            <h1>{isResetPassword ? 'Choose a new password.' : isSignup ? 'Create your account.' : 'Welcome back.'}</h1>
            <p>
              {isResetPassword
                ? 'Update your account password.'
                : isSignup
                ? 'Post a match and find the player your team needs.'
                : 'Find matches and join teams looking for one more player.'}
            </p>
          </header>

          {!isConfigured && (
            <p className="auth-feedback auth-feedback--error" role="alert">
              Supabase is not configured yet. Copy <code>.env.example</code> to <code>.env.local</code> and add your project URL and publishable key.
            </p>
          )}
          {isResetPassword && !recoveryMode && (
            <p className="auth-feedback auth-feedback--error" role="alert">
              Open the link in your email to reset your password.
            </p>
          )}
          {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
          {successMessage && <p className="auth-feedback auth-feedback--success" role="status">{successMessage}</p>}
          <form className="auth-form" onSubmit={submitForm}>
            {isSignup && (
              <>
                <div className="auth-profile-grid">
                  <div className="auth-field">
                    <label htmlFor="auth-name">First name</label>
                    <div className="auth-input-wrap">
                      <UserRound aria-hidden="true" />
                      <input id="auth-name" name="nome" maxLength={80} required type="text" autoComplete="given-name" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-surname">Last name</label>
                    <div className="auth-input-wrap">
                      <input id="auth-surname" name="cognome" maxLength={80} required type="text" autoComplete="family-name" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-username">Username</label>
                    <div className="auth-input-wrap">
                      <input id="auth-username" name="username" maxLength={30} pattern="[A-Za-z0-9_.]+" required type="text" autoComplete="username" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-fiscal-code">Italian tax code</label>
                    <div className="auth-input-wrap">
                      <input
                        autoCapitalize="characters"
                        id="auth-fiscal-code"
                        maxLength={16}
                        minLength={16}
                        name="codice_fiscale"
                        pattern="[A-Za-z0-9]{16}"
                        autoComplete="off"
                        required
                        spellCheck="false"
                        type="text"
                      />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-birth-date">Date of birth</label>
                    <div className="auth-input-wrap">
                      <input id="auth-birth-date" name="data_nascita" type="date" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-level">Playing level</label>
                    <div className="auth-input-wrap">
                      <select id="auth-level" name="livello_gioco" defaultValue="">
                        <option value="">Select</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-phone">Phone (optional)</label>
                    <div className="auth-input-wrap">
                      <input autoComplete="tel" id="auth-phone" name="numero_di_telefono" type="tel" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-instagram">Instagram (optional)</label>
                    <div className="auth-input-wrap">
                      <input id="auth-instagram" name="instagram_username" type="text" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {!isResetPassword && (
              <div className="auth-field">
                <label htmlFor="auth-email">Email</label>
                <div className="auth-input-wrap">
                  <Mail aria-hidden="true" />
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    required
                    placeholder="johndoe@example.com"
                    autoComplete="email"
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="auth-password">{isResetPassword ? 'New password' : 'Password'}</label>
                {!isSignup && !isResetPassword && (
                  <button className="auth-muted-link" onClick={requestPasswordReset} type="button">
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  required
                  placeholder="••••••••"
                  autoComplete={isSignup || isResetPassword ? 'new-password' : 'current-password'}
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
            {isResetPassword && (
              <div className="auth-field">
                <label htmlFor="auth-password-confirmation">Confirm password</label>
                <div className="auth-input-wrap">
                  <LockKeyhole aria-hidden="true" />
                  <input
                    autoComplete="new-password"
                    id="auth-password-confirmation"
                    minLength={8}
                    name="password-confirmation"
                    required
                    type="password"
                  />
                </div>
              </div>
            )}

            <button className="auth-submit" disabled={!isConfigured || isSubmitting || (isResetPassword && !recoveryMode)} type="submit">
              {isSubmitting ? 'Please wait…' : isResetPassword ? 'Update password' : isSignup ? 'Create account' : 'Sign in'}
              <ArrowRight aria-hidden="true" />
            </button>
          </form>

          {!isResetPassword && <div className="auth-switch">
            <p>
              {isSignup ? 'Already have an account? ' : "Don't have an account? "}
              <Link to={destination} onClick={transitionToPage}>
                {isSignup ? 'Sign in' : 'Sign up'}
              </Link>
            </p>
          </div>}
        </section>
      </div>
    </main>
  )
}

export default AuthPage
