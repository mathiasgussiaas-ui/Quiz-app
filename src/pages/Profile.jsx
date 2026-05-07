import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

function Profile() {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [myQuizzes, setMyQuizzes] = useState([])
  const [recentResults, setRecentResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [needsUsername, setNeedsUsername] = useState(false)
  const [newUsername, setNewUsername] = useState('')
  const [savingUsername, setSavingUsername] = useState(false)
  const [usernameError, setUsernameError] = useState('')

  useEffect(() => {
    if (!user) return

    // Hvis ingen profil eksisterer, må vi lage en
    if (user && !profile) {
      const suggestedUsername =
        user.user_metadata?.username || user.email.split('@')[0]
      setNewUsername(suggestedUsername)
      setNeedsUsername(true)
      setLoading(false)
    } else if (profile) {
      fetchStats()
    }
  }, [user, profile])

  async function fetchStats() {
    setLoading(true)

    // Hent alle resultater for denne brukeren
    const { data: results } = await supabase
      .from('results')
      .select('*, quizzes(title, category)')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false })

    // Hent quizene brukeren har lagd
    const { data: quizzes } = await supabase
      .from('quizzes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    const safeResults = results || []
    const totalGames = safeResults.length
    const totalCorrect = safeResults.reduce((sum, r) => sum + r.score, 0)
    const totalQuestions = safeResults.reduce((sum, r) => sum + r.total_questions, 0)
    const avgPercent = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0

    setStats({ totalGames, totalCorrect, totalQuestions, avgPercent })
    setRecentResults(safeResults.slice(0, 5))
    setMyQuizzes(quizzes || [])
    setLoading(false)
  }

  async function createProfile() {
    setUsernameError('')
    if (!newUsername.trim() || newUsername.trim().length < 2) {
      setUsernameError('Brukernavn må ha minst 2 tegn')
      return
    }

    setSavingUsername(true)
    const { error } = await supabase
      .from('profiles')
      .insert({ id: user.id, username: newUsername.trim() })

    setSavingUsername(false)

    if (error) {
      if (error.message.includes('duplicate')) {
        setUsernameError('Brukernavnet er allerede tatt')
      } else {
        setUsernameError(error.message)
      }
      return
    }

    setNeedsUsername(false)
    refreshProfile()
  }

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  if (!user) {
    return (
      <div>
        <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
        <h1>Du må logge inn</h1>
        <Link to="/logg-inn">
          <button style={{ padding: '10px 20px', cursor: 'pointer' }}>Logg inn</button>
        </Link>
      </div>
    )
  }

  if (needsUsername) {
    return (
      <div>
        <h1>Velg brukernavn</h1>
        <p>Du logget inn for første gang — velg et brukernavn folk vil se på leaderboardet.</p>
        <input
          type="text"
          value={newUsername}
          onChange={e => setNewUsername(e.target.value)}
          style={{ width: '100%', padding: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box' }}
        />
        {usernameError && <p style={{ color: 'red', fontSize: 14 }}>{usernameError}</p>}
        <button
          onClick={createProfile}
          disabled={savingUsername}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            cursor: 'pointer',
            background: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: 6
          }}
        >
          {savingUsername ? 'Lagrer...' : 'Lagre'}
        </button>
      </div>
    )
  }

  if (loading) return <p>Laster...</p>

  return (
    <div>
      <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
      <h1>{profile?.username}</h1>
      <p style={{ color: '#888' }}>{user.email}</p>

      <h2>Statistikk</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
        <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#888' }}>Spilte quizer</div>
          <div style={{ fontSize: 24, fontWeight: 500 }}>{stats.totalGames}</div>
        </div>
        <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#888' }}>Snittscore</div>
          <div style={{ fontSize: 24, fontWeight: 500 }}>{stats.avgPercent}%</div>
        </div>
        <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#888' }}>Egne quizer</div>
          <div style={{ fontSize: 24, fontWeight: 500 }}>{myQuizzes.length}</div>
        </div>
      </div>

      <h2>Siste spill</h2>
      {recentResults.length === 0 ? (
        <p style={{ color: '#888' }}>Du har ikke spilt noen quizer ennå.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {recentResults.map(r => (
            <li
              key={r.id}
              style={{
                padding: 12,
                marginBottom: 8,
                border: '1px solid #eee',
                borderRadius: 8,
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <strong>{r.quizzes?.title || 'Slettet quiz'}</strong>
                <div style={{ fontSize: 12, color: '#888' }}>
                  {new Date(r.played_at).toLocaleDateString('no-NO')}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontWeight: 500 }}>
                {r.score} / {r.total_questions}
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2>Mine quizer</h2>
      {myQuizzes.length === 0 ? (
        <p style={{ color: '#888' }}>Du har ikke lagd noen quizer ennå.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {myQuizzes.map(q => (
            <li
              key={q.id}
              style={{
                padding: 12,
                marginBottom: 8,
                border: '1px solid #eee',
                borderRadius: 8
              }}
            >
              <strong>{q.title}</strong>
              <div style={{ fontSize: 12, color: '#888' }}>{q.category}</div>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={handleSignOut}
        style={{
          marginTop: 32,
          padding: '8px 16px',
          background: 'transparent',
          border: '1px solid #888',
          cursor: 'pointer',
          borderRadius: 6
        }}
      >
        Logg ut
      </button>
    </div>
  )
}

export default Profile