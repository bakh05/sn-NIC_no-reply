import { CAS, CATS } from "../data.js";
import Top from "../components/Top.jsx";

export default function Tableau() {
  const interlocuteurs = new Set(CAS.map((c) => c.r)).size;
  const parCat = CATS.map((k) => [k, CAS.filter((c) => c.c === k).length]);
  const max = Math.max(...parCat.map(([, n]) => n));
  const kpis = [[CAS.length, "cas validés"], [CATS.length, "catégories"], [interlocuteurs, "interlocuteurs"], ["100 %", "cas résolus"]];

  return (
    <>
      <Top titre="Tableau de bord" sous="Vue d’ensemble de la base de connaissances." />
      <div className="kpis">
        {kpis.map(([v, l]) => <div className="card kpi" key={l}><b>{v}</b><span>{l}</span></div>)}
      </div>
      <section className="card">
        <h2 className="lab">Cas par catégorie</h2>
        {parCat.map(([k, n]) => (
          <div className="barrow" key={k}>
            <span>{k}</span>
            <div className="track"><div className="fill" style={{ width: (100 * n) / max + "%" }} /></div>
            <b>{n}</b>
          </div>
        ))}
      </section>
    </>
  );
}
