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
import { notify } from '../lib/notifications'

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
    } catch (error) {
      notify(error.message || 'Could not load matches.')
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
    }).catch((error) => {
      if (active) notify(error.message || 'Could not load matches.')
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
        notify('You left the match.', 'success')
      } else {
        await joinMatch(matchId, comment)
        setJoinedMatchIds((previous) => new Set(previous).add(String(matchId)))
        notify('You joined the match.', 'success')
      }
      await loadData()
    } catch (error) {
      notify(error.message || 'We could not update your registration.')
    } finally {
      setJoiningId(null)
    }
  }

  async function handleSetReaction(matchId, reaction) {
    setReactingId(matchId)
    try {
      await setPostReaction(matchId, reaction)
      notify('Your reaction was updated.', 'success')
      try {
        const [nextPostReactions, nextComments] = await Promise.all([
          getPostReactionSummary(),
          getPostComments(matchId),
        ])
        setPostReactions(nextPostReactions)
        return nextComments
      } catch (error) {
        notify(error.message || 'Your reaction was saved, but the post could not refresh.')
        return null
      }
    } catch (error) {
      notify(error.message || 'We could not save your reaction.')
      return null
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
      notify('Match deleted.', 'success')
      await loadData()
    } catch (error) {
      notify(error.message || 'We could not delete this match.')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      notify(error.message || 'Could not sign out.')
    }
  }

  async function handleCreated() {
    await loadData()
    notify('Match published.', 'success')
  }

  return (
    <main className="min-h-screen w-full bg-(--bg) text-(--text)">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl justify-center gap-8 px-4 sm:px-6 lg:gap-10 lg:px-8">
        <DesktopNav onCreate={() => setIsCreateOpen(true)} onSignOut={handleSignOut} user={user} />
        <section aria-label="Available matches" className="flex w-full min-w-0 max-w-2xl flex-col gap-5 pb-28 lg:pb-10">
          <FypHeader onCreate={() => setIsCreateOpen(true)} />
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
                  onInteractionError={(message) => notify(message)}
                  onInteractionSuccess={(message) => notify(message, 'success')}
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
