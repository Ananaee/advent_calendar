// src/pages/LeaderboardPage.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Snowfall from '../components/effect/snow'
import { useAuth } from '../context/AuthContext'
import { fetchLeaderboard, type RankedRow } from '../lib/leaderboard'
import './LeaderboardPage.css'

const MEDAILLES: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState<RankedRow[] | null>(null)
  const [erreur, setErreur] = useState(false)

  function charger() {
    setErreur(false)
    fetchLeaderboard()
      .then(setRows)
      .catch((e) => {
        console.error(e)
        setErreur(true)
      })
  }

  useEffect(charger, [])

  return (
    <div className="leaderboard-page">
      <Snowfall />

      <Link to="/calendarpage" className="nav-button">
        🎄 Retour au sapin
      </Link>

      <h1>🏆 Classement</h1>
      <p className="leaderboard-subtitle">Les points s'additionnent jour après jour.</p>

      {erreur && (
        <div className="leaderboard-message">
          <p>Impossible de charger le classement.</p>
          <button onClick={charger}>Réessayer</button>
        </div>
      )}

      {!erreur && rows === null && <p className="leaderboard-message">Chargement…</p>}

      {rows && rows.length === 0 && (
        <p className="leaderboard-message">Personne n'a encore joué. Sois le premier ! 🎁</p>
      )}

      {rows && rows.length > 0 && (
        <ol className="leaderboard-list">
          {rows.map((r) => (
            <li
              key={r.user_id}
              className={[
                'leaderboard-row',
                r.rank <= 3 && 'leaderboard-row--podium',
                r.user_id === user?.id && 'leaderboard-row--me',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="leaderboard-rank">{MEDAILLES[r.rank] ?? r.rank}</span>
              <span className="leaderboard-name">
                {r.username}
                {r.user_id === user?.id && <em> (toi)</em>}
                <small>
                  {r.days_played} jour{r.days_played > 1 ? 's' : ''} joué{r.days_played > 1 ? 's' : ''}
                </small>
              </span>
              <span className="leaderboard-score">{r.total} pts</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}