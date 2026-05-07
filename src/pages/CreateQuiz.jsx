import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

function CreateQuiz() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState([
    { question_text: '', options: ['', '', '', ''], correct_answer: 0 }
  ])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateQuestion(index, field, value) {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  function updateOption(qIndex, optIndex, value) {
    const updated = [...questions]
    updated[qIndex].options[optIndex] = value
    setQuestions(updated)
  }

  function addQuestion() {
    setQuestions([
      ...questions,
      { question_text: '', options: ['', '', '', ''], correct_answer: 0 }
    ])
  }

  function removeQuestion(index) {
    if (questions.length === 1) return
    setQuestions(questions.filter((_, i) => i !== index))
  }

  async function saveQuiz() {
    setError('')

    if (!title.trim()) {
      setError('Tittel må fylles ut')
      return
    }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.question_text.trim()) {
        setError(`Spørsmål ${i + 1} mangler tekst`)
        return
      }
      if (q.options.some(opt => !opt.trim())) {
        setError(`Spørsmål ${i + 1} mangler svaralternativer`)
        return
      }
    }

    setSaving(true)

    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        title: title.trim(),
        category: category.trim() || 'Annet',
        description: description.trim(),
        created_by: profile.username,
        user_id: user.id
      })
      .select()
      .single()

    if (quizError) {
      setError('Feil ved lagring av quiz: ' + quizError.message)
      setSaving(false)
      return
    }

    const questionsToInsert = questions.map((q, i) => ({
      quiz_id: quiz.id,
      question_text: q.question_text.trim(),
      options: q.options.map(o => o.trim()),
      correct_answer: q.correct_answer,
      position: i
    }))

    const { error: questionsError } = await supabase
      .from('questions')
      .insert(questionsToInsert)

    if (questionsError) {
      setError('Feil ved lagring av spørsmål: ' + questionsError.message)
      setSaving(false)
      return
    }

    navigate('/')
  }

  // Hvis brukeren ikke er logget inn, vis en innloggings-prompt i stedet
  if (!user) {
    return (
      <div>
        <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
        <h1>Du må logge inn for å lage quizer</h1>
        <p>Lag en konto med e-postadressen din — det tar 30 sekunder.</p>
        <Link to="/logg-inn">
          <button style={{ padding: '10px 20px', cursor: 'pointer', background: '#000', color: '#fff', border: 'none', borderRadius: 6 }}>
            Logg inn
          </button>
        </Link>
      </div>
    )
  }

  return (
    <div>
      <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
      <h1>Lag ny quiz</h1>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Tittel</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ width: '100%', padding: 8, fontSize: 14, boxSizing: 'border-box' }}
          placeholder="F.eks. Norsk geografi"
        />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Kategori</label>
        <input
          type="text"
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{ width: '100%', padding: 8, fontSize: 14, boxSizing: 'border-box' }}
          placeholder="F.eks. Geografi"
        />
      </div>

      <div style={{ marginBottom: 24 }}>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Beskrivelse (valgfritt)</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={{ width: '100%', padding: 8, fontSize: 14, minHeight: 60, boxSizing: 'border-box' }}
          placeholder="Kort om hva quizen handler om"
        />
      </div>

      <h2>Spørsmål</h2>

      {questions.map((q, qIndex) => (
        <div
          key={qIndex}
          style={{
            border: '1px solid #ddd',
            borderRadius: 8,
            padding: 16,
            marginBottom: 16
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <strong>Spørsmål {qIndex + 1}</strong>
            {questions.length > 1 && (
              <button
                onClick={() => removeQuestion(qIndex)}
                style={{ background: 'transparent', border: 'none', color: '#c00', cursor: 'pointer' }}
              >
                Slett
              </button>
            )}
          </div>

          <input
            type="text"
            value={q.question_text}
            onChange={e => updateQuestion(qIndex, 'question_text', e.target.value)}
            placeholder="Hva er spørsmålet?"
            style={{ width: '100%', padding: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box' }}
          />

          <div style={{ fontSize: 13, color: '#888', marginBottom: 6 }}>
            Velg riktig svar med radioknappen:
          </div>

          {q.options.map((opt, optIndex) => (
            <div key={optIndex} style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
              <input
                type="radio"
                name={`correct-${qIndex}`}
                checked={q.correct_answer === optIndex}
                onChange={() => updateQuestion(qIndex, 'correct_answer', optIndex)}
                style={{ marginRight: 8 }}
              />
              <input
                type="text"
                value={opt}
                onChange={e => updateOption(qIndex, optIndex, e.target.value)}
                placeholder={`Alternativ ${String.fromCharCode(65 + optIndex)}`}
                style={{ flex: 1, padding: 8, fontSize: 14 }}
              />
            </div>
          ))}
        </div>
      ))}

      <button
        onClick={addQuestion}
        style={{
          padding: '8px 16px',
          marginBottom: 24,
          cursor: 'pointer',
          border: '1px dashed #888',
          background: 'transparent'
        }}
      >
        + Legg til spørsmål
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <button
        onClick={saveQuiz}
        disabled={saving}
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
        {saving ? 'Lagrer...' : 'Publiser quiz'}
      </button>
    </div>
  )
}

export default CreateQuiz