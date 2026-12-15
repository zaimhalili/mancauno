import { useEffect, useState } from 'react'
import { Search, UsersRound } from 'lucide-react'
import PlayerCard from '../components/social/PlayerCard'
import SocialLayout from '../components/social/SocialLayout'
import { followPlayer, searchPlayers, unfollowPlayer } from '../services/socialService'

function People() {
  const [query, setQuery] = useState('')
  const [players, setPlayers] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [busyUsername, setBusyUsername] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const search = query.trim()
    if (search.length < 2) return undefined

    let active = true
    const timer = window.setTimeout(async () => {
      setIsLoading(true)
      setErrorMessage('')
      try {
        const results = await searchPlayers(search)
        if (active) setPlayers(results)
      } catch (error) {
        if (active) setErrorMessage(error.message || 'Could not search for players.')
      } finally {
        if (active) setIsLoading(false)
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query])

  async function toggleFollow(username, isFollowing) {
    setBusyUsername(username)
    setErrorMessage('')
    try {
      if (isFollowing) {
        await unfollowPlayer(username)
      } else {
        await followPlayer(username)
      }
      setPlayers((current) => current.map((player) => (
        player.username === username
          ? {
              ...player,
              is_following: !isFollowing,
              followers_count: player.followers_count + (isFollowing ? -1 : 1),
            }
          : player
      )))
    } catch (error) {
      setErrorMessage(error.message || 'Could not update your follow.')
    } finally {
      setBusyUsername('')
    }
  }

  return (
    <SocialLayout>
      <header>
        <p className="text-sm font-medium text-(--accent)">Community</p>
        <h1 className="mt-1 text-2xl font-semibold">Find players</h1>
        <p className="mt-2 text-sm text-(--text)/65">Search by name or username and follow players to keep up with them.</p>
      </header>

      <label className="flex items-center gap-3 rounded-2xl border border-(--glass-border) bg-(--text)/5 px-4 py-3 focus-within:border-(--text)/40">
        <Search aria-hidden="true" className="shrink-0 text-(--text)/50" size={20} />
        <span className="sr-only">Search players</span>
        <input
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--text)/45"
          maxLength={60}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name or username"
          type="search"
          value={query}
        />
      </label>

      {query.trim().length >= 2 && errorMessage && (
        <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>
      )}
      {isLoading ? (
        <p className="py-8 text-center text-sm text-(--text)/60">Searching players…</p>
      ) : query.trim().length < 2 ? (
        <div className="rounded-3xl border border-dashed border-(--glass-border) px-6 py-10 text-center">
          <UsersRound aria-hidden="true" className="mx-auto text-(--accent)" size={28} />
          <p className="mt-3 text-sm text-(--text)/65">Enter at least 2 characters to search.</p>
        </div>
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
        <p className="py-8 text-center text-sm text-(--text)/60">No players found. Try another name.</p>
      )}
    </SocialLayout>
  )
}

export default People
