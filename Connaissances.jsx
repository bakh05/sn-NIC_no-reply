import { useState } from "react";
import { CAS, CATS, norm } from "../data.js";
import Top from "../components/Top.jsx";

export default function Connaissances({ rech, setRech }) {
  const [cat, setCat] = useState("");
  const liste = CAS.filter((c) => (!cat || c.c === cat) && norm(c.t + " " + c.k).includes(norm(rech)));

  return (
    <>
      <Top titre="Connaissances" sous="Les cas déjà traités et validés par les agents." />
      <div className="bar">
        <input className="search" type="search" value={rech} onChange={(e) => setRech(e.target.value)}
          placeholder="Rechercher un cas…" aria-label="Rechercher un cas" />
        <div className="chips">
          {["", ...CATS].map((c) => (
            <button key={c} className={"chip btnchip" + (cat === c ? " ia" : "")} onClick={() => setCat(c)}>
              {c || "Toutes"}
            </button>
          ))}
        </div>
      </div>
      <div className="cases">
        {liste.length ? liste.map((c) => (
          <details className="card case" key={c.t}>
            <summary>
              <span className="grow">{c.t}</span>
              <span className="tag">{c.c}</span>
              <span className="badge">Résolue</span>
            </summary>
            <ol className="steps">{c.d.map((s) => <li key={s}>{s}</li>)}</ol>
            <p className="hint">Interlocuteur : {c.r}</p>
          </details>
        )) : <p className="hint">Aucun cas ne correspond. Essayez un autre mot ou retirez le filtre.</p>}
      </div>
    </>
  );
}
