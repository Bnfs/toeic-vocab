import { useState, useEffect } from "react";
import { api } from "../api";
import PlanExamen from "./PlanExamen";

export default function Accueil({ aller }) {
  const [nbErreurs, setNbErreurs] = useState(0);
  useEffect(() => { api.getErreurs().then(l => setNbErreurs(l.length)); }, []);

  return (
    <div className="accueil">
      <div className="card">
        <h2>👋 Bienvenue</h2>
        <p className="fiche-aide">Une séance courte chaque jour vaut mieux qu'une longue de temps en temps.</p>
        <button className="btn-start" onClick={() => aller("seance")}>☀️ Ma séance du jour (10 min)</button>
      </div>
      <PlanExamen />
      <div className="accueil-grille">
        <button className="card accueil-tuile" onClick={() => aller("entrainer", "erreurs")}>
          <span className="accueil-emoji">❌</span>
          <strong>{nbErreurs} erreur{nbErreurs > 1 ? "s" : ""} à revoir</strong>
        </button>
        <button className="card accueil-tuile" onClick={() => aller("entrainer", "examen")}>
          <span className="accueil-emoji">⏱️</span>
          <strong>Examen blanc</strong>
        </button>
        <button className="card accueil-tuile" onClick={() => aller("apprendre", "fiches")}>
          <span className="accueil-emoji">🃏</span>
          <strong>Fiches</strong>
        </button>
        <button className="card accueil-tuile" onClick={() => aller("apprendre", "grammaire")}>
          <span className="accueil-emoji">📖</span>
          <strong>Grammaire</strong>
        </button>
      </div>
    </div>
  );
}
