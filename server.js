import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { analyse } from "./src/data.js";
import { db, hashPassword, verifierMotDePasse } from "./server/database.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const production =
  process.env.NODE_ENV === "production" || process.argv.includes("--production");
const port = Number(process.env.PORT || 3001);
const dureeSession = 8 * 60 * 60 * 1000;
const nomCookie = "registry_session";
const limitTentatives = 5;
const fenetreTentatives = 15 * 60 * 1000;
const tentatives = new Map();
let vite;

const serveur = createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/api/")) {
      await routeApi(req, res);
      return;
    }

    if (vite) {
      vite.middlewares(req, res, (erreur) => {
        if (erreur) {
          res.statusCode = 500;
          res.end("Erreur du serveur de développement.");
        } else {
          res.statusCode = 404;
          res.end("Introuvable");
        }
      });
      return;
    }

    await servirFichiers(req, res);
  } catch (erreur) {
    console.error("Erreur serveur :", erreur.message);
    if (!res.headersSent) {
      const status = erreur.status || 500;
      const message = status < 500 ? erreur.message : "Erreur interne du serveur.";
      envoyerJson(res, status, { error: message });
    }
    else res.end();
  }
});

function envoyerJson(res, status, contenu, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  res.end(JSON.stringify(contenu));
}

async function lireJson(req) {
  let corps = "";
  for await (const bloc of req) {
    corps += bloc;
    if (Buffer.byteLength(corps) > 16 * 1024) {
      const erreur = new Error("Requête trop volumineuse.");
      erreur.status = 413;
      throw erreur;
    }
  }
  try {
    return JSON.parse(corps);
  } catch {
    const erreur = new Error("Corps JSON invalide.");
    erreur.status = 400;
    throw erreur;
  }
}

function lireCookie(req) {
  const cookies = req.headers.cookie || "";
  const entree = cookies
    .split(";")
    .map((partie) => partie.trim())
    .find((partie) => partie.startsWith(nomCookie + "="));
  if (!entree) return "";
  try {
    return decodeURIComponent(entree.slice(nomCookie.length + 1));
  } catch {
    return "";
  }
}

function hashJeton(token) {
  return createHash("sha256").update(token).digest("hex");
}

function cookieSession(token, maxAge) {
  const attributs = [
    `${nomCookie}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${maxAge}`,
  ];
  if (production) attributs.push("Secure");
  return attributs.join("; ");
}

