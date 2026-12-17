import { useEffect, useState } from 'react'
import { Search, UsersRound, X } from 'lucide-react'
import PlayerCard from '../components/social/PlayerCard'
import SocialLayout from '../components/social/SocialLayout'
import { followPlayer, searchPlayers, unfollowPlayer } from '../services/socialService'

function People() {
  const [query, setQuery] = useState('')
  const [searchResult, setSearchResult] = useState({
    query: '',
    players: [],
    loading: false,
    error: '',
  })
  const [busyUsername, setBusyUsername] = useState('')
  const searchQuery = query.trim().replace(/^@/, '').replace(/\s+/g, ' ')
  const players = searchResult.query === searchQuery ? searchResult.players : []
  const isLoading = searchQuery.length >= 2
    && (searchResult.query !== searchQuery || searchResult.loading)
  const errorMessage = searchResult.query === searchQuery ? searchResult.error : ''

  useEffect(() => {
    if (searchQuery.length < 2) return undefined

    let active = true
    const timer = window.setTimeout(async () => {
      setSearchResult({ query: searchQuery, players: [], loading: true, error: '' })
      try {
        const results = await searchPlayers(searchQuery)
        if (active) {
          setSearchResult({ query: searchQuery, players: results, loading: false, error: '' })
        }
      } catch (error) {
        if (active) {
          setSearchResult({
            query: searchQuery,
            players: [],
            loading: false,
            error: error.message || 'Could not search for players.',
          })
        }
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [searchQuery])

  async function toggleFollow(username, isFollowing) {
    setBusyUsername(username)
    try {
      if (isFollowing) {
        await unfollowPlayer(username)
      } else {
        await followPlayer(username)
      }
      setSearchResult((current) => ({
        ...current,
        players: current.players.map((player) => (
        player.username === username
          ? {
              ...player,
              is_following: !isFollowing,
              followers_count: player.followers_count + (isFollowing ? -1 : 1),
            }
          : player
        )),
      }))
    } catch (error) {
      setSearchResult((current) => ({
        ...current,
        error: error.message || 'Could not update your follow.',
      }))
    } finally {
      setBusyUsername('')
    }
  }

  return (
    <SocialLayout>
      <header>
        <p className="text-sm font-medium text-(--accent)">Community</p>
        <h1 className="mt-1 text-2xl font-semibold">Find players</h1>
        <p className="mt-2 text-sm text-(--text)/65">
          Search first name, surname, full name, or username. Use @ to search by username.
        </p>
      </header>

      <label className="flex items-center gap-3 rounded-2xl border border-(--glass-border) bg-(--text)/5 px-4 py-3 focus-within:border-(--text)/40">
        <Search aria-hidden="true" className="shrink-0 text-(--text)/50" size={20} />
        <span className="sr-only">Search players</span>
        <input
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--text)/45"
          maxLength={60}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, surname, or @username"
          type="search"
          value={query}
        />
        {query && (
          <button
            aria-label="Clear search"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-(--text)/55 transition hover:bg-(--text)/10 hover:text-(--text)"
            onClick={() => setQuery('')}
            type="button"
          >
            <X aria-hidden="true" size={17} />
          </button>
        )}
      </label>

      {searchQuery.length >= 2 && errorMessage && (
        <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>
      )}
      {isLoading ? (
        <p className="py-8 text-center text-sm text-(--text)/60">Searching players…</p>
      ) : searchQuery.length < 2 ? (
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
