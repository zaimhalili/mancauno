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
      className={`flex items-center gap-2 text-sm transition hover:text-white ${active ? 'text-[#f0675f]' : 'text-white/85'}`}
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
    <article className="overflow-hidden rounded-[1.6rem] border border-(--glass-border) bg-(--glass-surface) shadow-[0_20px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 py-4 sm:px-5">
        <img alt="" className="size-10 shrink-0 rounded-full object-cover" src={post.avatar} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium text-white">{post.author}</span>
            {post.verified && <BadgeCheck aria-label="Verified" className="shrink-0 text-[#e9a23b]" size={15} />}
          </div>
          <span className="truncate text-xs text-white/50">{post.location} · {post.timestamp}</span>
        </div>
        <button aria-label={`More options for ${post.author}'s post`} className="flex size-9 shrink-0 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white" type="button">
          <MoreHorizontal aria-hidden="true" size={21} />
        </button>
      </div>

      <div className="relative aspect-[4/4.7] overflow-hidden bg-white/5">
        <img alt={post.imageAlt} className="absolute inset-0 size-full object-cover" loading="lazy" src={post.image} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
        <p className="absolute inset-x-0 bottom-0 px-5 pb-5 text-sm leading-6 text-white drop-shadow">
          {post.caption}
        </p>
      </div>

      <div className="flex flex-col gap-3 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-5">
          <PostAction active={liked} label={liked ? 'Unlike post' : 'Like post'} onClick={() => setLiked(!liked)}>
            <Heart aria-hidden="true" fill={liked ? 'currentColor' : 'none'} size={21} />
            <span>{liked ? '12.6K' : post.likes}</span>
          </PostAction>
          <PostAction label="View comments">
            <MessageCircle aria-hidden="true" size={21} />
            <span>{post.comments}</span>
          </PostAction>
          <PostAction label="Share post">
            <Send aria-hidden="true" size={20} />
          </PostAction>
          <span className="flex-1" />
          <PostAction active={saved} label={saved ? 'Remove bookmark' : 'Bookmark post'} onClick={() => setSaved(!saved)}>
            <Bookmark aria-hidden="true" fill={saved ? 'currentColor' : 'none'} size={21} />
          </PostAction>
        </div>
        <p className="text-sm leading-5 text-white/75">
          <span className="pr-1 font-medium text-white">{post.author}</span>
          {post.caption}
        </p>
      </div>
    </article>
  )
}

export default FeedPost
