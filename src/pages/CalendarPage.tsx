// src/pages/CalendarPage.tsx
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Snowfall from '../components/effect/snow'
import Bauble from '../components/baubles'
import GameModal from '../components/GameModal'
import { useAuth } from '../context/AuthContext'
import { BAUBLES, getBaubleImage, type BaubleSlot } from '../data/baubles'
import { getCurrentDay, TOTAL_DAYS } from '../lib/advent'
import { fetchMyScores, saveScore } from '../lib/scores'
import sapin from '../assets/images/sapin_vierge.png'
import './CalendarPage.css'

const EDIT_MODE =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('edit')

export default function CalendarPage() {
  const { user } = useAuth()
  const currentDay = getCurrentDay()

  const [layout, setLayout] = useState<BaubleSlot[]>(BAUBLES)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [scores, setScores] = useState<Record<number, number>>({})
  const [toast, setToast] = useState<string | null>(null)
  const [editDay, setEditDay] = useState(1)

  // Charger les scores déjà obtenus
  useEffect(() => {
    if (!user) return
    fetchMyScores(user.id).then(setScores).catch(console.error)
  }, [user])

  // Faire disparaître le toast
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const handleBaubleClick = (day: number) => {
    if (day > currentDay) {
      setToast(`Patience ! Cette case s'ouvre le ${day} décembre 🎄`)
      return
    }
    setSelectedDay(day)
  }

  const handleFinish = async (day: number, score: number) => {
    setScores((prev) => ({ ...prev, [day]: score }))
    try {
      if (user) await saveScore(user, day, score)
    } catch (e) {
      console.error(e)
      setToast("Oups, ton score n'a pas pu être enregistré")
    }
  }

  // Mode édition : clic sur le sapin = place la boule `editDay`
  const handleTreeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!EDIT_MODE) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = +(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)
    const y = +(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)
    setLayout((prev) => [...prev.filter((b) => b.day !== editDay), { day: editDay, x, y, size: 9 }])
    setEditDay((d) => Math.min(d + 1, TOTAL_DAYS))
  }

  return (
    <div className="calendar-page">
      <Snowfall />
        
      <h1>Bienvenue sur le calendrier de l'Avent !</h1>
      <h4>Fait avec amour par le génie de la famille</h4>

      <div className={`tree ${EDIT_MODE ? 'tree--edit' : ''}`} onClick={handleTreeClick}>
        <img src={sapin} alt="Sapin de Noël" className="sapin-image" draggable={false} />

        {layout.map((b) => (
          <Bauble
            key={b.day}
            {...b}
            image={getBaubleImage(b.day)}
            isToday={b.day === currentDay}
            state={scores[b.day] !== undefined ? 'done' : b.day <= currentDay ? 'available' : 'locked'}
            onClick={() => handleBaubleClick(b.day)}
          />
        ))}
      </div>
        <Link to="/leaderboard" className="nav-button">
            🏆 Classement
        </Link>
      {EDIT_MODE && (
        <div className="edit-panel">
          <p>Clique sur le sapin pour placer la case <strong>{editDay}</strong></p>
          <textarea
            readOnly
            value={JSON.stringify([...layout].sort((a, b) => a.day - b.day))}
            onFocus={(e) => e.target.select()}
          />
        </div>
      )}

      {selectedDay !== null && (
        <GameModal
          day={selectedDay}
          previousScore={scores[selectedDay]}
          onFinish={handleFinish}
          onClose={() => setSelectedDay(null)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}