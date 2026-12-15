import { Navigate, Route, Routes } from 'react-router-dom'
import Fyp from './pages/Fyp'
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';
import AuthPage from './components/AuthPage';
import { useAuth } from './context/useAuth'

function ProtectedRoute({ children }) {
  const { loading, user } = useAuth()
  if (loading) {
    return <main className="grid min-h-screen place-items-center text-sm text-(--text)/65">Caricamento...</main>
  }
  return user ? children : <Navigate replace to="/login" />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/reset-password" element={<AuthPage isResetPassword />} />
      <Route path="/fyp" element={<ProtectedRoute><Fyp /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
