import { useCallback, useEffect, useState } from 'react'
import { Camera, LogOut, MessageCircle } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PlayerAvatar from '../components/social/PlayerAvatar'
import SocialLayout from '../components/social/SocialLayout'
import { useAuth } from '../context/useAuth'
import { signOut } from '../services/authService'
import { uploadProfileAvatar } from '../services/avatarService'
import {
  followPlayer,
  getSocialProfile,
  unfollowPlayer,
} from '../services/socialService'
import { notify } from '../lib/notifications'

function Profile() {
  const { username: routeUsername } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profileResult, setProfileResult] = useState({
    username: null,
    profile: null,
    loading: true,
  })
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const routeKey = routeUsername ?? null
  const isCurrentRoute = profileResult.username === routeKey
  const profile = isCurrentRoute ? profileResult.profile : null
  const isLoading = !isCurrentRoute || profileResult.loading

  const loadProfile = useCallback(async (isActive = () => true) => {
    try {
      const nextProfile = await getSocialProfile(routeUsername ?? null)
      if (!isActive()) return
      setProfileResult({ username: routeUsername ?? null, profile: nextProfile, loading: false })
    } catch (error) {
      if (isActive()) {
        notify(error.message || 'Could not load this profile.')
        setProfileResult({ username: routeUsername ?? null, profile: null, loading: false })
      }
    }
  }, [routeUsername])

  useEffect(() => {
    let active = true
    getSocialProfile(routeUsername ?? null).then((nextProfile) => {
      if (active) {
        setProfileResult({
          username: routeUsername ?? null,
          profile: nextProfile,
          loading: false,
        })
      }
    }).catch((error) => {
      if (active) {
        notify(error.message || 'Could not load this profile.')
        setProfileResult({ username: routeUsername ?? null, profile: null, loading: false })
      }
    })
    return () => {
      active = false
    }
  }, [routeUsername])

  async function toggleFollow() {
    if (!profile || profile.is_self || isUpdatingFollow) return
    setIsUpdatingFollow(true)
    try {
      if (profile.is_following) {
        await unfollowPlayer(profile.username)
      } else {
        await followPlayer(profile.username)
      }
      await loadProfile()
      notify(profile.is_following ? 'You unfollowed this player.' : 'You are now following this player.', 'success')
    } catch (error) {
      notify(error.message || 'Could not update your follow.')
    } finally {
      setIsUpdatingFollow(false)
    }
  }

  async function handleAvatarUpload(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setIsUploadingAvatar(true)
    try {
      await uploadProfileAvatar(user.id, file)
      await loadProfile()
      notify('Profile photo updated.', 'success')
    } catch (error) {
      notify(error.message || 'We could not update your profile photo.')
    } finally {
      input.value = ''
      setIsUploadingAvatar(false)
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
              <PlayerAvatar
                className="size-20 text-3xl"
                player={profile}
              />
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold">{fullName}</h2>
                <p className="truncate text-sm text-(--text)/60">@{profile.username}</p>
                {playingLevel && (
                  <p className="mt-1 text-sm text-(--text)/70">{playingLevel} player</p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!profile.is_self && (
                <>
                  <Link
                    className="inline-flex items-center gap-2 rounded-full border border-(--glass-border) px-4 py-2.5 text-sm font-semibold transition hover:bg-(--text)/5"
                    to={`/chat/${encodeURIComponent(profile.username)}`}
                  >
                    <MessageCircle aria-hidden="true" size={17} />
                    Message
                  </Link>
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
                </>
              )}
              {profile.is_self && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-(--glass-border) px-4 py-2.5 text-sm font-semibold transition hover:bg-(--text)/5">
                  <Camera aria-hidden="true" size={17} />
                  {isUploadingAvatar ? 'Uploading…' : 'Change photo'}
                  <input
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={isUploadingAvatar}
                    onChange={handleAvatarUpload}
                    type="file"
                  />
                </label>
              )}
            </div>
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
        <>
          <p className="text-center text-xs text-(--text)/50">Signed in as {user.email}</p>
          <button
            className="mx-auto inline-flex items-center gap-2 rounded-xl border border-(--glass-border) px-4 py-2.5 text-sm font-semibold text-(--text)/75 transition hover:bg-(--text)/5 hover:text-(--text) lg:hidden"
            onClick={handleSignOut}
            type="button"
          >
            <LogOut aria-hidden="true" size={17} />
            Sign out
          </button>
        </>
      )}
      <Link className="text-center text-sm font-semibold text-(--accent)" to="/people">Find more players</Link>
    </SocialLayout>
  )
}

export default Profile
