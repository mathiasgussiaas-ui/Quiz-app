import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

function Home() {
  const { user, profile } = useAuth()
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuizzes()
  }, [])

  async function fetchQuizzes() {
    setLoading(true)
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) setQuizzes(data)
    setLoading(false)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        {user ? (
          <Link to="/profil" style={{ color: '#06c', textDecoration: 'none' }}>
            👤 {profile?.username || 'Profil'}
          </Link>
        ) : (
          <Link to="/logg-inn" style={{ color: '#06c', textDecoration: 'none' }}>
            Logg inn
          </Link>
        )}
      </div>

      <h1>Quiz-app 🎯</h1>
      <p>Velg en quiz å spille, eller lag din egen.</p>

      <Link to="/lag-quiz">
        <button style={{ padding: '10px 20px', fontSize: 16, marginBottom: 20, cursor: 'pointer' }}>
          + Lag ny quiz
        </button>
      </Link>

      <h2>Tilgjengelige quizer ({quizzes.length})</h2>

      {loading ? (
        <p>Laster...</p>
      ) : quizzes.length === 0 ? (
        <p>Ingen quizer ennå. Lag den første!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {quizzes.map(q => (
            <li
              key={q.id}
              style={{
                padding: 16,
                marginBottom: 10,
                border: '1px solid #ddd',
                borderRadius: 8
              }}
            >
              <strong style={{ fontSize: 18 }}>{q.title}</strong>
              <div style={{ color: '#888', fontSize: 14, marginTop: 4 }}>
                {q.category} · av {q.created_by}
              </div>
              {q.description && (
                <div style={{ marginTop: 6, fontSize: 14 }}>{q.description}</div>
              )}
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <Link to={`/spill/${q.id}`}>
                  <button style={{ padding: '6px 14px', cursor: 'pointer' }}>
                    Spill
                  </button>
                </Link>
                <Link to={`/leaderboard/${q.id}`}>
                  <button style={{
                    padding: '6px 14px',
                    cursor: 'pointer',
                    background: 'transparent',
                    border: '1px solid #888'
                  }}>
                    🏆 Leaderboard
                  </button>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Home