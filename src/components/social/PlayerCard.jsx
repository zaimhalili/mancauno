import { Link } from 'react-router-dom'

function PlayerCard({ player, isFollowing, isSelf = false, isBusy = false, onToggleFollow }) {
  const fullName = [player.nome, player.cognome].filter(Boolean).join(' ')

  return (
    <article className="flex items-center justify-between gap-3 rounded-2xl border border-(--glass-border) p-4">
      <Link className="flex min-w-0 items-center gap-3 text-(--text)" to={`/profile/${encodeURIComponent(player.username)}`}>
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-(--accent)/15 font-semibold text-(--accent)">
          {player.nome?.slice(0, 1).toUpperCase() || player.username?.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{fullName || player.username}</span>
          <span className="block truncate text-xs text-(--text)/60">@{player.username}</span>
          {typeof player.followers_count === 'number' && (
            <span className="block text-xs text-(--text)/55">
              {player.followers_count} {player.followers_count === 1 ? 'follower' : 'followers'}
            </span>
          )}
        </span>
      </Link>
      {!isSelf && onToggleFollow && (
        <button
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
            isFollowing
              ? 'border border-(--glass-border) hover:bg-(--text)/5'
              : 'bg-(--text) text-(--bg) hover:bg-(--text)/80'
          }`}
          disabled={isBusy}
          onClick={() => onToggleFollow(player.username, isFollowing)}
          type="button"
        >
          {isBusy ? 'Please wait…' : isFollowing ? 'Following' : 'Follow'}
        </button>
      )}
    </article>
  )
}

export default PlayerCard
