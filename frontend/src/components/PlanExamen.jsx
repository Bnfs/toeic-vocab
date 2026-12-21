import { useState } from "react";

const DEBUT = new Date(2026, 11, 21); // 21 décembre 2026
const EXAMEN = new Date(2027, 0, 22); // 22 janvier 2027
const JOUR = 86400000;
const KEY = "toeic_plan";

const lire = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const jourDuPlan = (date) => Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - DEBUT) / JOUR);

// Tâches de chaque jour du plan (0 = 21 décembre, 32 = 22 janvier)
function taches(d) {
  if (d === 0) return ["Test blanc de diagnostic (onglet Examen, 50 questions) : note ton score", "Séance du jour"];
  if (d <= 6) return ["Séance du jour", "20 min d'écoute (tes fichiers audio, puis la transcription)", ...(d % 2 === 0 ? ["Un thème de Grammaire"] : [])];
  if (d <= 20) {
    const t = ["Séance du jour", "20 à 30 min sur ton point faible (écoute en priorité)"];
    if (d % 2 === 1) t.push("15 à 20 questions Part 5 chronométrées (Examen)");
    if (d === 13 || d === 20) t.push("Test blanc chronométré, puis corrige toutes les erreurs");
    return t;
  }
  if (d <= 27) {
    const t = ["Séance du jour", "Refaire tes erreurs (Entraînement → Erreurs)"];
    if (d === 22 || d === 26) t.push("Test blanc complet et chronométré (calme, sans interruption)");
    return t;
  }
  if (d <= 30) return ["Séance du jour", "Révision légère de tes erreurs, rien de nouveau"];
  if (d === 31) return ["Séance du jour courte", "Prépare tes affaires : pièce d'identité, adresse du centre, heure", "Couche-toi tôt"];
  return ["🎯 Jour du TOEIC : réponds à toutes les questions, garde 1 minute à la fin de la lecture"];
}

const libelle = (d) => new Date(DEBUT.getTime() + d * JOUR).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });

export default function PlanExamen() {
  const [faits, setFaits] = useState(lire);
  const [ouvert, setOuvert] = useState(false);
  const aujourdhui = jourDuPlan(new Date());
  const restants = Math.round((EXAMEN - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / JOUR);

  const basculer = (cle) => {
    const f = { ...faits, [cle]: !faits[cle] };
    setFaits(f);
    try { localStorage.setItem(KEY, JSON.stringify(f)); } catch { /* ignore */ }
  };

  const bloc = (d) => (
    <ul className="plan-liste">
      {taches(d).map((t, i) => (
        <li key={i}>
          <label><input type="checkbox" checked={!!faits[`${d}:${i}`]} onChange={() => basculer(`${d}:${i}`)} /> {t}</label>
        </li>
      ))}
    </ul>
  );

  if (restants < 0) return null;
  const enCours = aujourdhui >= 0 && aujourdhui <= 32;

  return (
    <div className="card plan-examen">
      <h2>📅 {restants === 0 ? "Le TOEIC, c'est aujourd'hui !" : `J-${restants} avant le TOEIC (22 janvier)`}</h2>
      {enCours && (
        <>
          <p className="fiche-aide">Au programme aujourd'hui ({libelle(aujourdhui)}) :</p>
          {bloc(aujourdhui)}
        </>
      )}
      {!enCours && aujourdhui < 0 && <p className="fiche-aide">Le plan commence le 21 décembre.</p>}
      <button className="btn-fiche" onClick={() => setOuvert(o => !o)}>{ouvert ? "Masquer le plan complet" : "Voir le plan complet"}</button>
      {ouvert && Array.from({ length: 33 }, (_, d) => (
        <div key={d} className={`plan-jour ${d === aujourdhui ? "aujourdhui" : ""}`}>
          <strong>{libelle(d)}</strong>
          {bloc(d)}
        </div>
      ))}
    </div>
  );
}
