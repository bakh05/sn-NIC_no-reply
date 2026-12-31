import { useState } from "react";
import { analyse, lancer, CATS, EXEMPLE } from "../data.js";
import Top from "../components/Top.jsx";

function Resultat({ r }) {
  return (
    <>
      <div className="rh">
        <span className="ico" aria-hidden="true" />
        <b>Analyse terminée</b>
        <span>{r.similaires.length} cas similaires trouvés dans la base</span>
      </div>
      {r.similaires.length ? (
        <>
          <h2 className="lab p">Cas similaires</h2>
          <ul className="list">
            {r.similaires.map((c) => (
              <li key={c.titre}>
                <span className="score">{c.score} %</span>
                <span className="grow">{c.titre}</span>
                <span className="badge">{c.statut}</span>
              </li>
            ))}
          </ul>
          <h2 className="lab p">Démarche proposée</h2>
          <ol className="steps">{r.demarche.map((s) => <li key={s}>{s}</li>)}</ol>
        </>
      ) : (
        <p className="vide">Aucun cas proche dans la base. Précisez le domaine ou le symptôme dans le mail, ou transmettez la demande au support.</p>
      )}
      <h2 className="lab p">Orienter vers</h2>
      <p className="orient">
        <span className="chip ia">{r.orientation.role}</span>
        <span className="hint">{r.orientation.note}</span>
      </p>
      <p className="verif">ⓘ Basé sur {r.nbDossiers} dossiers validés : suggestion à vérifier par l’agent.</p>
    </>
  );
}

export default function Demandes({ url, rech, setRech }) {
  const [objet, setObjet] = useState(EXEMPLE.objet);
  const [corps, setCorps] = useState(EXEMPLE.corps);
  const [charge, setCharge] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState(() => analyse(EXEMPLE.objet, EXEMPLE.corps));
  const [cat, setCat] = useState(res.categorie);

  async function analyser() {
    setCharge(true);
    setErr("");
    try {
      const r = await lancer(url, objet, corps);
      setRes(r);
      setCat(r.categorie);
    } catch (e) {
      setErr(e.message + " Vérifiez l’adresse de n8n et que le workflow est actif.");
    } finally {
      setCharge(false);
    }
  }

  return (
    <>
      <Top titre="Nouvelle demande" sous="Collez un mail reçu : l’assistant l’analyse à partir des cas déjà traités.">
        <input className="search" type="search" value={rech} placeholder="Rechercher une demande…"
          aria-label="Rechercher une demande" onChange={(e) => setRech(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") location.hash = "connaissances"; }} />
      </Top>
      <div className="grid">
        <section className="card left">
          <h2 className="lab">Mail reçu</h2>
          <div className="mail">
            <input className="objet" value={objet} onChange={(e) => setObjet(e.target.value)} aria-label="Objet du mail" />
            <textarea rows="5" value={corps} onChange={(e) => setCorps(e.target.value)} aria-label="Corps du mail" />
          </div>
          <h2 className="lab">Analyse automatique</h2>
          {res ? (
            <div className="chips">
              <label className="chip">
                <span>Catégorie</span>
                <select value={cat} onChange={(e) => setCat(e.target.value)}>
                  {[...new Set([res.categorie, ...CATS])].map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <span className="chip ia">Proposée par l’IA</span>
              <span className="chip"><span>Domaine</span><b>{res.domaine}</b></span>
              <span className="chip"><span>Intervention</span><b>{res.intervention}</b></span>
            </div>
          ) : null}
          <div className="foot">
            <span className="hint">Catégorie modifiable par l’agent</span>
            <button className="btn" onClick={analyser} disabled={charge || !corps.trim()}>
              {charge ? "Analyse en cours…" : "Analyser avec l’assistant"}
            </button>
          </div>
          {err && <p className="err" role="alert">{err}</p>}
        </section>
        <section className="card res" aria-live="polite"><Resultat r={res} /></section>
      </div>
    </>
  );
}
