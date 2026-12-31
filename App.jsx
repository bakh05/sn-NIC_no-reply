import { useEffect, useState } from "react";
import { MENU } from "./data.js";
import Icone from "./components/Icone.jsx";
import Demandes from "./pages/Demandes.jsx";
import Connaissances from "./pages/Connaissances.jsx";
import Assistant from "./pages/Assistant.jsx";
import Tableau from "./pages/Tableau.jsx";
import Structures from "./pages/Structures.jsx";

const PAGES = { demandes: Demandes, connaissances: Connaissances, assistant: Assistant, tableau: Tableau, structures: Structures };

const lirePage = () => {
  const h = typeof location === "undefined" ? "" : location.hash.slice(1);
  return PAGES[h] ? h : "demandes";
};

export default function App() {
  const [page, setPage] = useState(lirePage);
  const [rech, setRech] = useState("");
  const [url, setUrl] = useState(() => {
    try { return localStorage.getItem("n8n-url") || ""; } catch { return ""; }
  });

  useEffect(() => {
    const suivre = () => setPage(lirePage());
    window.addEventListener("hashchange", suivre);
    return () => window.removeEventListener("hashchange", suivre);
  }, []);

  const changerUrl = (v) => {
    setUrl(v);
    try { localStorage.setItem("n8n-url", v); } catch { /* stockage indisponible */ }
  };

  const Page = PAGES[page];
  const connecte = url || import.meta.env.VITE_N8N_BASE_URL;

  return (
    <div className="app">
      <aside className="nav">
        <div className="brand"><span className="mark" />Registry Copilot</div>
        <nav aria-label="Navigation principale">
          {MENU.map(([id, libelle]) => (
            <a key={id} href={"#" + id} className={"item" + (page === id ? " on" : "")}
              aria-current={page === id ? "page" : undefined}>
              <Icone nom={id} />{libelle}
            </a>
          ))}
        </nav>
        <label className="cfg">
          URL de n8n (facultatif)
          <input value={url} onChange={(e) => changerUrl(e.target.value)} placeholder="https://n8n.exemple.sn" />
          <small>{connecte ? "Connecté à n8n" : "Mode démonstration"}</small>
        </label>
        <div className="user"><span className="av">AG</span>Agent NIC</div>
      </aside>
      <main className="main"><Page url={url} rech={rech} setRech={setRech} /></main>
    </div>
  );
}
