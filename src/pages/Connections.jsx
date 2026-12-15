import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PlayerCard from '../components/social/PlayerCard'
import SocialLayout from '../components/social/SocialLayout'
import {
  followPlayer,
  getFollowers,
  getFollowing,
  getSocialProfile,
  unfollowPlayer,
} from '../services/socialService'

function Connections({ type }) {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [players, setPlayers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [busyUsername, setBusyUsername] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const isFollowersPage = type === 'followers'

  useEffect(() => {
    let active = true
    Promise.all([
      getSocialProfile(username),
      isFollowersPage ? getFollowers(username) : getFollowing(username),
    ]).then(([nextProfile, nextPlayers]) => {
      if (!active) return
      setProfile(nextProfile)
      setPlayers(nextPlayers)
    }).catch((error) => {
      if (active) setErrorMessage(error.message || 'Could not load this list.')
    }).finally(() => {
      if (active) setIsLoading(false)
    })
    return () => {
      active = false
    }
  }, [isFollowersPage, username])

  async function toggleFollow(targetUsername, isFollowing) {
    setBusyUsername(targetUsername)
    setErrorMessage('')
    try {
      if (isFollowing) {
        await unfollowPlayer(targetUsername)
      } else {
        await followPlayer(targetUsername)
      }
      setPlayers((current) => current.map((player) => (
        player.username === targetUsername ? { ...player, is_following: !isFollowing } : player
      )))
    } catch (error) {
      setErrorMessage(error.message || 'Could not update your follow.')
    } finally {
      setBusyUsername('')
    }
  }

  const heading = isFollowersPage ? 'Followers' : 'Following'

  return (
    <SocialLayout>
      <header>
        <Link className="text-sm font-medium text-(--accent)" to={profile ? `/profile/${encodeURIComponent(profile.username)}` : '/profile'}>
          ← Back to profile
        </Link>
        <h1 className="mt-3 text-2xl font-semibold">{heading}</h1>
        {profile && <p className="mt-1 text-sm text-(--text)/60">@{profile.username}</p>}
      </header>

      {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
      {isLoading ? (
        <p className="py-8 text-center text-sm text-(--text)/60">Loading {heading.toLowerCase()}…</p>
      ) : !profile ? (
        <p className="py-8 text-center text-sm text-(--text)/60">Profile not found.</p>
      ) : players.length ? (
        <div className="flex flex-col gap-3">
          {players.map((player) => (
            <PlayerCard
              isBusy={busyUsername === player.username}
              isFollowing={player.is_following}
              key={player.username}
              onToggleFollow={toggleFollow}
              player={player}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-(--glass-border) px-6 py-10 text-center">
          <h2 className="font-semibold">No {heading.toLowerCase()} yet</h2>
          <p className="mt-2 text-sm text-(--text)/60">
            {isFollowersPage ? 'When players follow this account, they will appear here.' : 'Players this account follows will appear here.'}
          </p>
        </div>
      )}
    </SocialLayout>
  )
}

export default Connections
