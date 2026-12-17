import { Compass, House, LogOut, MessageCircle, Settings, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

function DesktopNav({ onSignOut, user }) {
  const links = [
    { label: 'Matches', icon: House, to: '/fyp', end: true },
    { label: 'Find players', icon: Compass, to: '/people' },
    { label: 'Chats', icon: MessageCircle, to: '/chats' },
    { label: 'My profile', icon: UserRound, to: '/profile' },
    { label: 'Settings', icon: Settings, to: '/settings' },
  ]

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-10 py-9 lg:flex">
      <NavLink aria-label="Mancauno home" className="text-[1.8rem] font-semibold tracking-[-0.07em] text-(--text)" to="/fyp">
        mancauno<span className="text-(--accent)">.</span>
      </NavLink>
      <nav aria-label="Main navigation" className="flex flex-col gap-2">
        {links.map(({ label, icon: Icon, to, end }) => (
          <NavLink
            end={end}
            key={to}
            className={({ isActive }) => `flex items-center gap-4 rounded-xl px-3 py-3.5 text-[0.95rem] transition hover:bg-(--text)/5 ${
              isActive ? 'font-semibold text-(--text)' : 'text-(--text)/70 hover:text-(--text)'
            }`}
            to={to}
          >
            <Icon aria-hidden="true" size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-4 pt-5">
        <p className="truncate px-3 text-sm text-(--text)/65">{user?.email}</p>
        <button
          className="flex items-center gap-4 rounded-xl px-3 py-3 text-left text-sm text-(--text)/70 transition hover:bg-(--text)/5 hover:text-(--text)"
          onClick={onSignOut}
          type="button"
        >
          <LogOut aria-hidden="true" size={20} />
          Sign out
        </button>
      </div>
    </aside>
  )
}

export default DesktopNav
