import BottomNavigation from '../components/fyp/BottomNavigation'
import DesktopNav from '../components/fyp/DesktopNav'
import FeedPost from '../components/fyp/FeedPost'
import FypHeader from '../components/fyp/FypHeader'
import StoriesRail from '../components/fyp/StoriesRail'
import SuggestionsPanel from '../components/fyp/SuggestionsPanel'
import { posts } from '../data/fypPosts'

const Fyp = () => {
    return (
        <main className="fyp-background min-h-screen w-full text-white">
            <div className="flex min-h-screen w-full justify-center gap-8 px-4 sm:px-6 lg:gap-10 lg:px-8">
                <DesktopNav />
                <section aria-label="Your feed" className="flex w-full min-w-0 max-w-lg flex-col gap-5 pb-28 lg:pb-10">
                    <FypHeader />
                    <StoriesRail />
                    <div className="flex flex-col gap-6">
                        {posts.map((post) => <FeedPost key={post.id} post={post} />)}
                    </div>
                </section>
                <SuggestionsPanel />
            </div>
            <BottomNavigation />
        </main>
    )
}

export default Fyp
