# Registry Copilot — front-end React

Interface React (Vite) en 5 écrans : Demandes, Connaissances, Assistant IA, Tableau de bord, Structures.

## Démarrage

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # production : dossier dist/

Sans adresse n8n, l’application tourne en **mode démonstration** (8 cas d’exemple dans `src/data.js`).

## Relier à n8n

Renseignez l’adresse de votre n8n :
- dans le champ « URL de n8n » en bas du menu (mémorisée dans le navigateur), ou
- dans un fichier `.env` : `VITE_N8N_BASE_URL=https://n8n.votre-domaine.sn`

**POST** `{URL n8n}/webhook/analyser-demande`, corps JSON : `{ "objet": "…", "corps": "…" }`

Réponse JSON attendue (nœud « Respond to Webhook ») :

    {
      "categorie": "Configuration DNS",
      "domaine": "exemple-entreprise.sn",
      "intervention": "Vérification DNS",
      "nbDossiers": 3,
      "similaires": [{ "titre": "…", "score": 94, "statut": "Résolue" }],
      "demarche": ["Étape 1", "Étape 2", "Étape 3"],
      "orientation": { "role": "Hébergeur web", "note": "…" }
    }

Dans le nœud Webhook, renseignez « Allowed Origins » avec l’adresse du front (CORS),
ou servez le front et n8n derrière le même Nginx.

## Structure

    src/data.js          cas d’exemple, analyse locale, appel n8n
    src/App.jsx          menu, routage par #ancre, URL n8n
    src/pages/           un fichier par écran
    src/components/      Top, Icone
    src/styles.css       thème clair et sombre
