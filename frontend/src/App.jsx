import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AddSkill from './pages/AddSkill'
import Matches from './pages/Matches'
import Requests from './pages/Requests'
import Session from './pages/Session'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="spinner" />
  return user ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        <Route path="/*" element={
          <PrivateRoute>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/add-skill" element={<AddSkill />} />
                <Route path="/matches"   element={<Matches />} />
                <Route path="/requests"  element={<Requests />} />
                <Route path="/session"   element={<Session />} />
                <Route path="*"          element={<Navigate to="/dashboard" />} />
              </Routes>
            </main>
          </PrivateRoute>
        } />
      </Routes>
      <Toaster position="top-right" toastOptions={{ style: { background: '#181b26', color: '#e8e6df', border: '1px solid #2a2e40' } }} />
    </BrowserRouter>
  )
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}