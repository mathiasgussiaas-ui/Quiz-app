import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'

function App() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Hent quizer fra databasen når appen starter
  useEffect(() => {
    fetchQuizzes()
  }, [])

  async function fetchQuizzes() {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage('Feil ved henting: ' + error.message)
    } else {
      setQuizzes(data)
    }
  }

  async function addTestQuiz() {
    setLoading(true)
    setMessage('')

    const { error } = await supabase
      .from('quizzes')
      .insert({
        title: 'Testquiz ' + new Date().toLocaleTimeString('no-NO'),
        description: 'Dette er en test',
        category: 'Test',
        created_by: 'Mathias'
      })

    if (error) {
      setMessage('Feil: ' + error.message)
    } else {
      setMessage('Quiz lagt til! 🎉')
      fetchQuizzes()
    }

    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 20, fontFamily: 'system-ui' }}>
      <h1>Quiz-app 🎯</h1>
      <p>Tester koblingen til Supabase</p>

      <button
        onClick={addTestQuiz}
        disabled={loading}
        style={{
          padding: '10px 20px',
          fontSize: 16,
          cursor: 'pointer',
          marginBottom: 20
        }}
      >
        {loading ? 'Lagrer...' : 'Legg til testquiz'}
      </button>

      {message && <p style={{ color: message.startsWith('Feil') ? 'red' : 'green' }}>{message}</p>}

      <h2>Quizer i databasen ({quizzes.length})</h2>
      {quizzes.length === 0 ? (
        <p>Ingen quizer ennå. Klikk knappen!</p>
      ) : (
        <ul>
          {quizzes.map(q => (
            <li key={q.id}>
              <strong>{q.title}</strong> — {q.category} (av {q.created_by})
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App

