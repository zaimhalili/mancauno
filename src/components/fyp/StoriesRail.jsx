import { CirclePlus } from 'lucide-react'
import { currentUser, stories } from '../../data/fypPosts'

function Story({ name, avatar, isOwnStory = false }) {
  return (
    <button className="flex w-[4.25rem] shrink-0 flex-col items-center gap-2 text-(--text)/75" type="button">
      <span className="relative flex size-[4.25rem] items-center justify-center rounded-full bg-[linear-gradient(140deg,#f7c96b,#e64c48_55%,#a42e73)] p-[2px]">
        <img
          alt=""
          className="size-full rounded-full border-2 border-[#150a09] object-cover"
          src={avatar}
        />
        {isOwnStory && (
          <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-[#e9a23b] text-[#160b09]">
            <CirclePlus aria-hidden="true" size={17} strokeWidth={2.5} />
          </span>
        )}
      </span>
      <span className="w-full truncate text-center text-xs">{name}</span>
    </button>
  )
}

function StoriesRail() {
  return (
    <section aria-label="Stories" className="border-b border-(--glass-border) pb-5 pt-1">
      <div className="scrollbar-hidden flex gap-4 overflow-x-auto">
        <Story name="Your story" avatar={currentUser.avatar} isOwnStory />
        {stories.map((story) => (
          <Story key={story.name} {...story} />
        ))}
      </div>
    </section>
  )
}

export default StoriesRail
