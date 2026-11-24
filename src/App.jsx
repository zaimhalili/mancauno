import { Route, Routes } from 'react-router-dom'
import Fyp from './pages/Fyp'
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/fyp" element={<Fyp />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
