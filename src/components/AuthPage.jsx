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
  const [signupDetails, setSignupDetails] = useState({
    nome: '',
    cognome: '',
    data_nascita: '',
    sesso: '',
    paese_nascita: 'IT',
    comune_nascita: '',
    provincia_nascita: '',
  })
  const [codiceFiscaleCountries, setCodiceFiscaleCountries] = useState([])
  const [countryLoadError, setCountryLoadError] = useState('')
  const [codiceFiscaleResult, setCodiceFiscaleResult] = useState(null)
  const navigate = useNavigate()
  const { isConfigured, loading, recoveryMode, user } = useAuth()
  const destination = isSignup ? '/login' : '/signup'
  const fiscalDetailsKey = JSON.stringify(signupDetails)
  const hasFiscalDetails = Boolean(
    signupDetails.nome.trim() &&
    signupDetails.cognome.trim() &&
    signupDetails.data_nascita &&
    signupDetails.sesso &&
    signupDetails.paese_nascita &&
    (signupDetails.paese_nascita !== 'IT' || signupDetails.comune_nascita.trim()),
  )
  const currentFiscalResult = codiceFiscaleResult?.key === fiscalDetailsKey
    ? codiceFiscaleResult
    : null
  const codiceFiscale = currentFiscalResult?.code ?? ''
  const codiceFiscaleError = currentFiscalResult?.error ?? ''
  const isCalculatingCodiceFiscale = hasFiscalDetails && !currentFiscalResult

  useEffect(() => {
    let active = true
    import('../services/codiceFiscaleService').then(({ getCodiceFiscaleCountries }) => (
      getCodiceFiscaleCountries()
    )).then((countries) => {
      if (active) setCodiceFiscaleCountries(countries)
    }).catch((error) => {
      console.error('Could not load birthplace countries:', error)
      if (active) setCountryLoadError('We could not load birthplace countries. Refresh the page and try again.')
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!hasFiscalDetails) return undefined

    let active = true

    import('../services/codiceFiscaleService').then(({ generateCodiceFiscale }) => (
      generateCodiceFiscale({
        nome: signupDetails.nome,
        cognome: signupDetails.cognome,
        dataNascita: signupDetails.data_nascita,
        sesso: signupDetails.sesso,
        paeseNascita: signupDetails.paese_nascita,
        comuneNascita: signupDetails.comune_nascita,
        provinciaNascita: signupDetails.provincia_nascita,
      })
    )).then((nextCode) => {
      if (active) setCodiceFiscaleResult({ key: fiscalDetailsKey, code: nextCode, error: '' })
    }).catch((error) => {
      if (active) {
        setCodiceFiscaleResult({
          key: fiscalDetailsKey,
          code: '',
          error: error.message || 'Could not calculate the codice fiscale.',
        })
      }
    })

    return () => {
      active = false
    }
  }, [fiscalDetailsKey, hasFiscalDetails, signupDetails])

  function updateSignupDetail(event) {
    const { name, value } = event.target
    setSignupDetails((current) => ({
      ...current,
      [name]: value,
      ...(name === 'paese_nascita' && value !== 'IT'
        ? { comune_nascita: '', provincia_nascita: '' }
        : {}),
    }))
  }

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
        const profile = {
          nome: String(formData.get('nome')).trim(),
          cognome: String(formData.get('cognome')).trim(),
          data_nascita: String(formData.get('data_nascita')),
          sesso: String(formData.get('sesso')),
          paese_nascita: String(formData.get('paese_nascita')),
          comune_nascita: String(formData.get('comune_nascita')).trim(),
          provincia_nascita: String(formData.get('provincia_nascita')).trim().toUpperCase(),
        }
        const { generateCodiceFiscale } = await import('../services/codiceFiscaleService')
        profile.codice_fiscale = await generateCodiceFiscale({
          nome: profile.nome,
          cognome: profile.cognome,
          dataNascita: profile.data_nascita,
          sesso: profile.sesso,
          paeseNascita: profile.paese_nascita,
          comuneNascita: profile.comune_nascita,
          provinciaNascita: profile.provincia_nascita,
        })

        const { session } = await signUp({
          email,
          password,
          profile: {
            ...profile,
            username: String(formData.get('username')).trim(),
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
                      <input id="auth-name" name="nome" maxLength={80} onChange={updateSignupDetail} required type="text" autoComplete="given-name" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-surname">Last name</label>
                    <div className="auth-input-wrap">
                      <input id="auth-surname" name="cognome" maxLength={80} onChange={updateSignupDetail} required type="text" autoComplete="family-name" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-username">Username</label>
                    <div className="auth-input-wrap">
                      <input id="auth-username" name="username" maxLength={30} pattern="[A-Za-z0-9_.]+" required type="text" autoComplete="username" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-fiscal-code">Italian tax code (calculated)</label>
                    <div className="auth-input-wrap">
                      <input
                        aria-describedby="auth-fiscal-code-help"
                        id="auth-fiscal-code"
                        maxLength={16}
                        minLength={16}
                        name="codice_fiscale"
                        placeholder="Calculated from your details"
                        readOnly
                        spellCheck="false"
                        type="text"
                        value={codiceFiscale}
                      />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-birth-date">Date of birth</label>
                    <div className="auth-input-wrap">
                      <input id="auth-birth-date" name="data_nascita" onChange={updateSignupDetail} required type="date" />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-sex">Sex for tax code</label>
                    <div className="auth-input-wrap">
                      <select id="auth-sex" name="sesso" onChange={updateSignupDetail} required value={signupDetails.sesso}>
                        <option value="">Select</option>
                        <option value="F">Female</option>
                        <option value="M">Male</option>
                      </select>
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-birth-country">Country of birth</label>
                    <div className="auth-input-wrap">
                      <select id="auth-birth-country" name="paese_nascita" onChange={updateSignupDetail} required value={signupDetails.paese_nascita}>
                        <option value="IT">Italy</option>
                        {codiceFiscaleCountries.map((country) => (
                          <option key={country.code} value={country.code}>{country.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {signupDetails.paese_nascita === 'IT' ? (
                    <>
                      <div className="auth-field">
                        <label htmlFor="auth-birthplace">Birthplace (Italian municipality)</label>
                        <div className="auth-input-wrap">
                          <input
                            autoComplete="address-level2"
                            id="auth-birthplace"
                            maxLength={100}
                            name="comune_nascita"
                            onChange={updateSignupDetail}
                            required
                            type="text"
                            value={signupDetails.comune_nascita}
                          />
                        </div>
                      </div>
                      <div className="auth-field">
                        <label htmlFor="auth-birth-province">Province code (optional)</label>
                        <div className="auth-input-wrap">
                          <input
                            autoCapitalize="characters"
                            autoComplete="off"
                            id="auth-birth-province"
                            maxLength={2}
                            name="provincia_nascita"
                            onChange={updateSignupDetail}
                            pattern="[A-Za-z]{2}"
                            type="text"
                            value={signupDetails.provincia_nascita}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-(--text)/60 sm:col-span-2">
                      The foreign country code is used as the birthplace for the tax code.
                    </p>
                  )}
                  {countryLoadError && (
                    <p className="auth-feedback auth-feedback--error sm:col-span-2" role="alert">{countryLoadError}</p>
                  )}
                  <p className="text-xs leading-relaxed text-(--text)/60 sm:col-span-2" id="auth-fiscal-code-help">
                    Your code is calculated in your browser from these details. Check it against your official documents; the tax authority may assign corrections.
                  </p>
                  {isCalculatingCodiceFiscale && (
                    <p className="text-sm text-(--text)/60 sm:col-span-2" role="status">Calculating tax code…</p>
                  )}
                  {codiceFiscaleError && (
                    <p className="auth-feedback auth-feedback--error sm:col-span-2" role="alert">{codiceFiscaleError}</p>
                  )}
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

            <button
              className="auth-submit"
              disabled={!isConfigured || isSubmitting || (isResetPassword && !recoveryMode) || (isSignup && (isCalculatingCodiceFiscale || !codiceFiscale))}
              type="submit"
            >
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
