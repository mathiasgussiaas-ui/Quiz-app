import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function Login() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [mode, setMode] = useState('signin') // 'signin' eller 'signup'
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (mode === 'signup' && !username.trim()) {
      setError('Velg et brukernavn')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        // Lagre brukernavnet i metadata - vi bruker det etter første innlogging
        data: mode === 'signup' ? { username: username.trim() } : undefined,
        emailRedirectTo: window.location.origin
      }
    })

    setLoading(false)

    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div>
        <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
        <h1>Sjekk e-posten din 📧</h1>
        <p>Vi har sendt en magisk lenke til <strong>{email}</strong>.</p>
        <p>Klikk på lenken i e-posten for å logge inn.</p>
        <p style={{ color: '#888', fontSize: 13 }}>
          Får du den ikke? Sjekk søppelpost-mappen.
        </p>
      </div>
    )
  }

  return (
    <div>
      <Link to="/" style={{ color: '#666' }}>← Tilbake</Link>
      <h1>{mode === 'signin' ? 'Logg inn' : 'Lag konto'}</h1>
      <p style={{ color: '#666' }}>
        Vi sender deg en magisk lenke på e-post — ingen passord trengs.
      </p>

      <form onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
              Brukernavn
            </label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="F.eks. mathias"
              style={{ width: '100%', padding: 8, fontSize: 14, boxSizing: 'border-box' }}
            />
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
            E-post
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="din@email.no"
            required
            style={{ width: '100%', padding: 8, fontSize: 14, boxSizing: 'border-box' }}
          />
        </div>

        {error && <p style={{ color: 'red', fontSize: 14 }}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            cursor: 'pointer',
            background: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            width: '100%'
          }}
        >
          {loading ? 'Sender...' : (mode === 'signin' ? 'Send magisk lenke' : 'Lag konto')}
        </button>
      </form>

      <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14 }}>
        {mode === 'signin' ? 'Har du ikke konto?' : 'Har du allerede konto?'}{' '}
        <button
          onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError('') }}
          style={{ background: 'none', border: 'none', color: '#06c', cursor: 'pointer', textDecoration: 'underline' }}
        >
          {mode === 'signin' ? 'Lag konto' : 'Logg inn'}
        </button>
      </p>
    </div>
  )
}

export default Login