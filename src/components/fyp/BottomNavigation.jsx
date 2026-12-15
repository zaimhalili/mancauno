import { House, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

function BottomNavigation({ onCreate }) {
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
      <div className="flex w-full max-w-[24rem] items-center justify-around gap-2 rounded-full border border-(--glass-border) bg-(--bg)/90 px-3 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.2)] backdrop-blur-md">
        <Link
          aria-current="page"
          aria-label="Partite"
          className="flex size-10 items-center justify-center text-(--accent)"
          to="/fyp"
        >
          <House aria-hidden="true" size={21} />
        </Link>
        <button
          aria-label="Pubblica una partita"
          className="flex size-11 items-center justify-center rounded-full bg-(--text) text-(--bg) transition hover:bg-(--text)/80"
          onClick={onCreate}
          type="button"
        >
          <Plus aria-hidden="true" size={24} />
        </button>
      </div>
    </nav>
  )
}

export default BottomNavigation
