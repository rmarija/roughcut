import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider'
import ProtectedLayout from './components/ProtectedLayout'
import FilmsPage from './pages/FilmsPage'
import LoginPage from './pages/LoginPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedLayout />}>
            <Route path="/films" element={<FilmsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/films" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App