function obtenirSession(req) {
  const token = lireCookie(req);
  if (!token) return null;
  const session = db
    .prepare(
      `SELECT agents.username, sessions.token_hash
       FROM sessions JOIN agents ON agents.username = sessions.username
       WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    )
    .get(hashJeton(token), Date.now());
  return session || null;
}

async function routeApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/api/auth/session" && req.method === "GET") {
    const session = obtenirSession(req);
    if (!session) {
      envoyerJson(res, 401, { error: "Non connecté." });
      return;
    }
    envoyerJson(res, 200, {
      user: { name: session.username, initials: session.username.slice(0, 2).toUpperCase() },
    });
    return;
  }

  if (url.pathname === "/api/auth/login" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "unknown";
    const tentative = tentatives.get(ip);
    if (tentative && tentative.count >= limitTentatives && Date.now() < tentative.until) {
      envoyerJson(res, 429, { error: "Trop de tentatives. Réessayez dans 15 minutes." });
      return;
    }

    const donnees = await lireJson(req);
    const username = typeof donnees.username === "string" ? donnees.username.trim() : "";
    const password = typeof donnees.password === "string" ? donnees.password : "";
    if (username.length > 64 || password.length > 256) {
      envoyerJson(res, 400, { error: "Identifiant ou mot de passe invalide." });
      return;
    }
    const compte = db
      .prepare("SELECT username, salt, password_hash FROM agents WHERE username = ?")
      .get(username);

    if (!compte || !verifierMotDePasse(password, compte.salt, compte.password_hash)) {
      const actuelle =
        tentative && Date.now() < tentative.until
          ? tentative
          : { count: 0, until: Date.now() + fenetreTentatives };
      actuelle.count++;
      tentatives.set(ip, actuelle);
      envoyerJson(res, 401, { error: "Identifiant ou mot de passe incorrect." });
      return;
    }

    tentatives.delete(ip);
    const token = randomBytes(32).toString("base64url");
    const expiration = Date.now() + dureeSession;
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
    db.prepare("INSERT INTO sessions (token_hash, username, expires_at) VALUES (?, ?, ?)")
      .run(hashJeton(token), compte.username, expiration);
    envoyerJson(
      res,
      200,
      {
        user: { name: compte.username, initials: compte.username.slice(0, 2).toUpperCase() },
      },
      { "Set-Cookie": cookieSession(token, dureeSession / 1000) },
    );
    return;
  }

  if (url.pathname === "/api/auth/register" && req.method === "POST") {
    const donnees = await lireJson(req);
    const username = typeof donnees.username === "string" ? donnees.username.trim() : "";
    const password = typeof donnees.password === "string" ? donnees.password : "";
    const confirmation =
      typeof donnees.confirmation === "string" ? donnees.confirmation : "";

    if (username.length < 3 || username.length > 64) {
      envoyerJson(res, 400, { error: "L’identifiant doit contenir entre 3 et 64 caractères." });
      return;
    }
    if (!/^[A-Za-z0-9._-]+$/.test(username)) {
      envoyerJson(res, 400, { error: "L’identifiant ne peut contenir que des lettres, chiffres, points, tirets ou underscores." });
      return;
    }
    if (password.length < 12 || password.length > 256) {
      envoyerJson(res, 400, { error: "Le mot de passe doit contenir au moins 12 caractères." });
      return;
    }
    if (password !== confirmation) {
      envoyerJson(res, 400, { error: "Les mots de passe ne correspondent pas." });
      return;
    }
    if (db.prepare("SELECT 1 FROM agents WHERE username = ?").get(username)) {
      envoyerJson(res, 409, { error: "Cet identifiant est déjà utilisé." });
      return;
    }

    const { salt, passwordHash } = hashPassword(password);
    db.prepare(
      "INSERT INTO agents (username, salt, password_hash) VALUES (?, ?, ?)",
    ).run(username, salt, passwordHash);

    const token = randomBytes(32).toString("base64url");
    const expiration = Date.now() + dureeSession;
    db.prepare("INSERT INTO sessions (token_hash, username, expires_at) VALUES (?, ?, ?)")
      .run(hashJeton(token), username, expiration);
    envoyerJson(
      res,
      201,
      {
        user: { name: username, initials: username.slice(0, 2).toUpperCase() },
      },
      { "Set-Cookie": cookieSession(token, dureeSession / 1000) },
    );
    return;
  }

  if (url.pathname === "/api/auth/logout" && req.method === "POST") {
    const token = lireCookie(req);
    if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashJeton(token));
    envoyerJson(res, 200, { ok: true }, { "Set-Cookie": cookieSession("", 0) });
    return;
  }

  if (url.pathname === "/api/analyser-demande" && req.method === "POST") {
    const donnees = await lireJson(req);
    const objet = typeof donnees.objet === "string" ? donnees.objet : "";
    const corps = typeof donnees.corps === "string" ? donnees.corps : "";
    envoyerJson(res, 200, analyse(objet, corps));
    return;
  }

  envoyerJson(res, 404, { error: "Route API introuvable." });
}

async function servirFichiers(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end();
    return;
  }

  const dossierDist = resolve(__dirname, "dist");
  let chemin;
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    chemin = resolve(dossierDist, `.${pathname}`);
  } catch {
    res.writeHead(400);
    res.end("Requête invalide");
    return;
  }
  if (chemin !== dossierDist && !chemin.startsWith(dossierDist + sep)) {
    res.writeHead(400);
    res.end("Chemin invalide");
    return;
  }

  try {
    if (!(await stat(chemin)).isFile()) chemin = resolve(dossierDist, "index.html");
  } catch {
    chemin = resolve(dossierDist, "index.html");
  }
  const contenu = await readFile(chemin);
  const types = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
  };
  res.writeHead(200, {
    "Content-Type": types[extname(chemin)] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(req.method === "HEAD" ? undefined : contenu);
}

if (!production) {
  const { createServer: createViteServer } = await import("vite");
  vite = await createViteServer({
    configFile: resolve(__dirname, "vite.config.js"),
    server: { middlewareMode: true, hmr: { server: serveur } },
    appType: "spa",
  });
  serveur.on("close", () => vite.close());
}

function demarrer(portCourant) {
  const afficherAdresse = () => {
    serveur.removeListener("error", gererErreurEcoute);
    const adresse = serveur.address();
    const portEcoute = typeof adresse === "object" ? adresse.port : portCourant;
    console.log(`Registry Copilot prêt sur http://localhost:${portEcoute}`);
  };
  const gererErreurEcoute = (erreur) => {
    serveur.removeListener("listening", afficherAdresse);
    if (
      erreur.code === "EADDRINUSE" &&
      !process.env.PORT &&
      portCourant < port + 20
    ) {
      console.warn(
        `Le port ${portCourant} est occupé, essai du port ${portCourant + 1}.`,
      );
      demarrer(portCourant + 1);
      return;
    }

    console.error(
      `Impossible de démarrer le serveur sur le port ${portCourant}: ${erreur.message}`,
    );
    if (erreur.code === "EADDRINUSE") {
      console.error(
        'Définissez PORT sur un port libre, par exemple $env:PORT="3002" sous PowerShell.',
      );
    }
    if (vite) {
      vite.close().finally(() => {
        db.close();
        process.exit(1);
      });
    } else {
      db.close();
      process.exit(1);
    }
  };

  serveur.once("listening", afficherAdresse);
  serveur.once("error", gererErreurEcoute);
  serveur.listen(portCourant);
}

demarrer(port);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    serveur.close(() => {
      db.close();
      process.exit(0);
    });
  });
}
