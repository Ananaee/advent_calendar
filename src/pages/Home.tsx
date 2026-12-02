import { useState, useEffect } from 'react';
import Snowfall from '../components/effect/snow';
import mailbox from '../assets/images/accueil_advent.jpg';
import Letter from '../components/effect/letter';
import { useNavigate } from 'react-router-dom';

export function ImageCliquable() {
  const navigate = useNavigate();
  const [afficherLettre, setAfficherLettre] = useState(false);
  const [lettreOuverte, setLettreOuverte] = useState(false);

  useEffect(() => {
    if (lettreOuverte) {
      const timer = setTimeout(() => {
        navigate('/login');
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [lettreOuverte, navigate]);

  return (
    <div className="calendar-content">
      <img
        src={mailbox}
        alt="Image d'accueil du calendrier de l'Avent"
        className="mailbox-image"
        onClick={() => setAfficherLettre(!afficherLettre)}
        style={{ cursor: "pointer" }}
      />

      {afficherLettre && (
        <Letter onOpen={() => setLettreOuverte(true)} />
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="calendar-page">
      <Snowfall />
      <ImageCliquable />
    </div>
  );
}