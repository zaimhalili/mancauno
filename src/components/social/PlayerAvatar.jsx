function PlayerAvatar({ player, className = 'size-11' }) {
  const initial = player.nome?.trim().slice(0, 1)
    || player.username?.trim().slice(0, 1)
    || '?'

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--accent)/15 font-semibold text-(--accent) ${className}`}>
      <span aria-hidden="true">{initial.toUpperCase()}</span>
      {player.avatar_url && (
        <img
          alt=""
          className="absolute inset-0 size-full object-cover"
          onError={(event) => event.currentTarget.remove()}
          src={player.avatar_url}
        />
      )}
    </span>
  )
}

export default PlayerAvatar
