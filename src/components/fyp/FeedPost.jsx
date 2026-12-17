import { useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Euro,
  MapPin,
  Share2,
  MessageCircle,
  Trash2,
  UsersRound,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PlayerAvatar from '../social/PlayerAvatar'
import basketballCourt from '../../assets/feed/basketballCourt.jpg'
import footballPitch from '../../assets/feed/football1.jpg'
import volleyballCourt from '../../assets/feed/volleyball1.jpg'

const fallbackImages = {
  Basketball: basketballCourt,
  Volleyball: volleyballCourt,
  default: footballPitch,
}
const reactions = ['👍', '🔥', '💪', '⚽', '🏀', '🎾', '🏐']

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${date.slice(0, 10)}T12:00:00`))
}

function FeedPost({
  post,
  hasJoined,
  isJoining,
  isDeleting,
  isOwnPost,
  myReaction,
  myComment,
  reactionCounts,
  isReacting,
  onJoin,
  onDelete,
  onLoadComments,
  onAddComment,
  onDeleteComment,
  onSetReaction,
  onInteractionError,
  onInteractionSuccess,
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [signupNote, setSignupNote] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [comments, setComments] = useState([])
  const [isLoadingComments, setIsLoadingComments] = useState(false)
  const [commentDraft, setCommentDraft] = useState('')
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState(null)
  const fallbackImage = fallbackImages[post.sport] || fallbackImages.default
  const [imageFailed, setImageFailed] = useState(false)
  const imageSource = imageFailed ? fallbackImage : post.image || fallbackImage

  async function sharePost() {
    const url = `${window.location.origin}/fyp#${post.id}`
    setShareMessage('')

    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.description, url })
        setShareMessage('Post shared.')
        return
      } catch (error) {
        if (error.name === 'AbortError') return
        console.error('Could not share match:', error)
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setShareMessage('Link copied to clipboard.')
    } catch (error) {
      console.error('Could not copy match link:', error)
      setShareMessage(`Copy this link: ${url}`)
    }
  }

  async function toggleDetails() {
    const shouldExpand = !isExpanded
    setIsExpanded(shouldExpand)
    if (!shouldExpand || isLoadingComments) return

    setIsLoadingComments(true)
    try {
      setComments(await onLoadComments(post.id))
    } catch (error) {
      onInteractionError(error.message || 'We could not load comments.')
    } finally {
      setIsLoadingComments(false)
    }
  }

  async function submitComment(event) {
    event.preventDefault()
    const text = commentDraft.trim()
    if (!text || isSubmittingComment) return

    setIsSubmittingComment(true)
    try {
      const newComment = await onAddComment(post.id, text)
      setComments((current) => [newComment, ...current].slice(0, 100))
      setCommentDraft('')
      onInteractionSuccess('Comment posted.')
    } catch (error) {
      onInteractionError(error.message || 'We could not post your comment.')
    } finally {
      setIsSubmittingComment(false)
    }
  }

  async function deleteComment(commentId) {
    if (!window.confirm('Delete your comment?')) return
    setDeletingCommentId(commentId)
    try {
      await onDeleteComment(commentId)
      setComments((current) => current.filter((comment) => comment.id !== commentId))
      onInteractionSuccess('Comment deleted.')
    } catch (error) {
      onInteractionError(error.message || 'We could not delete your comment.')
    } finally {
      setDeletingCommentId(null)
    }
  }

  async function changeReaction(reaction) {
    const nextComments = await onSetReaction(post.id, myReaction === reaction ? null : reaction)
    if (Array.isArray(nextComments)) setComments(nextComments)
  }

  return (
    <article className="overflow-hidden rounded-[1.6rem]" id={post.id}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem]">
        <img
          alt={post.imageAlt}
          className="absolute inset-0 size-full object-cover"
          decoding="async"
          loading="lazy"
          onError={() => setImageFailed(true)}
          src={imageSource}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent to-black/35" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-3">
          <span className="rounded-full bg-black/55 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
            {post.sport}
          </span>
          {post.authorUsername ? (
            <Link
              className="flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3 py-2 text-white backdrop-blur-md hover:bg-black/65"
              to={`/profile/${encodeURIComponent(post.authorUsername)}`}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold">
                {post.author.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="max-w-36 truncate text-xs font-medium">{post.author}</p>
                <p className="text-[11px] text-white/75">Posted {formatDate(post.createdAt)}</p>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3 py-2 text-white backdrop-blur-md">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold">
                {post.author.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="max-w-36 truncate text-xs font-medium">{post.author}</p>
                <p className="text-[11px] text-white/75">Posted {formatDate(post.createdAt)}</p>
              </div>
            </div>
          )}
        </div>
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-white">
          <span className="rounded-full bg-black/45 px-3 py-2 text-xs backdrop-blur-sm">
            {post.status === 'open' ? 'Places available' : 'Team full'}
          </span>
          <button
            aria-label="Share match"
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
          <p aria-live="polite" className="mb-2 break-all text-xs text-(--text)/65">{shareMessage}</p>
        )}
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold leading-tight">{post.title}</h2>
          <span className="shrink-0 rounded-full bg-(--text)/5 px-2.5 py-1 text-[11px] font-medium">
            {post.status === 'open' ? 'Open' : post.status === 'full' ? 'Full' : 'Cancelled'}
          </span>
        </div>
        {post.description && (
          <p className="line-clamp-2 text-sm leading-5 text-(--text)/75">{post.description}</p>
        )}
        <p className="mt-2 text-xs text-(--text)/55">
          {post.sport} · {post.area || post.venue} · {post.playersNeeded} {post.playersNeeded === 1 ? 'place' : 'places'} left
        </p>
        {myComment && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-(--glass-border) px-3 py-2.5">
            <p className="text-sm text-(--text)/75">
              <span className="font-medium">Your team note</span>
              <>: {myComment}</>
            </p>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            className={`w-full rounded-xl px-3 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              hasJoined
                ? 'border border-(--glass-border) text-(--text) hover:bg-(--text)/5'
                : 'bg-(--text) text-(--bg) hover:bg-(--text)/80'
            }`}
            disabled={isJoining || (post.status !== 'open' && !hasJoined)}
            onClick={() => onJoin(post.id, signupNote)}
            type="button"
          >
            {isJoining ? 'Please wait…' : hasJoined ? 'Unsubscribe' : 'Join'}
          </button>
          <button
            aria-expanded={isExpanded}
            className="w-full rounded-xl border border-(--glass-border) px-2 py-2.5 text-sm font-medium text-(--text)/75 transition hover:bg-(--text)/5"
            onClick={toggleDetails}
            type="button"
          >
            {isExpanded ? 'Show less' : 'Show more details'}
          </button>
        </div>
        {isExpanded && (
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-(--glass-border) pt-3 text-sm text-(--text)/70">
            <span className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" size={15} />
              {formatDate(post.matchDate)}
            </span>
            <span className="flex items-center gap-2">
              <Clock3 aria-hidden="true" size={15} />
              {post.matchTime}
            </span>
            <span className="col-span-2 flex items-center gap-2">
              <MapPin aria-hidden="true" size={15} />
              {post.venue}, {post.area}
            </span>
            <span className="flex items-center gap-2">
              <UsersRound aria-hidden="true" size={15} />
              Up to {post.maxPlayers} players · Age: {post.ageRange}
            </span>
            <span className="flex items-center gap-2">
              <Euro aria-hidden="true" size={15} />
              €{post.hourlyRate}/hr
            </span>
            <span className="col-span-2 flex items-center gap-2">
              {post.fieldStatus === 'open'
                ? <CheckCircle2 aria-hidden="true" size={15} />
                : <XCircle aria-hidden="true" size={15} />}
              Venue {post.fieldStatus === 'open' ? 'open' : 'closed'}
            </span>
            {!hasJoined && post.status === 'open' && (
              <label className="col-span-2 block text-xs text-(--text)/65">
                Note for the team (optional)
                <input
                  className="mt-1 w-full rounded-lg border border-(--glass-border) bg-(--text)/5 px-3 py-2 text-sm text-(--text) outline-none focus:border-(--text)/40"
                  maxLength={500}
                  onChange={(event) => setSignupNote(event.target.value)}
                  placeholder="Add a note to your registration"
                  value={signupNote}
                />
              </label>
            )}
            <div className="col-span-2">
              <p className="mb-2 text-xs font-medium text-(--text)/65">Reactions</p>
              <div className="flex flex-wrap gap-2">
                {reactions.map((reaction) => {
                  const count = reactionCounts?.get(reaction) || 0
                  return (
                    <button
                      aria-label={`React with ${reaction}${count ? `, ${count} reactions` : ''}`}
                      aria-pressed={myReaction === reaction}
                      className={`flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-3 text-lg transition hover:bg-(--text)/5 disabled:cursor-not-allowed disabled:opacity-50 ${
                        myReaction === reaction
                          ? 'border-(--accent) bg-(--accent)/15'
                          : 'border-(--glass-border)'
                      }`}
                      disabled={isReacting}
                      key={reaction}
                      onClick={() => changeReaction(reaction)}
                      title={reaction}
                      type="button"
                    >
                      <span>{reaction}</span>
                      {count > 0 && <span className="text-xs text-(--text)/65">{count}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
            <section aria-label="Post comments" className="col-span-2 border-t border-(--glass-border) pt-3">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <MessageCircle aria-hidden="true" size={16} />
                Comments
              </h3>
              {isLoadingComments ? (
                <p className="py-3 text-center text-xs text-(--text)/60">Loading comments…</p>
              ) : comments.length ? (
                <ul className="mb-3 flex flex-col gap-3">
                  {comments.map((commentItem) => (
                    <li className="flex items-start gap-2" key={commentItem.id}>
                      <Link
                        aria-label={`View @${commentItem.username}'s profile`}
                        className="shrink-0"
                        to={`/profile/${encodeURIComponent(commentItem.username)}`}
                      >
                        <PlayerAvatar
                          className="size-8 text-xs"
                          player={{ username: commentItem.username, avatar_url: commentItem.avatarUrl }}
                        />
                      </Link>
                      <div className="min-w-0 flex-1 rounded-xl border border-(--glass-border) px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            className="truncate text-xs font-semibold hover:underline"
                            to={`/profile/${encodeURIComponent(commentItem.username)}`}
                          >
                            @{commentItem.username}
                          </Link>
                          {commentItem.isMine && commentItem.type !== 'reazione' && (
                            <button
                              className="shrink-0 text-xs text-(--error-text) hover:underline disabled:opacity-50"
                              disabled={deletingCommentId === commentItem.id}
                              onClick={() => deleteComment(commentItem.id)}
                              type="button"
                            >
                              {deletingCommentId === commentItem.id ? 'Deleting…' : 'Delete'}
                            </button>
                          )}
                        </div>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm">{commentItem.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-3 text-xs text-(--text)/55">No comments yet. Start the conversation.</p>
              )}
              <form className="flex items-end gap-2" onSubmit={submitComment}>
                <label className="sr-only" htmlFor={`comment-${post.id}`}>Write a comment</label>
                <textarea
                  className="match-form-input min-h-10 max-h-28 min-w-0 flex-1 resize-y"
                  id={`comment-${post.id}`}
                  maxLength={1000}
                  onChange={(event) => setCommentDraft(event.target.value)}
                  placeholder="Write a comment…"
                  rows={1}
                  value={commentDraft}
                />
                <button
                  className="shrink-0 rounded-xl bg-(--text) px-4 py-2.5 text-sm font-semibold text-(--bg) disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!commentDraft.trim() || isSubmittingComment}
                  type="submit"
                >
                  {isSubmittingComment ? 'Posting…' : 'Post'}
                </button>
              </form>
            </section>
            {post.authorUsername && !isOwnPost && (
              <Link
                className="col-span-2 inline-flex items-center justify-center rounded-xl border border-(--glass-border) px-4 py-2.5 text-sm font-medium transition hover:bg-(--text)/5"
                to={`/chat/${encodeURIComponent(post.authorUsername)}`}
              >
                Message organizer
              </Link>
            )}
            {isOwnPost && (
              <button
                className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-(--error-border) px-4 py-2.5 text-sm font-medium text-(--error-text) transition hover:bg-(--error-bg) disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isDeleting}
                onClick={() => onDelete(post.id)}
                type="button"
              >
                <Trash2 aria-hidden="true" size={16} />
                {isDeleting ? 'Deleting…' : 'Delete match'}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default FeedPost
