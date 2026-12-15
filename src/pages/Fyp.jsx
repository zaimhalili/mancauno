import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNavigation from '../components/fyp/BottomNavigation'
import CreateMatchDialog from '../components/fyp/CreateMatchDialog'
import DesktopNav from '../components/fyp/DesktopNav'
import FeedPost from '../components/fyp/FeedPost'
import FypHeader from '../components/fyp/FypHeader'
import { useAuth } from '../context/useAuth'
import {
  getFields,
  getMatches,
  getMyMatchIds,
  getSports,
  joinMatch,
} from '../services/matchService'
import { signOut } from '../services/authService'

function fetchFeedData() {
  return Promise.all([getMatches(), getMyMatchIds(), getFields(), getSports()])
}

function Fyp() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [matches, setMatches] = useState([])
  const [fields, setFields] = useState([])
  const [sports, setSports] = useState([])
  const [joinedMatchIds, setJoinedMatchIds] = useState(new Set())
  const [joiningId, setJoiningId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    try {
      const [nextMatches, nextJoinedIds, nextFields, nextSports] = await fetchFeedData()
      setMatches(nextMatches)
      setJoinedMatchIds(nextJoinedIds)
      setFields(nextFields)
      setSports(nextSports)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(error.message || 'Impossibile caricare le partite.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchFeedData().then(([nextMatches, nextJoinedIds, nextFields, nextSports]) => {
      if (!active) return
      setMatches(nextMatches)
      setJoinedMatchIds(nextJoinedIds)
      setFields(nextFields)
      setSports(nextSports)
      setErrorMessage('')
    }).catch((error) => {
      if (active) setErrorMessage(error.message || 'Impossibile caricare le partite.')
    }).finally(() => {
      if (active) setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  async function reloadFields(selectedId) {
    const nextFields = await getFields()
    setFields(nextFields)
    return selectedId
  }

  async function handleJoin(matchId, comment) {
    setJoiningId(matchId)
    setErrorMessage('')
    setNotice('')
    try {
      await joinMatch(matchId, comment)
      setJoinedMatchIds((previous) => new Set(previous).add(String(matchId)))
      setNotice('Ti sei iscritto alla partita.')
      await loadData()
    } catch (error) {
      setErrorMessage(error.message || 'Non è stato possibile completare l’iscrizione.')
    } finally {
      setJoiningId(null)
    }
  }

  async function handleSignOut() {
    setErrorMessage('')
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setErrorMessage(error.message || 'Non è stato possibile uscire.')
    }
  }

  async function handleCreated() {
    await loadData()
    setNotice('La partita è stata pubblicata.')
  }

  return (
    <main className="min-h-screen w-full bg-(--bg) text-(--text)">
      <div className="flex min-h-screen w-full justify-center gap-8 px-4 sm:px-6 lg:gap-10 lg:px-8">
        <DesktopNav onCreate={() => setIsCreateOpen(true)} onSignOut={handleSignOut} user={user} />
        <section aria-label="Partite disponibili" className="flex w-full min-w-0 max-w-lg flex-col gap-5 pb-28 lg:pb-10">
          <FypHeader onCreate={() => setIsCreateOpen(true)} onSignOut={handleSignOut} />
          {errorMessage && (
            <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>
          )}
          {notice && (
            <p className="auth-feedback auth-feedback--success" role="status">{notice}</p>
          )}
          {isLoading ? (
            <p className="py-12 text-center text-sm text-(--text)/60">Caricamento delle partite...</p>
          ) : matches.length ? (
            <div className="flex flex-col gap-6">
              {matches.map((match) => (
                <FeedPost
                  hasJoined={joinedMatchIds.has(String(match.id))}
                  isJoining={joiningId === match.id}
                  key={match.id}
                  onJoin={handleJoin}
                  post={match}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-(--glass-border) px-6 py-12 text-center">
              <h1 className="text-xl font-semibold">Nessuna partita in programma</h1>
              <p className="mt-2 text-sm text-(--text)/65">
                Pubblica la prima partita e trova i giocatori che mancano.
              </p>
              <button
                className="mt-5 rounded-xl bg-(--text) px-5 py-3 text-sm font-semibold text-(--bg)"
                onClick={() => setIsCreateOpen(true)}
                type="button"
              >
                Pubblica una partita
              </button>
            </div>
          )}
        </section>
        <div className="hidden w-64 shrink-0 xl:block" aria-hidden="true" />
      </div>
      <BottomNavigation onCreate={() => setIsCreateOpen(true)} />
      {isCreateOpen && (
        <CreateMatchDialog
          fields={fields}
          onClose={() => setIsCreateOpen(false)}
          onCreated={handleCreated}
          onReloadFields={reloadFields}
          sports={sports}
        />
      )}
    </main>
  )
}

export default Fyp
