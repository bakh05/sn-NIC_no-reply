# Registry Copilot — front-end React

Interface React (Vite) en 5 écrans : Demandes, Connaissances, Assistant IA, Tableau de bord, Structures.

## Démarrage

    npm install
    npm run dev           # l’URL exacte s’affiche dans le terminal
    npm run build         # production : dossier dist/
    npm start             # lancer le serveur de production

Node.js 22.5 ou supérieur est requis. L’application démarre directement sur
Demandes et le mode démonstration fonctionne sans compte.
Si le port 3001 est déjà utilisé, le serveur essaie automatiquement les ports
suivants jusqu’à 3021. Ouvrez l’adresse affichée dans le terminal. Pour imposer
un port, définissez `PORT` avant le démarrage.

L’analyse utilise les exemples de `src/data.js` via `/api/analyser-demande`.
Les comptes et sessions restent disponibles côté serveur ; pour les configurer,
utilisez `npm run setup:agents`.

En production, définir `NODE_ENV=production` et servir l’application en HTTPS
pour activer la protection `Secure` du cookie de session.

## Structure

    src/data.js          cas d’exemple et analyse locale
    src/App.jsx          menu et routage par #ancre
    server.js            API de démonstration et sessions
    server/database.js   comptes et sessions SQLite
    src/pages/           un fichier par écran
    src/components/      composants réutilisables
    src/styles.css       thème clair et sombre
