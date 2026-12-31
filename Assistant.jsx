import { useState } from "react";
import { lancer } from "../data.js";
import Top from "../components/Top.jsx";

export default function Assistant({ url }) {
  const [msgs, setMsgs] = useState([{ r: "a", t: "Bonjour. Décrivez un problème client : je cherche les cas proches et je propose une démarche." }]);
  const [q, setQ] = useState("");
  const [charge, setCharge] = useState(false);

  async function envoyer(e) {
    e.preventDefault();
    if (!q.trim() || charge) return;
    const question = q;
    setQ("");
    setMsgs((m) => [...m, { r: "u", t: question }]);
    setCharge(true);
    let t;
    try {
      const r = await lancer(url, "", question);
      t = r.similaires.length
        ? `Cas proche : ${r.similaires[0].titre} (${r.similaires[0].score} %).\n` +
          r.demarche.map((d, i) => `${i + 1}. ${d}`).join("\n") +
          `\nÀ orienter vers : ${r.orientation.role}.`
        : "Je n’ai pas trouvé de cas proche. Précisez le domaine ou le symptôme, ou transmettez au support.";
    } catch (x) {
      t = x.message;
    }
    setMsgs((m) => [...m, { r: "a", t }]);
    setCharge(false);
  }

  return (
    <>
      <Top titre="Assistant IA" sous="Posez une question : la réponse s’appuie sur les cas validés." />
      <section className="card chat" aria-live="polite">
        {msgs.map((m, i) => <p key={i} className={"msg " + m.r}>{m.t}</p>)}
        {charge && <p className="msg a">Recherche en cours…</p>}
      </section>
      <form className="ask" onSubmit={envoyer}>
        <input className="search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Ex. : le client n’a pas reçu sa facture" aria-label="Votre question" />
        <button className="btn" disabled={charge}>Envoyer</button>
      </form>
    </>
  );
}
