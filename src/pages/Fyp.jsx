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
  getMyMatchReactions,
  getPostComments,
  getPostReactionSummary,
  getSports,
  addPostComment,
  deleteMatch,
  deletePostComment,
  joinMatch,
  setPostReaction,
  unsubscribeFromMatch,
} from '../services/matchService'
import { getSocialProfile } from '../services/socialService'
import { signOut } from '../services/authService'

function fetchFeedData() {
  return Promise.all([
    getMatches(),
    getMyMatchIds(),
    getFields(),
    getSports(),
    getSocialProfile(),
    getMyMatchReactions(),
    getPostReactionSummary(),
  ])
}

function Fyp() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [matches, setMatches] = useState([])
  const [fields, setFields] = useState([])
  const [sports, setSports] = useState([])
  const [myUsername, setMyUsername] = useState('')
  const [joinedMatchIds, setJoinedMatchIds] = useState(new Set())
  const [postReactions, setPostReactions] = useState(new Map())
  const [matchComments, setMatchComments] = useState(new Map())
  const [joiningId, setJoiningId] = useState(null)
  const [reactingId, setReactingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 2500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const loadData = useCallback(async () => {
    try {
      const [nextMatches, nextJoinedIds, nextFields, nextSports, myProfile, matchDetails, nextPostReactions] = await fetchFeedData()
      setMatches(nextMatches)
      setJoinedMatchIds(nextJoinedIds)
      setFields(nextFields)
      setSports(nextSports)
      setMyUsername(myProfile?.username ?? '')
      setPostReactions(nextPostReactions)
      setMatchComments(matchDetails.comments)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(error.message || 'Could not load matches.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchFeedData().then(([nextMatches, nextJoinedIds, nextFields, nextSports, myProfile, matchDetails, nextPostReactions]) => {
      if (!active) return
      setMatches(nextMatches)
      setJoinedMatchIds(nextJoinedIds)
      setFields(nextFields)
      setSports(nextSports)
      setMyUsername(myProfile?.username ?? '')
      setPostReactions(nextPostReactions)
      setMatchComments(matchDetails.comments)
      setErrorMessage('')
    }).catch((error) => {
      if (active) setErrorMessage(error.message || 'Could not load matches.')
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
    try {
      if (joinedMatchIds.has(String(matchId))) {
        await unsubscribeFromMatch(matchId)
        setJoinedMatchIds((previous) => {
          const next = new Set(previous)
          next.delete(String(matchId))
          return next
        })
        setMatchComments((previous) => {
          const next = new Map(previous)
          next.delete(String(matchId))
          return next
        })
        setToast({ message: 'You left the match.', tone: 'error' })
      } else {
        await joinMatch(matchId, comment)
        setJoinedMatchIds((previous) => new Set(previous).add(String(matchId)))
        setToast({ message: 'You joined the match.', tone: 'success' })
      }
      await loadData()
    } catch (error) {
      setToast({ message: error.message || 'We could not update your registration.', tone: 'error' })
    } finally {
      setJoiningId(null)
    }
  }

  async function handleSetReaction(matchId, reaction) {
    setReactingId(matchId)
    try {
      await setPostReaction(matchId, reaction)
      setPostReactions(await getPostReactionSummary())
      setToast({ message: 'Your reaction was updated.', tone: 'success' })
    } catch (error) {
      setToast({ message: error.message || 'We could not save your reaction.', tone: 'error' })
    } finally {
      setReactingId(null)
    }
  }

  async function handleAddComment(matchId, text) {
    return addPostComment(matchId, text)
  }

  async function handleDeleteComment(commentId) {
    await deletePostComment(commentId)
  }

  async function handleDelete(matchId) {
    if (!window.confirm('Delete this match? It will be removed from the feed and its registrations will be cancelled.')) {
      return
    }

    setDeletingId(matchId)
    try {
      await deleteMatch(matchId)
      setToast({ message: 'Match deleted.', tone: 'success' })
      await loadData()
    } catch (error) {
      setToast({ message: error.message || 'We could not delete this match.', tone: 'error' })
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSignOut() {
    setErrorMessage('')
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setToast({ message: error.message || 'Could not sign out.', tone: 'error' })
    }
  }

  async function handleCreated() {
    await loadData()
    setToast({ message: 'Match published.', tone: 'success' })
  }

  return (
    <main className="min-h-screen w-full bg-(--bg) text-(--text)">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl justify-center gap-8 px-4 sm:px-6 lg:gap-10 lg:px-8">
        <DesktopNav onCreate={() => setIsCreateOpen(true)} onSignOut={handleSignOut} user={user} />
        <section aria-label="Available matches" className="flex w-full min-w-0 max-w-2xl flex-col gap-5 pb-28 lg:pb-10">
          <FypHeader onCreate={() => setIsCreateOpen(true)} />
          {errorMessage && (
            <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>
          )}
          {toast && (
            <div
              className={`toast-enter fixed left-1/2 top-1/2 z-[60] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl px-5 py-3 text-center text-sm font-semibold text-white ${
                toast.tone === 'success' ? 'bg-green-600' : 'bg-red-600'
              }`}
              role={toast.tone === 'success' ? 'status' : 'alert'}
            >
              {toast.message}
            </div>
          )}
          {isLoading ? (
            <p className="py-12 text-center text-sm text-(--text)/60">Loading matches…</p>
          ) : matches.length ? (
            <div className="flex flex-col gap-6">
              {matches.map((match) => (
                <FeedPost
                  hasJoined={joinedMatchIds.has(String(match.id))}
                  isJoining={joiningId === match.id}
                  isDeleting={deletingId === match.id}
                  isOwnPost={match.authorUsername === myUsername}
                  isReacting={reactingId === match.id}
                  key={match.id}
                  myReaction={postReactions.get(String(match.id))?.selected}
                  reactionCounts={postReactions.get(String(match.id))?.counts}
                  myComment={matchComments.get(String(match.id))}
                  onDelete={handleDelete}
                  onAddComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                  onLoadComments={getPostComments}
                  onInteractionError={(message) => setToast({ message, tone: 'error' })}
                  onInteractionSuccess={(message) => setToast({ message, tone: 'success' })}
                  onJoin={handleJoin}
                  onSetReaction={handleSetReaction}
                  post={match}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-(--glass-border) px-6 py-12 text-center">
              <h1 className="text-xl font-semibold">No upcoming matches</h1>
              <p className="mt-2 text-sm text-(--text)/65">
                Publish the first match and find the players you need.
              </p>
              <button
                className="mt-5 cursor-pointer rounded-xl bg-(--text) px-5 py-3 text-sm font-semibold text-(--bg) transition hover:bg-(--text)/80"
                onClick={() => setIsCreateOpen(true)}
                type="button"
              >
                Create a match
              </button>
            </div>
          )}
        </section>
        <div className="hidden w-44 shrink-0 xl:block" aria-hidden="true" />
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
