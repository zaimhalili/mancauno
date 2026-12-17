import { Compass, House, LogOut, Plus, Settings, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

function BottomNavigation({ onCreate, onSignOut }) {
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
      <div className="flex w-full max-w-[24rem] items-center justify-around gap-2 rounded-full border border-(--glass-border) bg-(--bg)/90 px-3 py-3 backdrop-blur-md">
        <NavLink aria-label="Matches" className={({ isActive }) => `flex size-10 items-center justify-center ${isActive ? 'text-(--accent)' : 'text-(--text)/75'}`} to="/fyp">
          <House aria-hidden="true" size={21} />
        </NavLink>
        <NavLink aria-label="Find players" className={({ isActive }) => `flex size-10 items-center justify-center ${isActive ? 'text-(--accent)' : 'text-(--text)/75'}`} to="/people">
          <Compass aria-hidden="true" size={21} />
        </NavLink>
        {onCreate ? (
          <button
            aria-label="Create a match"
            className="flex size-11 items-center justify-center rounded-full bg-(--text) text-(--bg) transition hover:bg-(--text)/80 cursor-pointer"
            onClick={onCreate}
            type="button"
          >
            <Plus aria-hidden="true" size={24} />
          </button>
        ) : (
          <Link
            aria-label="Create a match"
            className="flex size-11 items-center justify-center rounded-full bg-(--text) text-(--bg) transition hover:bg-(--text)/80"
            to="/fyp"
          >
            <Plus aria-hidden="true" size={24} />
          </Link>
        )}
        <NavLink aria-label="My profile" className={({ isActive }) => `flex size-10 items-center justify-center ${isActive ? 'text-(--accent)' : 'text-(--text)/75'}`} to="/profile">
          <UserRound aria-hidden="true" size={21} />
        </NavLink>
        <NavLink aria-label="Settings" className={({ isActive }) => `flex size-10 items-center justify-center ${isActive ? 'text-(--accent)' : 'text-(--text)/75'}`} to="/settings">
          <Settings aria-hidden="true" size={20} />
        </NavLink>
        {onSignOut && (
          <button aria-label="Sign out" className="flex size-10 items-center justify-center text-(--text)/75" onClick={onSignOut} type="button">
            <LogOut aria-hidden="true" size={20} />
          </button>
        )}
      </div>
    </nav>
  )
}

export default BottomNavigation
