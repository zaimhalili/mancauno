import { Bell, Heart, Search } from 'lucide-react'

function IconButton({ label, children }) {
  return (
    <button
      aria-label={label}
      className="flex size-10 shrink-0 items-center justify-center rounded-full text-(--text)/85 transition-all hover:text-(--text)  focus:outline-none focus:ring-2 focus:ring-[#e9a23b] focus:ring-offset-2 focus:ring-offset-[#170b08] bg-(--text)/5 backdrop-blur-md cursor-pointer border-(--glass-border) border"
      type="button"
    >
      {children}
    </button>
  )
}

function FypHeader() {
  return (
    <header className="flex items-center justify-between gap-4 py-5 sm:py-7">
      <a aria-label="Mancauno home" className="text-[1.65rem] font-semibold tracking-[-0.07em] text-(--text)" href="/fyp">
        mancauno<span className="text-[#e9a23b]">.</span>
      </a>
      <div className="flex items-center gap-1">
        <IconButton label="Likes">
          <Heart aria-hidden="true" size={20} strokeWidth={1.8} />
        </IconButton>
      </div>
    </header>
  )
}

export default FypHeader
