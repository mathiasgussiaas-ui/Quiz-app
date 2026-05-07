import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function Leaderboard() {
  const { quizId } = useParams()
  const [quiz, setQuiz] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [quizId])

  async function fetchData() {
    setLoading(true)

    const { data: quizData } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single()

    const { data: resultsData } = await supabase
      .from('results')
      .select('*')
      .eq('quiz_id', quizId)
      .order('score', { ascending: false })
      .order('time_seconds', { ascending: true })
      .limit(50)

    setQuiz(quizData)
    setResults(resultsData || [])
    setLoading(false)
  }

  if (loading) return <p>Laster...</p>

  return (
    <div>
      <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
      <h1>🏆 Leaderboard</h1>
      {quiz && <h2 style={{ color: '#666', fontWeight: 400 }}>{quiz.title}</h2>}

      <Link to={`/spill/${quizId}`}>
        <button style={{
          padding: '10px 20px',
          fontSize: 14,
          cursor: 'pointer',
          marginBottom: 24
        }}>
          Spill quizen
        </button>
      </Link>

      {results.length === 0 ? (
        <p>Ingen har spilt denne quizen ennå. Bli den første!</p>
      ) : (
        <ol style={{ paddingLeft: 0, listStyle: 'none' }}>
          {results.map((r, i) => {
            const time = r.time_seconds
            const minutes = time ? Math.floor(time / 60) : 0
            const seconds = time ? time % 60 : 0
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`

            return (
              <li
                key={r.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 12,
                  borderBottom: '1px solid #eee'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 20, minWidth: 32 }}>{medal}</span>
                  <strong>{r.player_name}</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 500 }}>
                    {r.score} / {r.total_questions}
                  </div>
                  {time != null && (
                    <div style={{ fontSize: 12, color: '#888' }}>
                      {minutes}:{seconds.toString().padStart(2, '0')}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

export default Leaderboard