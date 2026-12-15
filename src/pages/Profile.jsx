import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SocialLayout from '../components/social/SocialLayout'
import { useAuth } from '../context/useAuth'
import {
  followPlayer,
  getSocialProfile,
  unfollowPlayer,
} from '../services/socialService'

function Profile() {
  const { username: routeUsername } = useParams()
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false)

  const loadProfile = useCallback(async () => {
    try {
      const nextProfile = await getSocialProfile(routeUsername ?? null)
      setProfile(nextProfile)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(error.message || 'Could not load this profile.')
    } finally {
      setIsLoading(false)
    }
  }, [routeUsername])

  useEffect(() => {
    let active = true
    getSocialProfile(routeUsername ?? null).then((nextProfile) => {
      if (active) {
        setProfile(nextProfile)
        setErrorMessage('')
      }
    }).catch((error) => {
      if (active) setErrorMessage(error.message || 'Could not load this profile.')
    }).finally(() => {
      if (active) setIsLoading(false)
    })
    return () => {
      active = false
    }
  }, [routeUsername])

  async function toggleFollow() {
    if (!profile || profile.is_self || isUpdatingFollow) return
    setIsUpdatingFollow(true)
    setErrorMessage('')
    try {
      if (profile.is_following) {
        await unfollowPlayer(profile.username)
      } else {
        await followPlayer(profile.username)
      }
      await loadProfile()
    } catch (error) {
      setErrorMessage(error.message || 'Could not update your follow.')
    } finally {
      setIsUpdatingFollow(false)
    }
  }

  const fullName = profile ? `${profile.nome} ${profile.cognome}` : ''
  const playingLevel = profile?.livello_gioco
    ? ({
        beginner: 'Beginner',
        principiante: 'Beginner',
        intermediate: 'Intermediate',
        intermedio: 'Intermediate',
        advanced: 'Advanced',
        avanzato: 'Advanced',
      })[profile.livello_gioco.toLowerCase()] ?? profile.livello_gioco
    : null

  return (
    <SocialLayout>
      <header>
        <p className="text-sm font-medium text-(--accent)">Player profile</p>
        <h1 className="mt-1 text-2xl font-semibold">Profile</h1>
      </header>

      {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
      {isLoading ? (
        <p className="py-10 text-center text-sm text-(--text)/60">Loading profile…</p>
      ) : !profile ? (
        <div className="rounded-3xl border border-(--glass-border) p-7 text-center">
          <h2 className="text-lg font-semibold">Profile not found</h2>
          <p className="mt-2 text-sm text-(--text)/60">This player may no longer be available.</p>
          <Link className="mt-4 inline-block text-sm font-semibold text-(--accent)" to="/people">Find players</Link>
        </div>
      ) : (
        <section className="rounded-3xl border border-(--glass-border) p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-4">
              <span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-full bg-(--accent)/15 text-3xl font-semibold text-(--accent)">
                {profile.nome.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold">{fullName}</h2>
                <p className="truncate text-sm text-(--text)/60">@{profile.username}</p>
                {playingLevel && (
                  <p className="mt-1 text-sm text-(--text)/70">{playingLevel} player</p>
                )}
              </div>
            </div>
            {!profile.is_self && (
              <button
                className={`rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-50 ${
                  profile.is_following
                    ? 'border border-(--glass-border) hover:bg-(--text)/5'
                    : 'bg-(--text) text-(--bg) hover:bg-(--text)/80'
                }`}
                disabled={isUpdatingFollow}
                onClick={toggleFollow}
                type="button"
              >
                {isUpdatingFollow ? 'Please wait…' : profile.is_following ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-(--glass-border) pt-5">
            <Link
              className="rounded-2xl p-3 text-center transition hover:bg-(--text)/5"
              to={`/profile/${encodeURIComponent(profile.username)}/followers`}
            >
              <span className="block text-xl font-semibold">{profile.followers_count}</span>
              <span className="text-sm text-(--text)/60">Followers</span>
            </Link>
            <Link
              className="rounded-2xl p-3 text-center transition hover:bg-(--text)/5"
              to={`/profile/${encodeURIComponent(profile.username)}/following`}
            >
              <span className="block text-xl font-semibold">{profile.following_count}</span>
              <span className="text-sm text-(--text)/60">Following</span>
            </Link>
          </div>
        </section>
      )}

      {profile?.is_self && user?.email && (
        <p className="text-center text-xs text-(--text)/50">Signed in as {user.email}</p>
      )}
      <Link className="text-center text-sm font-semibold text-(--accent)" to="/people">Find more players</Link>
    </SocialLayout>
  )
}

export default Profile
