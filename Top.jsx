export default function Top({ titre, sous, children }) {
  return (
    <header className="top">
      <div>
        <h1>{titre}</h1>
        <p className="sub">{sous}</p>
      </div>
      {children}
    </header>
  );
}
