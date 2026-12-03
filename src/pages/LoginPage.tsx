import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
// import Snowfall from '../components/effect/snow'
import './LoginPage.css'

type Mode = 'login' | 'signup'

export default function LoginPage() {
  const navigate = useNavigate()

  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function changerMode(m: Mode) {
    setMode(m)
    setError('')
    setMessage('')
  }

  // Connexion
  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      return
    }
    navigate('/calendarpage')
  }

  // Création de compte
  const handleSignUp = async () => {
    if (!username.trim()) {
      setError('Merci de choisir un pseudo.')
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username: username.trim() } },
    })

    if (error) {
      setError(error.message)
      return
    }

    // Si la confirmation par email est activée, l'utilisateur doit confirmer son adresse
    if (!data.session) {
      setMessage('Compte créé ! Vérifie tes emails pour confirmer ton inscription.')
      return
    }

    navigate('/calendarpage')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    try {
      if (mode === 'login') await handleLogin()
      else await handleSignUp()
    } finally {
      setLoading(false)
    }
  }

  const isSignup = mode === 'signup'
  const disabled = loading || !email || !password || (isSignup && !username.trim())

  return (
    <div className="login-page">
      {/* <Snowfall /> */}

      <div className="login-card">
        <div className="login-header">
          {/* <span className="login-emoji" aria-hidden="true">🎄</span> */}
          <h1>Calendrier de l'Avent</h1>
          <p>Connecte-toi pour découvrir les surprises du calendrier !</p>
        </div>

        {/* Onglets */}
        <div className="login-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignup}
            className={`login-tab ${!isSignup ? 'login-tab--active' : ''}`}
            onClick={() => changerMode('login')}
          >
            Connexion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignup}
            className={`login-tab ${isSignup ? 'login-tab--active' : ''}`}
            onClick={() => changerMode('signup')}
          >
            Inscription
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Adresse email</label>
            <input
              id="email"
              type="email"
              placeholder="exemple@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {isSignup && (
            <div className="form-group">
              <label htmlFor="username">Pseudo (pour le classement)</label>
              <input
                id="username"
                type="text"
                placeholder="Ton pseudo"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="nickname"
                maxLength={24}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <div className="password-field">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="6 caractères minimum"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                minLength={6}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}
          {message && <p className="success-message" role="status">{message}</p>}

          <button type="submit" className="submit-button" disabled={disabled}>
            {loading ? 'Chargement…' : isSignup ? ' Créer mon compte' : 'Se connecter'}
          </button>
        </form>

        <p className="login-footer">
          {isSignup ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
          <button
            type="button"
            className="link-button"
            onClick={() => changerMode(isSignup ? 'login' : 'signup')}
          >
            {isSignup ? 'Se connecter' : "S'inscrire"}
          </button>
        </p>
      </div>
    </div>
  )
}