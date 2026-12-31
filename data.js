export const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export const mots=s=>new Set(norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>2));
export const CAS=[
{t:"Domaine ne pointe plus vers l’hébergeur",c:"Configuration DNS",k:"domaine pointe hebergement hebergeur dns enregistrement renouvellement site affiche erreur",d:["Vérifier les serveurs de noms (NS) du domaine","Contrôler l’enregistrement A vers l’hébergeur","Demander l’adresse IP de l’hébergement au client"],r:"Hébergeur web",i:"Vérification DNS"},
{t:"Site inaccessible après renouvellement",c:"Renouvellement de domaine",k:"site inaccessible renouvellement expire expiration domaine suspendu erreur",d:["Vérifier le statut du domaine (actif ou suspendu)","Confirmer la date de renouvellement et le paiement","Demander la réactivation si le domaine est suspendu"],r:"Support NIC",i:"Vérification du statut"},
{t:"Serveurs de noms à mettre à jour",c:"Configuration DNS",k:"serveurs noms ns mettre jour delegation changement hebergeur dns",d:["Récupérer les serveurs de noms de l’hébergeur","Les saisir dans la fiche du domaine","Attendre la propagation et tester le site"],r:"Hébergeur web",i:"Mise à jour des NS"},
{t:"Transfert de domaine vers un autre registraire",c:"Transfert de domaine",k:"transfert transferer code autorisation registraire changer domaine",d:["Vérifier que le domaine n’est pas verrouillé","Fournir le code d’autorisation au demandeur","Suivre la validation du transfert"],r:"Support NIC",i:"Dossier de transfert"},
{t:"Facture non reçue après paiement",c:"Facturation",k:"facture paiement recu justificatif paye reglement",d:["Retrouver le paiement dans le système","Régénérer la facture au bon nom","Envoyer la facture par mail au client"],r:"Service facturation",i:"Émission de facture"},
{t:"Mot de passe du portail oublié",c:"Accès au portail",k:"mot passe portail connexion compte identifiant oublie acces",d:["Vérifier l’identité du demandeur","Envoyer un lien de réinitialisation","Confirmer que la connexion fonctionne"],r:"Support NIC",i:"Réinitialisation d’accès"},
{t:"Messagerie professionnelle qui ne reçoit plus",c:"Configuration DNS",k:"mail messagerie email mx courrier reception recoit domaine dns",d:["Contrôler les enregistrements MX du domaine","Comparer avec ceux de l’hébergeur de messagerie","Corriger puis envoyer un mail de test"],r:"Hébergeur web",i:"Vérification des MX"},
{t:"Demande de création d’un domaine .sn",c:"Création de domaine",k:"creation creer nouveau domaine enregistrer pieces dossier sn",d:["Vérifier la disponibilité du nom","Rassembler les pièces demandées","Valider le dossier et activer le domaine"],r:"Support NIC",i:"Ouverture de dossier"}
];
export const CATS=[...new Set(CAS.map(c=>c.c))];
export function analyse(objet,corps){
 const m=mots(objet+" "+corps);
 const sc=CAS.map(c=>{const ks=mots(c.t+" "+c.k);let n=0;ks.forEach(w=>{if(m.has(w))n++});return{c,n,p:n?Math.min(97,Math.round(55+45*n/ks.size)):0}}).filter(x=>x.n>1).sort((a,b)=>b.p-a.p).slice(0,3);
 const dom=(corps.match(/[a-z0-9-]+(\.[a-z0-9-]+)*\.sn/i)||["Non détecté"])[0];
 if(!sc.length)return{categorie:"Autre",domaine:dom,intervention:"À qualifier",nbDossiers:0,similaires:[],demarche:[],orientation:{role:"Support NIC",note:"Aucun cas proche dans la base"}};
 const t=sc[0].c;
 return{categorie:t.c,domaine:dom,intervention:t.i,nbDossiers:sc.length,similaires:sc.map(x=>({titre:x.c.t,score:x.p,statut:"Résolue"})),demarche:t.d,orientation:{role:t.r,note:"Le NIC a déjà redirigé ce type de cas"}};
}
export async function lancer(url,objet,corps){
 url=url||import.meta.env.VITE_N8N_BASE_URL||"";
 if(!url){await new Promise(r=>setTimeout(r,500));return analyse(objet,corps)}
 const r=await fetch(url.replace(/\/$/,"")+"/webhook/analyser-demande",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({objet,corps})});
 if(!r.ok)throw new Error("Le service d’analyse a répondu avec l’erreur "+r.status+".");
 return r.json();
}

export const EXEMPLE={objet:"Mon site ne s’affiche plus",corps:"Bonjour, depuis le renouvellement, mon nom de domaine exemple-entreprise.sn ne pointe plus vers mon hébergement. Mon site affiche une erreur. Pouvez-vous m’aider ?"};
export const MENU=[["demandes","Demandes"],["connaissances","Connaissances"],["assistant","Assistant IA"],["tableau","Tableau de bord"],["structures","Structures"]];
