import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

function PlayQuiz() {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()

  const [quiz, setQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [playerName, setPlayerName] = useState('')
  const [hasStarted, setHasStarted] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [score, setScore] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [finished, setFinished] = useState(false)
  const [savedResult, setSavedResult] = useState(false)

  useEffect(() => {
    fetchQuizData()
  }, [quizId])

  // Forhåndsutfyll navnet hvis brukeren er innlogget
  useEffect(() => {
    if (profile?.username) setPlayerName(profile.username)
  }, [profile])

  async function fetchQuizData() {
    setLoading(true)

    const { data: quizData, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single()

    if (quizError) {
      setLoading(false)
      return
    }

    const { data: questionsData, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('position', { ascending: true })

    if (!questionsError) {
      setQuiz(quizData)
      setQuestions(questionsData)
    }
    setLoading(false)
  }

  function startQuiz() {
    if (!playerName.trim()) return
    setHasStarted(true)
    setStartTime(Date.now())
  }

  function selectAnswer(index) {
    if (showFeedback) return
    setSelectedAnswer(index)
    setShowFeedback(true)

    const isCorrect = index === questions[currentIndex].correct_answer
    if (isCorrect) {
      setScore(score + 1)
    }

    // Vent litt så spilleren rekker å se feedback, så gå videre automatisk
    setTimeout(() => {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1)
        setSelectedAnswer(null)
        setShowFeedback(false)
      } else {
        finishQuiz(isCorrect)
      }
    }, 1200)
  }

  async function finishQuiz(lastAnswerCorrect) {
    setFinished(true)
    const finalScore = lastAnswerCorrect ? score + 1 : score
    const timeSeconds = Math.round((Date.now() - startTime) / 1000)

    const { error } = await supabase.from('results').insert({
      quiz_id: quizId,
      player_name: playerName.trim(),
      score: finalScore,
      total_questions: questions.length,
      time_seconds: timeSeconds,
      user_id: user?.id || null
    })

    if (!error) setSavedResult(true)
  }

  // --- Render-tilstander ---

  if (loading) {
    return <p>Laster quiz...</p>
  }

  if (!quiz || questions.length === 0) {
    return (
      <div>
        <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
        <h1>Quiz ikke funnet</h1>
        <p>Denne quizen finnes ikke, eller har ingen spørsmål.</p>
      </div>
    )
  }

  // Startskjerm: spør om navn
  if (!hasStarted) {
    return (
      <div>
        <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
        <h1>{quiz.title}</h1>
        <div style={{ color: '#888', marginBottom: 8 }}>
          {quiz.category} · av {quiz.created_by}
        </div>
        {quiz.description && <p>{quiz.description}</p>}
        <p>{questions.length} spørsmål</p>

        <div style={{ marginTop: 24 }}>
          <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Hva heter du?</label>
          <input
            type="text"
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            placeholder="Ditt navn"
            style={{ width: '100%', padding: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box' }}
            onKeyDown={e => e.key === 'Enter' && startQuiz()}
          />
          <button
            onClick={startQuiz}
            disabled={!playerName.trim()}
            style={{
              padding: '12px 24px',
              fontSize: 16,
              cursor: playerName.trim() ? 'pointer' : 'not-allowed',
              background: '#000',
              color: '#fff',
              border: 'none',
              borderRadius: 6
            }}
          >
            Start quiz
          </button>
        </div>
      </div>
    )
  }

  // Sluttresultat
  if (finished) {
    const finalScore = score // score er allerede oppdatert ved siste klikk
    const percentage = Math.round((finalScore / questions.length) * 100)
    const timeSeconds = Math.round((Date.now() - startTime) / 1000)
    const minutes = Math.floor(timeSeconds / 60)
    const seconds = timeSeconds % 60

    return (
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <h1>Ferdig! 🎉</h1>
        <div style={{ fontSize: 48, fontWeight: 500, margin: '20px 0' }}>
          {finalScore} / {questions.length}
        </div>
        <p style={{ color: '#666', fontSize: 18 }}>{percentage}% riktig</p>
        <p style={{ color: '#888' }}>
          Tid: {minutes}:{seconds.toString().padStart(2, '0')}
        </p>
        {savedResult && (
          <p style={{ color: 'green', fontSize: 14 }}>Resultatet er lagret på leaderboardet ✓</p>
        )}

        <div style={{ marginTop: 32 }}>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '12px 24px',
              fontSize: 16,
              cursor: 'pointer',
              background: '#000',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              marginRight: 8
            }}
          >
            Tilbake til hjem
          </button>
          <button
            onClick={() => navigate(`/leaderboard/${quizId}`)}
            style={{
              padding: '12px 24px',
              fontSize: 16,
              cursor: 'pointer',
              background: 'transparent',
              border: '1px solid #888',
              borderRadius: 6
            }}
          >
            Se leaderboard
          </button>
        </div>
      </div>
    )
  }

  // Spørsmålsskjerm
  const currentQuestion = questions[currentIndex]
  const correctIndex = currentQuestion.correct_answer

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ color: '#888' }}>Spørsmål {currentIndex + 1} / {questions.length}</span>
        <span style={{ color: '#888' }}>Score: {score}</span>
      </div>

      <div style={{
        height: 6,
        background: '#eee',
        borderRadius: 3,
        marginBottom: 32,
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${((currentIndex) / questions.length) * 100}%`,
          height: '100%',
          background: '#000',
          transition: 'width 0.3s'
        }} />
      </div>

      <h2 style={{ fontSize: 22, marginBottom: 24 }}>{currentQuestion.question_text}</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {currentQuestion.options.map((option, index) => {
          let bg = '#fff'
          let border = '#ddd'
          let color = '#000'

          if (showFeedback) {
            if (index === correctIndex) {
              bg = '#e1f5ee'
              border = '#5dcaa5'
              color = '#085041'
            } else if (index === selectedAnswer) {
              bg = '#fcebeb'
              border = '#f09595'
              color = '#791f1f'
            }
          }

          return (
            <button
              key={index}
              onClick={() => selectAnswer(index)}
              disabled={showFeedback}
              style={{
                textAlign: 'left',
                padding: '14px 16px',
                fontSize: 15,
                background: bg,
                border: `1px solid ${border}`,
                color: color,
                borderRadius: 8,
                cursor: showFeedback ? 'default' : 'pointer'
              }}
            >
              {String.fromCharCode(65 + index)}. {option}
            </button>
          )
        })}
      </div>

      {showFeedback && (
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <p style={{ fontSize: 22, fontWeight: 500 }}>
            {selectedAnswer === correctIndex ? '✓ Riktig!' : '✗ Feil'}
          </p>
        </div>
      )}
    </div>
  )
}

export default PlayQuiz