import {
  Bell,
  Compass,
  House,
  MessageCircle,
  PlusSquare,
  Search,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { currentUser } from '../../data/fypPosts'

const links = [
  { label: 'Home', icon: House },
  { label: 'Search', icon: Search },
  { label: 'Explore', icon: Compass },
  { label: 'Messages', icon: MessageCircle },
  { label: 'Notifications', icon: Bell },
  { label: 'Create', icon: PlusSquare },
  { label: 'Profile', icon: UserRound, avatar: true },
]

function DesktopNav() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-10 py-9 lg:flex">
      <Link aria-label="Mancauno home" className="text-[1.8rem] font-semibold tracking-[-0.07em] text-(--text)" to="/fyp">
        mancauno<span className="text-(--accent)">.</span>
      </Link>
      <nav aria-label="Main navigation" className="flex flex-col gap-2">
        {links.map(({ label, icon: Icon, avatar }, index) => (
          <Link
            aria-current={index === 0 ? 'page' : undefined}
            className={`flex items-center gap-4 rounded-xl px-3 py-3.5 text-[0.95rem] transition hover:bg-(--text)/5 ${index === 0 ? 'font-semibold text-(--text)' : 'text-(--text)/70 hover:text-(--text)'}`}
            key={label}
            to="/fyp"
          >
            {avatar ? (
              <img alt="" className="size-6 rounded-full object-cover" src={currentUser.avatar} />
            ) : (
              <Icon aria-hidden="true" size={22} strokeWidth={index === 0 ? 2.4 : 1.8} />
            )}
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}

export default DesktopNav
