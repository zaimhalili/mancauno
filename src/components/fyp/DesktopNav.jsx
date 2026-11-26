import {
  Clapperboard,
  Compass,
  Heart,
  House,
  MessageCircle,
  PlusSquare,
  Search,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { currentUser } from '../../data/fypPosts'

const links = [
  { label: 'Home', icon: House, to: '/fyp' },
  { label: 'Search', icon: Search, to: '/fyp' },
  { label: 'Discover', icon: Compass, to: '/fyp' },
  { label: 'Reels', icon: Clapperboard, to: '/fyp' },
  { label: 'Messages', icon: MessageCircle, to: '/fyp' },
  { label: 'Notifications', icon: Heart, to: '/fyp' },
  { label: 'Create', icon: PlusSquare, to: '/fyp' },
]

function DesktopNav() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-10 py-9 lg:flex">
      <Link aria-label="Mancauno home" className="text-[1.8rem] font-semibold tracking-[-0.07em] text-(--text)" to="/fyp">
        mancauno<span className="text-(--accent)">.</span>
      </Link>
      <nav aria-label="Main navigation" className="flex flex-col gap-2">
        {links.map(({ label, icon: Icon, to }, index) => (
          <Link
            aria-current={index === 0 ? 'page' : undefined}
            className={`flex items-center gap-4 rounded-xl px-3 py-3.5 text-[0.95rem] transition hover:bg-(--text)/5 ${index === 0 ? 'font-semibold text-(--text)' : 'text-(--text)/70 hover:text-(--text)'}`}
            key={label}
            to={to}
          >
            <Icon aria-hidden="true" size={22} strokeWidth={index === 0 ? 2.4 : 1.8} />
            <span>{label}</span>
          </Link>
        ))}
        <Link className="flex items-center gap-4 rounded-xl px-3 py-3.5 text-[0.95rem] text-(--text)/70 transition hover:bg-(--text)/5 hover:text-(--text)" to="/fyp">
          <img alt="" className="size-6 rounded-full object-cover" src={currentUser.avatar} />
          <span>Profile</span>
        </Link>
      </nav>
      <span className="flex-1" />
      <button className="flex items-center gap-4 rounded-xl px-3 py-3.5 text-left text-sm text-(--text)/65 transition hover:bg-(--text)/5 hover:text-(--text)" type="button">
        <span className="flex size-6 items-center justify-center">
          <span className="flex w-4 flex-col gap-1">
            <span className="h-px w-full bg-current" />
            <span className="h-px w-full bg-current" />
            <span className="h-px w-full bg-current" />
          </span>
        </span>
        More
      </button>
    </aside>
  )
}

export default DesktopNav
