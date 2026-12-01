import { useEffect, useRef, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Euro,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  UsersRound,
  XCircle,
} from 'lucide-react'

function formatDate(date) {
  return new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${date.slice(0, 10)}T12:00:00`))
}

function FeedPost({ post }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [isCommenting, setIsCommenting] = useState(false)
  const [comment, setComment] = useState('')
  const [submittedComments, setSubmittedComments] = useState([])
  const [hasApplied, setHasApplied] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const commentInputRef = useRef(null)

  useEffect(() => {
    if (isCommenting) commentInputRef.current?.focus()
  }, [isCommenting])

  async function sharePost() {
    const url = `${window.location.origin}/fyp#${post.id}`
    setShareMessage('')

    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.description, url })
        setShareMessage('Post condiviso')
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setShareMessage('Link copiato negli appunti')
    } catch {
      setShareMessage(`Copia questo link: ${url}`)
    }
  }

  function submitComment(event) {
    event.preventDefault()
    const text = comment.trim()
    if (!text) return
    setSubmittedComments((comments) => [...comments, text])
    setComment('')
  }

  return (
    <article className="overflow-hidden rounded-[1.6rem]" id={post.id}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem]">
        <img
          alt={post.imageAlt}
          className="absolute inset-0 size-full object-cover"
          decoding="async"
          loading="lazy"
          src={post.image}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent to-black/35"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-3">
          <span className="rounded-full bg-black/55 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
            {post.sport}
          </span>
          <div className="flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3 py-2 text-white backdrop-blur-md">
            <img
              alt=""
              className="size-8 shrink-0 rounded-full object-cover"
              src={post.avatar}
            />
            <div className="min-w-0">
              <p className="max-w-36 truncate text-xs font-medium">{post.author}</p>
              <p className="text-[11px] text-white/75">
                Pubblicato il {formatDate(post.createdAt)}
              </p>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 text-white">
          <button
            aria-label={isLiked ? 'Rimuovi reazione' : 'Reagisci al post'}
            aria-pressed={isLiked}
            className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-black/45 px-3 backdrop-blur-sm transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            onClick={() => setIsLiked((liked) => !liked)}
            type="button"
          >
            <Heart aria-hidden="true" fill={isLiked ? 'currentColor' : 'none'} size={21} />
            <span className="text-sm">{post.reactions + (isLiked ? 1 : 0)}</span>
          </button>
          <button
            aria-label="Commenta il post"
            aria-expanded={isCommenting}
            className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-black/45 px-3 backdrop-blur-sm transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            onClick={() => {
              setIsCommenting((commenting) => !commenting)
              setIsExpanded(true)
            }}
            type="button"
          >
            <MessageCircle aria-hidden="true" size={21} />
            <span className="text-sm">{post.commentsCount + submittedComments.length}</span>
          </button>
          <button
            aria-label="Condividi il post"
            className="flex size-11 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            onClick={sharePost}
            type="button"
          >
            <Share2 aria-hidden="true" size={20} />
          </button>
        </div>
      </div>

      <div className="px-2 pb-2 pt-4">
        {shareMessage && (
          <p aria-live="polite" className="mb-2 break-all text-xs text-(--text)/65">
            {shareMessage}
          </p>
        )}
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold leading-tight">{post.title}</h2>
          <span className="shrink-0 rounded-full bg-(--text)/5 px-2.5 py-1 text-[11px] font-medium">
            {post.status === 'open' ? 'Aperto' : post.status}
          </span>
        </div>
        <p className={`text-sm leading-5 text-(--text)/80 ${isExpanded ? '' : 'line-clamp-2'}`}>
          {post.description}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <UsersRound aria-hidden="true" size={17} />
            Cerchiamo {post.playersNeeded} {post.playersNeeded === 1 ? 'giocatore' : 'giocatori'}
          </span>
          <button
            className="shrink-0 rounded-lg bg-(--text) px-4 py-2 text-sm font-semibold text-(--bg) transition hover:bg-(--text)/80"
            onClick={() => setHasApplied((applied) => !applied)}
            type="button"
          >
            {hasApplied ? 'Richiesta inviata' : 'Apply'}
          </button>
        </div>
        {isExpanded && (
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-(--glass-border) pt-3 text-xs text-(--text)/70">
            <span className="flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" size={15} />
              {formatDate(post.matchDate)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 aria-hidden="true" size={15} />
              {post.matchTime}
            </span>
            <span className="col-span-2 flex items-center gap-1.5">
              <MapPin aria-hidden="true" size={15} />
              {post.venue}, {post.area}
            </span>
            <span className="flex items-center gap-1.5">
              <UsersRound aria-hidden="true" size={15} />
              Età: {post.ageRange}
            </span>
            <span className="flex items-center gap-1.5">
              <Euro aria-hidden="true" size={15} />
              €{post.hourlyRate}/ora
            </span>
            <span className="col-span-2 flex items-center gap-1.5">
              {post.fieldStatus === 'open'
                ? <CheckCircle2 aria-hidden="true" size={15} />
                : <XCircle aria-hidden="true" size={15} />}
              Campo {post.fieldStatus === 'open' ? 'aperto' : 'chiuso'}
            </span>
          </div>
        )}
        {isCommenting && (
          <div className="mt-3 border-t border-(--glass-border) pt-3">
            {submittedComments.map((submittedComment, index) => (
              <p className="mb-2 text-sm text-(--text)/75" key={`${post.id}-comment-${index}`}>
                {submittedComment}
              </p>
            ))}
            <form className="flex gap-2" onSubmit={submitComment}>
              <label className="sr-only" htmlFor={`comment-${post.id}`}>Scrivi un commento</label>
              <input
                className="min-w-0 flex-1 rounded-lg border border-(--glass-border) bg-(--text)/5 px-3 py-2 text-sm outline-none focus:border-(--text)/40"
                id={`comment-${post.id}`}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Scrivi un commento..."
                ref={commentInputRef}
                value={comment}
              />
              <button
                className="text-sm font-semibold text-(--accent) disabled:opacity-50"
                disabled={!comment.trim()}
                type="submit"
              >
                Invia
              </button>
            </form>
          </div>
        )}
        <button
          aria-expanded={isExpanded}
          className="mt-2 text-sm font-medium text-(--text)/60 hover:text-(--text)"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          type="button"
        >
          {isExpanded ? 'Mostra meno' : 'Mostra altro'}
        </button>
      </div>
    </article>
  )
}

export default FeedPost
