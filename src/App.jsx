import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from './components/AuthPage'
import Chat from './pages/Chat'
import Chats from './pages/Chats'
import Connections from './pages/Connections'
import Fyp from './pages/Fyp'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import People from './pages/People'
import Profile from './pages/Profile'
import Signup from './pages/Signup'
import Settings from './pages/Settings'
import { useAuth } from './context/useAuth'
import ToastViewport from './components/ToastViewport'

const PwaControls = lazy(() => import('./components/PwaControls'))

function ProtectedRoute({ children }) {
  const { loading, user } = useAuth()
  if (loading) {
    return <main className="grid min-h-screen place-items-center text-sm text-(--text)/65">Loading…</main>
  }
  return user ? children : <Navigate replace to="/login" />
}

function App() {
  return (
    <>
      <ToastViewport />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reset-password" element={<AuthPage isResetPassword />} />
        <Route path="/fyp" element={<ProtectedRoute><Fyp /></ProtectedRoute>} />
        <Route path="/people" element={<ProtectedRoute><People /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/profile/:username" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/profile/:username/followers" element={<ProtectedRoute><Connections type="followers" /></ProtectedRoute>} />
        <Route path="/profile/:username/following" element={<ProtectedRoute><Connections type="following" /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/chats" element={<ProtectedRoute><Chats /></ProtectedRoute>} />
        <Route path="/chat/:username" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Suspense fallback={null}>
        <PwaControls />
      </Suspense>
    </>
  )
}

export default App
