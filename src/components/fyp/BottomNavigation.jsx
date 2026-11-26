import { Clapperboard, House, Plus, Search, UserRound, MessageCircle } from 'lucide-react'

import { Link } from 'react-router-dom'

const items = [
  { label: 'Home', icon: House, to: '/fyp', active: true },
  { label: 'Search', icon: Search, to: '/fyp' },
  { label: 'Create', icon: Plus, to: '/fyp', create: true },
  { label: 'Messages', icon: MessageCircle, to: '/fyp' },
  { label: 'Profile', icon: UserRound, to: '/fyp' },
]

function BottomNavigation() {
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
      <div className="flex w-full max-w-[24rem] items-center justify-around gap-2 rounded-full border border-(--glass-border) bg-(--text)/5 px-3 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {items.map(({ label, icon: Icon, to, active, create }) => (
          <Link
            aria-current={active ? 'page' : undefined}
            aria-label={label}
            className={`flex size-10 items-center justify-center transition ${create ? 'rounded-full bg-(--text) text-(--bg) hover:bg-(--text)/80' : active ? 'text-(--accent)' : 'text-(--text)/80 hover:text-(--text)'}`}
            key={label}
            to={to}
          >
            <Icon aria-hidden="true" size={create ? 24 : 21} strokeWidth={create ? 2 : 1.8} />
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default BottomNavigation
