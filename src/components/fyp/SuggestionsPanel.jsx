import { BadgeCheck, ArrowRight } from 'lucide-react'
import { currentUser } from '../../data/fypPosts'

const suggestedPeople = [
  { name: 'sofia.mora', detail: 'Followed by camila + 3 more', avatar: 'photo-1534528741775-53994a69daeb' },
  { name: 'theo.wanders', detail: 'Suggested for you', avatar: 'photo-1506794778202-cad84cf45f1d' },
  { name: 'studio.mood', detail: 'New to mancauno', avatar: 'photo-1529139574466-a303027c1d8b' },
]

function SuggestionsPanel() {
  return (
    <aside className="sticky top-0 hidden w-[19rem] shrink-0 flex-col gap-8 py-12 2xl:flex">
      <div className="flex items-center gap-3">
        <img alt="" className="size-12 rounded-full object-cover" src={currentUser.avatar} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-sm font-medium text-(--text)">you</span>
          <span className="text-xs text-(--text)/50">Welcome to mancauno</span>
        </div>
        <button className="text-xs font-medium text-(--accent) hover:text-(--accent)/80" type="button">Switch</button>
      </div>

      <section className="flex flex-col gap-5" aria-labelledby="suggestions-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-(--text)/55" id="suggestions-heading">Suggested for you</h2>
          <button className="text-xs text-(--text)/80 transition hover:text-(--text)" type="button">See all</button>
        </div>
        <div className="flex flex-col gap-5">
          {suggestedPeople.map((person, index) => (
            <div className="flex items-center gap-3" key={person.name}>
              <img
                alt=""
                className="size-9 shrink-0 rounded-full object-cover"
                src={`https://images.unsplash.com/${person.avatar}?auto=format&fit=crop&w=96&h=96&q=85`}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-1 truncate text-sm font-medium text-(--text)">
                  {person.name}
                  {index === 0 && <BadgeCheck aria-label="Verified" className="text-(--accent)" size={14} />}
                </span>
                <span className="truncate text-xs text-(--text)/45">{person.detail}</span>
              </div>
              <button className="text-xs font-medium text-(--accent) hover:text-(--accent)/80" type="button">Follow</button>
            </div>
          ))}
        </div>
      </section>

      <a className="flex items-center justify-between border-t border-(--glass-border) pt-5 text-xs leading-5 text-(--text)/40 transition hover:text-(--text)/70" href="#about">
        About · Help · Press · Privacy
        <ArrowRight aria-hidden="true" size={15} />
      </a>
    </aside>
  )
}

export default SuggestionsPanel
