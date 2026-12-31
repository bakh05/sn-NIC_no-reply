import { CAS } from "../data.js";
import Top from "../components/Top.jsx";

export default function Structures() {
  const roles = [...new Set(CAS.map((c) => c.r))];
  return (
    <>
      <Top titre="Structures" sous="Les interlocuteurs vers qui orienter les demandes." />
      <div className="cases">
        {roles.map((r) => {
          const cs = CAS.filter((c) => c.r === r);
          return (
            <section className="card" key={r}>
              <h2 className="lab">{r}</h2>
              <p>{cs.length} cas traités</p>
              <div className="chips">
                {[...new Set(cs.map((c) => c.c))].map((c) => <span className="chip" key={c}>{c}</span>)}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
