const CHEMINS = {
  demandes: <path d="M3 3.5h10v7H7l-3 3v-3H3z" />,
  connaissances: (
    <>
      <ellipse cx="8" cy="4" rx="5" ry="2" />
      <path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2" />
    </>
  ),
  assistant: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M5.5 9.5c.7 1 1.6 1.5 2.5 1.5s1.8-.5 2.5-1.5M6 6.5h.01M10 6.5h.01" />
    </>
  ),
  tableau: <path d="M3 13V8M8 13V3M13 13V6" />,
  structures: (
    <>
      <circle cx="6" cy="5.5" r="2.2" />
      <path d="M2 13c0-2.2 1.8-3.5 4-3.5s4 1.3 4 3.5M10.5 3.5a2 2 0 010 4M12.5 13c0-1.5-.7-2.5-1.8-3" />
    </>
  ),
};

export default function Icone({ nom }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {CHEMINS[nom]}
    </svg>
  );
}
