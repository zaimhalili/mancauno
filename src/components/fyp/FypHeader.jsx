import { LogOut, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

function FypHeader({ onCreate, onSignOut }) {
  return (
    <header className="flex items-center justify-between gap-4 py-5 sm:py-7">
      <Link aria-label="Mancauno home" className="text-[1.65rem] font-semibold tracking-[-0.07em] text-(--text)" to="/fyp">
        mancauno<span className="text-(--accent)">.</span>
      </Link>
      <div className="flex items-center gap-1">
        <button
          className="hidden items-center gap-2 rounded-full bg-(--text) px-4 py-2.5 text-sm font-semibold text-(--bg) transition hover:bg-(--text)/80 sm:flex cursor-pointer"
          onClick={onCreate}
          type="button"
        >
          <Plus aria-hidden="true" size={18} />
          Create a match
        </button>
        <button
          aria-label="Sign out"
          className="flex size-10 items-center justify-center rounded-full border border-(--glass-border) text-(--text)/80 transition hover:bg-(--text)/5 lg:hidden"
          onClick={onSignOut}
          type="button"
        >
          <LogOut aria-hidden="true" size={19} />
        </button>
      </div>
    </header>
  )
}

export default FypHeader
