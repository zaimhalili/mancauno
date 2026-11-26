import { Link } from 'react-router-dom';
import Pitch from '../assets/pitch.jpg';

const Login = () => {
    return (
        <main className="flex min-h-screen items-center justify-center gap-6 bg-(--bg) text-(--text) h-svh min-h-svh overflow-hidden">
            <div className="flex mx-auto w-full max-w-375 gap-10 px-10">
                <section className="flex-1 max-w-1/2 py-10 h-svh min-h-svh">
                    <img src={Pitch} alt="Pitch" className="h-full flex-1 min-h-full w-full rounded-2xl object-cover" />
                </section>
                <section className="flex-1 max-w-1/2 py-10 h-full min-h-svh flex flex-col justify-center gap-4">
                    <h1 className="text-3xl text-(--text) font-bold! pb-2">Welcome back.</h1>
                    <p className="text-lg text-(--text)">
                        Sign in to your account to continue
                    </p>
                    <form className=" flex flex-col gap-4">
                        <input type="email" placeholder="Email" className="font-medium rounded-lg bg-(--bg) border border-(--text)/80 p-3 outline-none text-(--text) focus:outline-2! outline-(--text)" />
                        <input type="password" placeholder="Password" className="font-medium rounded-lg bg-(--bg) border border-(--text)/80 p-3 outline-none text-(--text) focus:outline-2! outline-(--text)" />
                        <Link to="/fyp" className="rounded-lg bg-(--text) p-3 font-bold text-(--bg) cursor-pointer hover:bg-(--text)/80 hover:text-(--bg)/80 flex text-center justify-center items-center gap-2 transition-all duration-300 active:scale-99 ">
                            Log In
                        </Link>
                    </form>
                    <p className="pt-4 text-sm w-full text-center font-medium text-(--text)/80">
                        Don't have an account? <Link to="/signup" className="text-(--primary) hover:underline">Sign up</Link>
                    </p>

                </section>
            </div>

        </main>
    )
}

export default Login