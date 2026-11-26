import { useState } from 'react'
import {
  BadgeCheck,
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
} from 'lucide-react'

function PostAction({ label, children, onClick, active = false }) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      className={`flex items-center gap-2 text-sm transition hover:text-(--text) ${active ? 'text-(--accent)' : 'text-(--text)/85'}`}
      onClick={onClick}
      type="button"
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  )
}

function FeedPost({ post }) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <article className="relative aspect-[4/4.7] overflow-hidden rounded-[1.6rem]">
      <img alt={post.imageAlt} className="absolute inset-0 size-full object-cover" loading="lazy" src={post.image} />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-(--bg)/25 via-transparent to-(--bg)/80" />

      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-3 h-fit">
        <div className="rounded-full backdrop-blur-md bg-(--text)/5 px-3 py-2 w-fit flex gap-3 border border-(--glass-border) h-full">
          <img alt="" className="size-9 shrink-0 rounded-full object-cover" src={post.avatar} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-medium text-(--text)">{post.author}</span>
              {post.verified && <BadgeCheck aria-label="Verified" className="shrink-0 text-(--accent)" size={15} />}
            </div>
            <span className="truncate text-xs text-(--text)/50">{post.timestamp}</span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3 rounded-2xl p-4">
        <p className="mb-3 text-sm leading-5 text-(--text) drop-shadow">
          {post.caption}
        </p>
        <div className="flex items-center justify-between gap-3">
          <PostAction active={liked} label={liked ? 'Unlike post' : 'Like post'} onClick={() => setLiked(!liked)}>
            <Heart aria-hidden="true" fill={liked ? 'currentColor' : 'none'} size={19} />
            <span>{liked ? '12.6K' : post.likes}</span>
          </PostAction>
          <PostAction label="View comments">
            <MessageCircle aria-hidden="true" size={19} />
            <span>{post.comments}</span>
          </PostAction>
          <PostAction label="Share post">
            <Send aria-hidden="true" size={18} />
          </PostAction>
        </div>
      </div>
    </article>
  )
}

export default FeedPost
