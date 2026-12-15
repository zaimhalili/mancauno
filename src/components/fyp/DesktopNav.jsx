import { House, PlusSquare, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'

function DesktopNav({ onCreate, onSignOut, user }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-10 py-9 lg:flex">
      <Link aria-label="Mancauno home" className="text-[1.8rem] font-semibold tracking-[-0.07em] text-(--text)" to="/fyp">
        mancauno<span className="text-(--accent)">.</span>
      </Link>
      <nav aria-label="Main navigation" className="flex flex-col gap-2">
        <Link
          aria-current="page"
          className="flex items-center gap-4 rounded-xl px-3 py-3.5 text-[0.95rem] font-semibold text-(--text) transition hover:bg-(--text)/5"
          to="/fyp"
        >
          <House aria-hidden="true" size={22} />
          <span>Partite</span>
        </Link>
        <button
          className="flex items-center gap-4 rounded-xl px-3 py-3.5 text-left text-[0.95rem] text-(--text)/70 transition hover:bg-(--text)/5 hover:text-(--text)"
          onClick={onCreate}
          type="button"
        >
          <PlusSquare aria-hidden="true" size={22} />
          <span>Pubblica una partita</span>
        </button>
      </nav>
      <div className="mt-auto flex flex-col gap-4 border-t border-(--glass-border) pt-5">
        <p className="truncate px-3 text-sm text-(--text)/65">{user?.email}</p>
        <button
          className="flex items-center gap-4 rounded-xl px-3 py-3 text-left text-sm text-(--text)/70 transition hover:bg-(--text)/5 hover:text-(--text)"
          onClick={onSignOut}
          type="button"
        >
          <LogOut aria-hidden="true" size={20} />
          Esci
        </button>
      </div>
    </aside>
  )
}

export default DesktopNav
