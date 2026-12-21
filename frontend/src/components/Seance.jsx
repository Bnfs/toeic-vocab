import { useState } from "react";
import { api } from "../api";
import PhraseComplete from "./PhraseComplete";

export default function Seance({ onFini }) {
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState(null);
  const [bonnes, setBonnes] = useState([]);
  const [serie, setSerie] = useState(0);
  const [termine, setTermine] = useState(false);

  const lancer = async () => {
    setQuestions(await api.getSeance());
    setIndex(0); setChoix(null); setBonnes([]); setTermine(false);
  };

  if (!questions) return (
    <div className="card resultat">
      <div className="resultat-emoji">☀️</div>
      <h2>Ma séance du jour</h2>
      <p className="fiche-aide">Environ 10 minutes : des mots à réviser, des phrases à trous, des questions TOEIC et tes anciennes erreurs. Rien à choisir.</p>
      <button className="btn-start" onClick={lancer}>🚀 C'est parti</button>
    </div>
  );

  const q = questions[index];
  const fini = async (liste) => {
    await api.enregistrerResultats(questions.map((x, i) => ({ mot_id: x.mot_id, correct: !!liste[i], question: x }))).catch(() => {});
    setSerie((await api.getStats()).serie);
    setTermine(true);
  };

  if (termine) {
    const nb = bonnes.filter(Boolean).length;
    return (
      <div className="card resultat">
        <div className="resultat-emoji">🎉</div>
        <h2>Séance terminée !</h2>
        <div className="score-cercle"><span className="score-nb">{nb}/{questions.length}</span></div>
        <p className="score-msg">
          {serie > 1 ? `🔥 ${serie} jours d'affilée. Reviens demain pour continuer !` : "Bravo, c'est le plus dur : reviens demain pour en faire une habitude."}
        </p>
        <button className="btn-start" onClick={onFini}>🏠 Retour à l'accueil</button>
      </div>
    );
  }

  const repondre = (opt) => {
    if (choix !== null) return;
    setChoix(opt);
    setBonnes(prev => { const c = [...prev]; c[index] = opt === q.correct; return c; });
  };
  const suivant = () => {
    if (index + 1 >= questions.length) fini(bonnes);
    else { setIndex(index + 1); setChoix(null); }
  };
  const phrase = q.type === "trou" || q.type === "part5";

  return (
    <div className="quiz-actif">
      <div className="quiz-topbar">
        <button className="btn-quitter" onClick={onFini}>← Quitter</button>
        <div className="quiz-compteur">{index + 1} / {questions.length}</div>
      </div>
      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <div className="card question-card">
        <p className="question-label">{phrase ? "Complète la phrase" : q.type === "inverse" ? "Comment dit-on en anglais ?" : "Quelle est la traduction ?"}</p>
        <h2 className={phrase ? "question-phrase" : "question-mot"}>{q.anglais}</h2>
        <div className="options">
          {q.options.map(opt => {
            let cls = "option-btn";
            if (choix !== null) cls += opt === q.correct ? " correct" : opt === choix ? " faux" : " grise";
            return <button key={opt} className={cls} onClick={() => repondre(opt)}>{opt}</button>;
          })}
        </div>
        {choix !== null && phrase && <PhraseComplete q={q} />}
        <div className="quiz-nav">
          {choix !== null && (
            <button className="btn-suivant" onClick={suivant}>
              {index + 1 >= questions.length ? "Terminer ✔" : "Suivant →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
