import React, { useState } from 'react';
import './letter.css';

export default function Letter({ onOpen }) {
  const [estOuverte, setEstOuverte] = useState(false);

  const handleClick = () => {
    const nouvelleValeur = !estOuverte;
    setEstOuverte(nouvelleValeur);

    if (nouvelleValeur) {
      onOpen();
    }
  };

  return (
    <div className="conteneur-scene">
      <div
        className={`enveloppe ${estOuverte ? 'ouverte' : ''}`}
        onClick={handleClick}
      >
        <div className="rabat-haut"></div>

        <div className="lettre">
            <h3>Ho ho ho !</h3>
            <p>Cher ami,</p>
            {/* <p>Je suis impatient de fêter Noël avec toi ! Mais j'ai quelques surprises en attendant le grand jour!</p> */}
            <p>Viens découvrir ce que j'ai préparé pour toi !</p>
            <p>Signé, Père Noël.</p>
        </div>

        <div className="rabat-gauche"></div>
        <div className="rabat-droite"></div>
        <div className="rabat-bas"></div>
      </div>
    </div>
  );
}