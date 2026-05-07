import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import CreateQuiz from './pages/CreateQuiz'
import PlayQuiz from './pages/PlayQuiz'
import Leaderboard from './pages/Leaderboard'
import Login from './pages/Login'
import Profile from './pages/Profile'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ maxWidth: 700, margin: '40px auto', padding: 20, fontFamily: 'system-ui' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/lag-quiz" element={<CreateQuiz />} />
            <Route path="/spill/:quizId" element={<PlayQuiz />} />
            <Route path="/leaderboard/:quizId" element={<Leaderboard />} />
            <Route path="/logg-inn" element={<Login />} />
            <Route path="/profil" element={<Profile />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
